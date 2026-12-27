import assert from "node:assert/strict";
import test from "node:test";
import {
  adminCustomerRecords,
  availableDates,
  createBookingRecord,
  createDemoData,
  customerWorkspaceRecords,
  isLocalData,
  isTimeAvailable,
  loadStoredLocalData,
  migrateLocalData,
  rescheduleBookingRecord,
  saveReportForBooking,
  updateBookingStatus,
  type BookingLogicOptions,
} from "../data/demo-data.ts";
import type { LocalData } from "../types/domain";
import type { NewBookingInput } from "../data/demo-data";

let testId = 0;

function makeOptions(): BookingLogicOptions {
  return {
    now: new Date("2026-01-01T12:00:00.000Z"),
    idFactory: (prefix) => `${prefix}-test-${++testId}`,
    random: () => Math.random(),
  };
}

function availableTestData() {
  const data = createDemoData();
  data.availability.weekdays = [0, 1, 2, 3, 4, 5, 6];
  data.availability.blockedDates = [];
  data.availability.slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "12:00"];
  return data;
}

function bookingInput(
  data: LocalData,
  customerId: string,
  date: string,
  time: string,
  serviceId = "birth-chart",
): NewBookingInput {
  const customer = data.customers.find((item) => item.id === customerId);
  assert.ok(customer, `Expected fixture customer ${customerId}`);
  return {
    customerId,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    serviceId,
    date,
    time,
    birthDate: "1990-05-12",
    birthTime: "08:15",
    birthplace: "Fictional City",
    goals: "Fictional regression test question",
  };
}

function addBooking(data: LocalData, customerId: string, date: string, time: string, serviceId = "birth-chart") {
  const result = createBookingRecord(data, bookingInput(data, customerId, date, time, serviceId), makeOptions());
  if (!result.ok) throw new Error(result.reason);
  return { data: result.data, booking: result.booking };
}

test("new bookings freeze service details while later bookings use the edited catalog", () => {
  let data = availableTestData();
  const date = availableDates(data, 60)[0];
  assert.ok(date);
  const first = addBooking(data, "customer-demo-a", date, "09:00");
  data = first.data;
  data = {
    ...data,
    services: data.services.map((service) => service.id === "birth-chart"
      ? { ...service, name: "Updated Birth Reading", description: "Updated description", duration: 45, price: 999, includes: ["Updated inclusion"], suitableFor: "Updated suitability" }
      : service),
  };
  const second = addBooking(data, "customer-demo-a", date, "10:00");

  assert.equal(first.booking.serviceSnapshot.price, 799);
  assert.equal(first.booking.serviceSnapshot.duration, 30);
  assert.equal(first.booking.serviceSnapshot.name, "Birth Chart Reading");
  assert.deepEqual(first.booking.serviceSnapshot.includes, ["Personal chart overview", "One focus question", "Takeaway notes"]);
  assert.equal(second.booking.serviceSnapshot.price, 999);
  assert.equal(second.booking.serviceSnapshot.duration, 45);
  assert.equal(second.booking.serviceSnapshot.name, "Updated Birth Reading");
});

test("cancellation preserves the booking snapshot and releases its slot", () => {
  const start = availableTestData();
  const date = availableDates(start, 60)[0];
  assert.ok(date);
  const created = addBooking(start, "customer-demo-a", date, "09:00");
  const cancelled = updateBookingStatus(created.data, created.booking.id, "cancelled");
  const saved = cancelled.bookings.find((booking) => booking.id === created.booking.id);

  assert.equal(saved?.status, "cancelled");
  assert.deepEqual(saved?.serviceSnapshot, created.booking.serviceSnapshot);
  assert.equal(isTimeAvailable(cancelled, date, "09:00", "birth-chart"), true);
});

test("rescheduling releases the old slot, occupies the new slot, and excludes itself", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const created = addBooking(initial, "customer-demo-a", date, "09:00");
  const moved = rescheduleBookingRecord(created.data, created.booking.id, date, "10:00");
  assert.equal(moved.ok, true);
  if (!moved.ok) return;
  const saved = moved.data.bookings.find((booking) => booking.id === created.booking.id);

  assert.equal(saved?.time, "10:00");
  assert.deepEqual(saved?.serviceSnapshot, created.booking.serviceSnapshot);
  assert.equal(isTimeAvailable(moved.data, date, "09:00", "birth-chart"), true);
  assert.equal(isTimeAvailable(moved.data, date, "10:00", "birth-chart"), false);
  const movedBackToItsOwnOldSlot = rescheduleBookingRecord(moved.data, created.booking.id, date, "09:00");
  assert.equal(movedBackToItsOwnOldSlot.ok, true);
  if (movedBackToItsOwnOldSlot.ok) {
    assert.deepEqual(
      movedBackToItsOwnOldSlot.data.bookings.find((booking) => booking.id === created.booking.id)?.serviceSnapshot,
      created.booking.serviceSnapshot,
    );
  }
});

test("an already occupied time cannot be booked a second time", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const first = addBooking(initial, "customer-demo-a", date, "09:00");
  const collision = createBookingRecord(
    first.data,
    bookingInput(first.data, "customer-demo-b", date, "09:00"),
    makeOptions(),
  );

  assert.equal(collision.ok, false);
  if (!collision.ok) assert.match(collision.reason, /already booked|just booked/i);
});

test("overlap checks use different service durations", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const longBooking = addBooking(initial, "customer-demo-a", date, "09:00", "compatibility");
  const overlappingShortBooking = createBookingRecord(
    longBooking.data,
    bookingInput(longBooking.data, "customer-demo-b", date, "09:30", "birth-chart"),
    makeOptions(),
  );

  assert.equal(longBooking.booking.serviceSnapshot.duration, 45);
  assert.equal(overlappingShortBooking.ok, false);
});

test("invalid dates and times are rejected for creation and rescheduling", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const invalidDate = createBookingRecord(initial, bookingInput(initial, "customer-demo-a", "2026-02-30", "09:00"), makeOptions());
  const invalidTime = createBookingRecord(initial, bookingInput(initial, "customer-demo-a", date, "25:00"), makeOptions());
  const created = addBooking(initial, "customer-demo-a", date, "09:00");
  const invalidMoveDate = rescheduleBookingRecord(created.data, created.booking.id, "2026-02-30", "10:00");
  const invalidMoveTime = rescheduleBookingRecord(created.data, created.booking.id, date, "25:00");

  assert.equal(invalidDate.ok, false);
  assert.equal(invalidTime.ok, false);
  assert.equal(invalidMoveDate.ok, false);
  assert.equal(invalidMoveTime.ok, false);
});

test("customer workspace projection filters bookings, births, reports, and notifications by owner", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const a = addBooking(initial, "customer-demo-a", date, "09:00");
  const b = addBooking(a.data, "customer-demo-b", date, "10:00");
  const withAReport = saveReportForBooking(b.data, a.booking.id, "A report", "Only for A", true, makeOptions());
  const all = saveReportForBooking(withAReport, b.booking.id, "B report", "Only for B", true, makeOptions());
  const recordsA = customerWorkspaceRecords(all, "customer-demo-a");
  const recordsB = customerWorkspaceRecords(all, "customer-demo-b");

  assert.deepEqual(recordsA.bookings.map((booking) => booking.customerId), ["customer-demo-a"]);
  assert.deepEqual(recordsB.bookings.map((booking) => booking.customerId), ["customer-demo-b"]);
  assert.deepEqual(recordsA.birthProfiles.map((profile) => profile.customerId), ["customer-demo-a"]);
  assert.deepEqual(recordsB.birthProfiles.map((profile) => profile.customerId), ["customer-demo-b"]);
  assert.deepEqual(recordsA.reports.map((report) => report.title), ["A report"]);
  assert.deepEqual(recordsB.reports.map((report) => report.title), ["B report"]);
  assert.deepEqual(recordsA.notifications.map((notice) => notice.customerId), ["customer-demo-a"]);
  assert.deepEqual(recordsB.notifications.map((notice) => notice.customerId), ["customer-demo-b"]);
});

test("admin projection includes both customers and all of their customer-owned records", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const a = addBooking(initial, "customer-demo-a", date, "09:00");
  const b = addBooking(a.data, "customer-demo-b", date, "10:00");
  let all = saveReportForBooking(b.data, a.booking.id, "A report", "Report body A", true, makeOptions());
  all = saveReportForBooking(all, b.booking.id, "B report", "Report body B", true, makeOptions());
  all = {
    ...all,
    notes: [
      { id: "note-a", bookingId: a.booking.id, customerId: "customer-demo-a", text: "A private note", updatedAt: "2026-01-01T00:00:00.000Z" },
      { id: "note-b", bookingId: b.booking.id, customerId: "customer-demo-b", text: "B private note", updatedAt: "2026-01-01T00:00:00.000Z" },
    ],
  };
  const records = adminCustomerRecords(all);
  const recordA = records.find((item) => item.customer.id === "customer-demo-a");
  const recordB = records.find((item) => item.customer.id === "customer-demo-b");

  assert.ok(recordA);
  assert.ok(recordB);
  assert.equal(recordA.bookings[0].id, a.booking.id);
  assert.equal(recordA.birthProfiles[0].customerId, "customer-demo-a");
  assert.equal(recordA.reports[0].title, "A report");
  assert.equal(recordA.notes[0].text, "A private note");
  assert.equal(recordA.notifications[0].customerId, "customer-demo-a");
  assert.equal(recordB.bookings[0].id, b.booking.id);
  assert.equal(recordB.reports[0].title, "B report");
  assert.equal(recordB.notes[0].text, "B private note");
  assert.equal(recordB.notifications[0].customerId, "customer-demo-b");
});

test("publishing a report derives both customer and booking from the selected booking", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const created = addBooking(initial, "customer-demo-b", date, "09:00");
  const updated = saveReportForBooking(created.data, created.booking.id, "Published report", "Fictional body", true, makeOptions());
  const report = updated.reports[0];

  assert.equal(report.bookingId, created.booking.id);
  assert.equal(report.customerId, "customer-demo-b");
  assert.equal(report.published, true);
});

test("v1 migration preserves legacy fields and snapshots the saved service catalog", () => {
  const initial = availableTestData();
  const date = availableDates(initial, 60)[0];
  assert.ok(date);
  const created = addBooking(initial, "customer-demo-a", date, "09:00");
  let v1 = updateBookingStatus(created.data, created.booking.id, "cancelled");
  v1 = saveReportForBooking(v1, created.booking.id, "Legacy report", "Legacy report body", true, makeOptions());
  v1 = {
    ...v1,
    notes: [{ id: "legacy-note", bookingId: created.booking.id, customerId: "customer-demo-a", text: "Legacy private note", updatedAt: "2026-01-03T00:00:00.000Z" }],
    services: v1.services.map((service) => service.id === "birth-chart"
      ? { ...service, name: "Saved v1 service edit", price: 888, duration: 45 }
      : service),
  };
  const legacy = JSON.parse(JSON.stringify(v1)) as Record<string, unknown>;
  legacy.schemaVersion = 1;
  delete legacy.activeCustomerId;
  for (const record of legacy.bookings as Array<Record<string, unknown>>) {
    delete record.customerId;
    delete record.serviceSnapshot;
  }
  for (const key of ["birthProfiles", "notes", "reports", "reviews", "notifications"]) {
    for (const record of legacy[key] as Array<Record<string, unknown>>) {
      delete record.customerId;
    }
  }
  for (const record of legacy.notifications as Array<Record<string, unknown>>) delete record.bookingId;
  const rawV1 = JSON.stringify(legacy);
  const loaded = loadStoredLocalData(null, rawV1);
  const migrated = migrateLocalData(legacy);
  const booking = migrated?.bookings.find((item) => item.id === created.booking.id);

  assert.equal(loaded.source, "v1");
  assert.equal(loaded.migratedFromLegacy, true);
  assert.equal(loaded.persistMigration, true);
  assert.ok(migrated);
  assert.equal(isLocalData(migrated), true);
  assert.equal(loaded.data.services.find((service) => service.id === "birth-chart")?.name, "Saved v1 service edit");
  assert.equal(booking?.reference, created.booking.reference);
  assert.equal(booking?.status, "cancelled");
  assert.equal(booking?.date, created.booking.date);
  assert.equal(booking?.time, created.booking.time);
  assert.equal(booking?.customerId, "customer-demo-a");
  assert.equal(booking?.serviceSnapshot.price, 888);
  assert.equal(booking?.serviceSnapshot.duration, 45);
  assert.equal(migrated.notes[0].text, "Legacy private note");
  assert.equal(migrated.notes[0].customerId, "customer-demo-a");
  assert.equal(migrated.reports[0].title, "Legacy report");
  assert.equal(migrated.reports[0].customerId, "customer-demo-a");
  assert.equal(migrated.reports[0].published, true);
  assert.equal(migrated.birthProfiles[0].customerId, "customer-demo-a");
  assert.equal(migrated.notifications[0].customerId, "customer-demo-a");
  assert.equal(JSON.stringify(legacy), rawV1);
});

test("valid v2 data takes precedence over an older v1 copy", () => {
  const current = createDemoData();
  current.services[0].price = 1234;
  const legacy = JSON.parse(JSON.stringify(current)) as Record<string, unknown>;
  legacy.schemaVersion = 1;
  (legacy.services as Array<{ id: string; price: number }>)[0].price = 100;

  const loaded = loadStoredLocalData(JSON.stringify(current), JSON.stringify(legacy));
  assert.equal(loaded.source, "v2");
  assert.equal(loaded.migratedFromLegacy, false);
  assert.equal(loaded.persistMigration, false);
  assert.equal(loaded.data.services[0].price, 1234);
});

test("a malformed v2 copy is not overwritten while a valid v1 copy is loaded", () => {
  const malformedV2 = "{ malformed v2 copy";
  const legacy = { ...createDemoData(), schemaVersion: 1 };
  const legacyRaw = JSON.stringify(legacy);
  const storage = new Map([["celestial-consult.local.v2", malformedV2], ["celestial-consult.local.v1", legacyRaw]]);
  const loaded = loadStoredLocalData(storage.get("celestial-consult.local.v2") ?? null, storage.get("celestial-consult.local.v1") ?? null);

  assert.equal(loaded.source, "v1");
  assert.equal(loaded.persistMigration, false);
  assert.match(loaded.storageIssue, /both saved copies were left in place/i);
  assert.equal(storage.get("celestial-consult.local.v2"), malformedV2);
  assert.equal(storage.get("celestial-consult.local.v1"), legacyRaw);
});

test("malformed storage shows a recovery state without deleting the stored copy", () => {
  const malformed = "{ this is not valid JSON";
  const storage = new Map([["celestial-consult.local.v2", malformed]]);
  const loaded = loadStoredLocalData(storage.get("celestial-consult.local.v2") ?? null, null);

  assert.equal(loaded.source, "fresh");
  assert.equal(loaded.persistMigration, false);
  assert.match(loaded.storageIssue, /could not be read/i);
  assert.equal(migrateLocalData(malformed), null);
  assert.equal(storage.get("celestial-consult.local.v2"), malformed);
});

test("valid v2 records pass validation and incomplete v2 records fail safely", () => {
  const data = createDemoData();
  assert.equal(isLocalData(data), true);
  const malformed = { ...data, activeCustomerId: "missing-customer" };
  assert.equal(isLocalData(malformed), false);
  assert.equal(migrateLocalData(malformed), null);
});
