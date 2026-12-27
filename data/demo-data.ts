import type {
  Availability,
  BookedServiceSnapshot,
  Booking,
  ConsultationNote,
  CustomerProfile,
  LocalData,
  Notification,
  Report,
  Review,
  Service,
} from "@/types/domain";

export const STORAGE_KEY = "celestial-consult.local.v2";
export const LEGACY_STORAGE_KEY = "celestial-consult.local.v1";

export const demoServices: Service[] = [
  {
    id: "birth-chart",
    name: "Birth Chart Reading",
    description:
      "A guided introduction to your natal chart, its central themes and the questions on your mind.",
    duration: 30,
    price: 799,
    includes: ["Personal chart overview", "One focus question", "Takeaway notes"],
    suitableFor: "A first reading or a focused question about your personal patterns.",
    active: true,
  },
  {
    id: "compatibility",
    name: "Compatibility Reading",
    description:
      "Explore shared strengths and communication patterns in a relationship or partnership.",
    duration: 45,
    price: 1199,
    includes: ["Relationship chart themes", "Conversation patterns", "Shared reflection"],
    suitableFor: "People who want a reflective view of an important relationship.",
    active: true,
  },
  {
    id: "year-ahead",
    name: "Year Ahead Consultation",
    description:
      "A broader look at the year ahead, with time to discuss priorities and meaningful dates.",
    duration: 60,
    price: 1499,
    includes: ["Upcoming chart cycles", "Three focus areas", "Planning notes"],
    suitableFor: "Anyone setting intentions or considering a few connected life questions.",
    active: true,
  },
];

const demoCustomers: CustomerProfile[] = [
  {
    id: "customer-demo-a",
    name: "Demo Customer A",
    email: "demo-a@example.test",
    phone: "+91 90000 00001",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "customer-demo-b",
    name: "Demo Customer B",
    email: "demo-b@example.test",
    phone: "+91 90000 00002",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function createDemoData(): LocalData {
  return {
    schemaVersion: 2,
    activeCustomerId: demoCustomers[0].id,
    consultant: {
      name: "Anand Rao",
      introduction:
        "A thoughtful, steady approach to astrology that makes room for your questions and lived experience. This fictional profile is editable local demo content.",
      experience: "12 years (fictional demo detail)",
      qualifications: ["Certificate in Jyotisha Studies (demo)", "Continuing education in chart interpretation (demo)"],
      specialties: ["Birth chart interpretation", "Relationship patterns", "Life transitions", "Year-ahead planning"],
      languages: ["English", "Hindi", "Telugu"],
      photoUrl: "",
      availabilitySummary: "Tuesday to Saturday · 9:00 AM–5:00 PM IST (sample availability)",
    },
    services: structuredClone(demoServices),
    customers: structuredClone(demoCustomers),
    birthProfiles: [],
    availability: {
      weekdays: [2, 3, 4, 5, 6],
      slots: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"],
      blockedDates: [],
      timezone: "Asia/Kolkata",
    },
    bookings: [],
    notes: [],
    reports: [],
    reviews: [
      {
        id: "review-demo-a",
        customerId: demoCustomers[0].id,
        customerName: "Demo Customer A",
        quote: "The reading gave me a calm way to think about a big transition.",
        rating: 5,
        visible: true,
      },
      {
        id: "review-demo-b",
        customerId: demoCustomers[1].id,
        customerName: "Demo Customer B",
        quote: "I appreciated the thoughtful conversation and clear takeaways.",
        rating: 5,
        visible: true,
      },
    ],
    notifications: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidTime(value: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isValidTimestamp(value: string) {
  return value.length > 0 && Number.isFinite(Date.parse(value));
}

function isValidTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function isValidService(value: unknown): value is Service {
  return isRecord(value) &&
    ["id", "name", "description", "suitableFor"].every((key) => typeof value[key] === "string") &&
    typeof value.duration === "number" && Number.isFinite(value.duration) && value.duration >= 15 &&
    typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0 &&
    isStringArray(value.includes) && typeof value.active === "boolean";
}

function isValidCustomer(value: unknown): value is CustomerProfile {
  return isRecord(value) &&
    ["id", "name", "email", "phone", "createdAt"].every((key) => typeof value[key] === "string") &&
    isValidTimestamp(value.createdAt as string);
}

function isValidSnapshot(value: unknown): value is BookedServiceSnapshot {
  return isRecord(value) &&
    ["serviceId", "name", "description", "suitableFor"].every((key) => typeof value[key] === "string") &&
    typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0 &&
    typeof value.duration === "number" && Number.isFinite(value.duration) && value.duration >= 15 &&
    value.currency === "INR" && isStringArray(value.includes);
}

type LegacyBooking = Omit<Booking, "customerId" | "serviceSnapshot"> & {
  customerId?: string;
  serviceSnapshot?: BookedServiceSnapshot;
};

type LegacyLocalData = {
  schemaVersion: 1;
  activeCustomerId?: string;
  consultant: LocalData["consultant"];
  services: Service[];
  customers: CustomerProfile[];
  birthProfiles: Array<Omit<LocalData["birthProfiles"][number], "customerId"> & { customerId?: string }>;
  availability: Availability;
  bookings: LegacyBooking[];
  notes: Array<Omit<ConsultationNote, "customerId"> & { customerId?: string }>;
  reports: Array<Omit<Report, "customerId"> & { customerId?: string }>;
  reviews: Array<Omit<Review, "customerId"> & { customerId?: string }>;
  notifications: Array<Omit<Notification, "customerId"> & { customerId?: string }>;
};

function hasLegacyShape(value: unknown): value is LegacyLocalData {
  if (!isRecord(value) || value.schemaVersion !== 1) return false;
  const arrays = ["services", "customers", "birthProfiles", "bookings", "notes", "reports", "reviews", "notifications"];
  if (arrays.some((key) => !Array.isArray(value[key]))) return false;
  if (!isRecord(value.consultant) || !isRecord(value.availability)) return false;

  const profile = value.consultant;
  if (["name", "introduction", "experience", "photoUrl", "availabilitySummary"].some((key) => typeof profile[key] !== "string")) return false;
  if (["qualifications", "specialties", "languages"].some((key) => !isStringArray(profile[key]))) return false;
  const availability = value.availability;
  const customers = value.customers as unknown[];
  const bookings = value.bookings as unknown[];
  const notes = value.notes as unknown[];
  const reports = value.reports as unknown[];
  const reviews = value.reviews as unknown[];
  const notifications = value.notifications as unknown[];

  const birthsOk = (value.birthProfiles as unknown[]).every((item) => isRecord(item) &&
    ["id", "label", "birthDate", "birthTime", "birthplace"].every((key) => typeof item[key] === "string") &&
    (item.customerId === undefined || typeof item.customerId === "string") &&
    isValidDate(item.birthDate as string) && (!(item.birthTime as string) || isValidTime(item.birthTime as string)));
  const bookingsOk = bookings.every((item) => isRecord(item) &&
    ["id", "reference", "customerName", "customerEmail", "customerPhone", "serviceId", "date", "time", "birthDate", "birthTime", "birthplace", "goals"].every((key) => typeof item[key] === "string") &&
    (item.customerId === undefined || typeof item.customerId === "string") &&
    typeof item.createdAt === "string" && isValidTimestamp(item.createdAt) && isValidDate(item.date as string) && isValidTime(item.time as string) &&
    (!(item.birthDate as string) || isValidDate(item.birthDate as string)) && (!(item.birthTime as string) || isValidTime(item.birthTime as string)) &&
    ["confirmed", "cancelled", "completed"].includes(String(item.status)) &&
    (item.serviceSnapshot === undefined || isValidSnapshot(item.serviceSnapshot)));
  const notesOk = notes.every((item) => isRecord(item) && ["id", "bookingId", "text"].every((key) => typeof item[key] === "string") && typeof item.updatedAt === "string" && isValidTimestamp(item.updatedAt));
  const reportsOk = reports.every((item) => isRecord(item) && ["id", "bookingId", "title", "body"].every((key) => typeof item[key] === "string") && typeof item.updatedAt === "string" && isValidTimestamp(item.updatedAt) && typeof item.published === "boolean");
  const reviewsOk = reviews.every((item) => isRecord(item) && ["id", "customerName", "quote"].every((key) => typeof item[key] === "string") && typeof item.rating === "number" && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && typeof item.visible === "boolean");
  const notificationsOk = notifications.every((item) => isRecord(item) && ["id", "message"].every((key) => typeof item[key] === "string") && typeof item.createdAt === "string" && isValidTimestamp(item.createdAt) && typeof item.read === "boolean");

  return (value.services as unknown[]).every(isValidService) && customers.every(isValidCustomer) && birthsOk && bookingsOk && notesOk && reportsOk && reviewsOk && notificationsOk &&
    Array.isArray(availability.weekdays) && availability.weekdays.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) &&
    Array.isArray(availability.slots) && availability.slots.every((slot) => typeof slot === "string" && isValidTime(slot)) &&
    Array.isArray(availability.blockedDates) && availability.blockedDates.every((date) => typeof date === "string" && isValidDate(date)) &&
    typeof availability.timezone === "string" && isValidTimeZone(availability.timezone);
}

export function isLocalData(value: unknown): value is LocalData {
  if (!isRecord(value) || value.schemaVersion !== 2 || typeof value.activeCustomerId !== "string") return false;
  const legacyLike = { ...value, schemaVersion: 1 };
  if (!hasLegacyShape(legacyLike)) return false;
  const customers = value.customers as CustomerProfile[];
  if (customers.length === 0 || new Set(customers.map((customer) => customer.id)).size !== customers.length) return false;
  const customerIds = new Set(customers.map((customer) => customer.id));
  const bookings = value.bookings as unknown[];
  const bookingIds = new Set(bookings.filter(isRecord).map((booking) => String(booking.id)));
  if (!customerIds.has(value.activeCustomerId)) return false;

  const bookingsOk = bookings.every((item) => isRecord(item) && isValidSnapshot(item.serviceSnapshot) && item.serviceSnapshot.serviceId === item.serviceId && customerIds.has(String(item.customerId)));
  const birthsOk = (value.birthProfiles as unknown[]).every((item) => isRecord(item) && customerIds.has(String(item.customerId)));
  const notesOk = (value.notes as unknown[]).every((item) => isRecord(item) && customerIds.has(String(item.customerId)) && bookingIds.has(String(item.bookingId)));
  const reportsOk = (value.reports as unknown[]).every((item) => isRecord(item) && customerIds.has(String(item.customerId)) && bookingIds.has(String(item.bookingId)));
  const reviewsOk = (value.reviews as unknown[]).every((item) => isRecord(item) && customerIds.has(String(item.customerId)));
  const notificationsOk = (value.notifications as unknown[]).every((item) => isRecord(item) && customerIds.has(String(item.customerId)) && (item.bookingId === undefined || bookingIds.has(String(item.bookingId))));
  return bookingsOk && birthsOk && notesOk && reportsOk && reviewsOk && notificationsOk;
}

function createSnapshot(service: Service | undefined, serviceId: string): BookedServiceSnapshot {
  return {
    serviceId,
    name: service?.name ?? "Unavailable service",
    description: service?.description ?? "The original service details were not available in the older demo record.",
    price: service?.price ?? 0,
    duration: service?.duration ?? 30,
    currency: "INR",
    includes: service ? [...service.includes] : [],
    suitableFor: service?.suitableFor ?? "",
  };
}

function migrationId(prefix: string) {
  return `${prefix}-migrated-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function migrateLocalData(value: unknown): LocalData | null {
  if (isLocalData(value)) return value;
  if (!hasLegacyShape(value)) return null;
  const legacy = value;
  const customers = legacy.customers.map((customer) => ({ ...customer }));
  const customerIdMap = new Map<string, string>();
  const emailKey = (email: string) => email.trim().toLowerCase();
  for (const customer of customers) customerIdMap.set(customer.id, customer.id);

  function ensureCustomer(
    requestedId: string,
    details: { name: string; email: string; phone: string; createdAt: string },
  ): CustomerProfile {
    const mappedId = requestedId ? customerIdMap.get(requestedId) : undefined;
    const byMappedId = mappedId ? customers.find((customer) => customer.id === mappedId) : undefined;
    const byId = customers.find((customer) => customer.id === requestedId);
    const byEmail = details.email ? customers.find((customer) => emailKey(customer.email) === emailKey(details.email)) : undefined;
    const existing = byMappedId ?? byId ?? byEmail;
    if (existing) {
      if (requestedId) customerIdMap.set(requestedId, existing.id);
      return existing;
    }
    const id = requestedId && !customers.some((customer) => customer.id === requestedId) ? requestedId : migrationId("customer");
    const customer: CustomerProfile = { id, ...details };
    customers.push(customer);
    if (requestedId) customerIdMap.set(requestedId, id);
    return customer;
  }

  if (!customers.length) {
    ensureCustomer("customer-demo-a", {
      name: "Demo Customer A",
      email: "demo-a@example.test",
      phone: "+91 90000 00001",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
  }

  const bookings: Booking[] = legacy.bookings.map((booking) => {
    const customer = ensureCustomer(booking.customerId ?? "", {
      name: booking.customerName,
      email: booking.customerEmail,
      phone: booking.customerPhone,
      createdAt: booking.createdAt,
    });
    const currentService = legacy.services.find((service) => service.id === booking.serviceId);
    const snapshot = isValidSnapshot(booking.serviceSnapshot) && booking.serviceSnapshot.serviceId === booking.serviceId
      ? { ...booking.serviceSnapshot, includes: [...booking.serviceSnapshot.includes] }
      : createSnapshot(currentService, booking.serviceId);
    return { ...booking, customerId: customer.id, serviceSnapshot: snapshot };
  });

  if (customers.length < 2) {
    const id = customers.some((customer) => customer.id === "customer-demo-b") ? migrationId("customer-demo-b") : "customer-demo-b";
    const email = customers.some((customer) => emailKey(customer.email) === "demo-b@example.test") ? `${id}@example.test` : "demo-b@example.test";
    customers.push({ id, name: "Demo Customer B", email, phone: "+91 90000 00002", createdAt: "2026-01-01T00:00:00.000Z" });
  }

  const bookingById = new Map(bookings.map((booking) => [booking.id, booking]));
  const defaultCustomerId = customers[0].id;
  const requestedActiveId = legacy.activeCustomerId ? customerIdMap.get(legacy.activeCustomerId) ?? legacy.activeCustomerId : undefined;
  const activeCustomerId = requestedActiveId && customers.some((customer) => customer.id === requestedActiveId)
    ? requestedActiveId
    : bookings[0]?.customerId ?? defaultCustomerId;

  const notes: ConsultationNote[] = legacy.notes.map((note) => ({
    ...note,
    customerId: bookingById.get(note.bookingId)?.customerId ?? customerIdMap.get(note.customerId ?? "") ?? activeCustomerId,
  }));
  const reports: Report[] = legacy.reports.map((report) => ({
    ...report,
    customerId: bookingById.get(report.bookingId)?.customerId ?? customerIdMap.get(report.customerId ?? "") ?? activeCustomerId,
  }));
  const reviews: Review[] = legacy.reviews.map((review) => ({
    ...review,
    customerId: customerIdMap.get(review.customerId ?? "") ??
      customers.find((customer) => customer.name === review.customerName)?.id ?? activeCustomerId,
  }));
  const notifications: Notification[] = legacy.notifications.map((notice) => {
    const booking = bookings.find((item) => notice.message.includes(item.reference));
    const ownerByName = customers.find((customer) => notice.message.includes(`from ${customer.name}.`));
    return {
      ...notice,
      customerId: booking?.customerId ?? customerIdMap.get(notice.customerId ?? "") ?? ownerByName?.id ?? activeCustomerId,
      ...(booking ? { bookingId: booking.id } : {}),
    };
  });
  const birthProfiles = legacy.birthProfiles.map((profile) => {
    const matchingBooking = bookings.find((booking) => booking.birthDate === profile.birthDate && booking.birthTime === profile.birthTime && booking.birthplace === profile.birthplace);
    const customerId = profile.customerId ? customerIdMap.get(profile.customerId) : undefined;
    return { ...profile, customerId: customerId ?? matchingBooking?.customerId ?? activeCustomerId };
  });

  const migrated: LocalData = {
    schemaVersion: 2,
    activeCustomerId,
    consultant: legacy.consultant,
    services: legacy.services,
    customers,
    birthProfiles,
    availability: legacy.availability,
    bookings,
    notes,
    reports,
    reviews,
    notifications,
  };
  return isLocalData(migrated) ? migrated : null;
}

export function localToday(timeZone = "Asia/Kolkata") {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function availableDates(data: LocalData, days = 30) {
  const result: string[] = [];
  const start = new Date(`${localToday(data.availability.timezone)}T12:00:00.000Z`);
  for (let offset = 1; offset <= days; offset += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + offset);
    const key = date.toISOString().slice(0, 10);
    if (data.availability.weekdays.includes(date.getUTCDay()) && !data.availability.blockedDates.includes(key)) result.push(key);
  }
  return result;
}

function minutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function isTimeAvailable(
  data: LocalData,
  date: string,
  time: string,
  serviceId: string,
  excludeBookingId?: string,
  durationOverride?: number,
) {
  const service = data.services.find((item) => item.id === serviceId && item.active);
  const duration = durationOverride ?? service?.duration;
  if ((!service && durationOverride === undefined) || !duration || !availableDates(data, 60).includes(date) || !data.availability.slots.includes(time)) return false;
  const start = minutes(time);
  const end = start + duration;
  return !data.bookings.some((booking) => {
    if (booking.id === excludeBookingId || booking.date !== date || booking.status === "cancelled") return false;
    const otherService = data.services.find((item) => item.id === booking.serviceId);
    const otherStart = minutes(booking.time);
    const otherDuration = booking.serviceSnapshot?.duration ?? otherService?.duration ?? 30;
    const otherEnd = otherStart + otherDuration;
    return start < otherEnd && otherStart < end;
  });
}

export function availableTimes(data: LocalData, date: string, serviceId: string, excludeBookingId?: string, durationOverride?: number) {
  return data.availability.slots.filter((time) => isTimeAvailable(data, date, time, serviceId, excludeBookingId, durationOverride));
}

export type NewBookingInput = Omit<Booking, "id" | "reference" | "customerId" | "serviceSnapshot" | "createdAt" | "status"> & {
  customerId?: string;
};

export type BookingLogicOptions = {
  now?: Date;
  idFactory?: (prefix: string) => string;
  random?: () => number;
};

export type BookingCreationResult =
  | { ok: true; booking: Booking; data: LocalData }
  | { ok: false; reason: string };

function createLocalId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createBookingRecord(
  data: LocalData,
  input: NewBookingInput,
  options: BookingLogicOptions = {},
): BookingCreationResult {
  const service = data.services.find((item) => item.id === input.serviceId && item.active);
  if (!service) return { ok: false, reason: "That service is currently unavailable." };
  if (!availableDates(data, 60).includes(input.date) || !data.availability.slots.includes(input.time)) {
    return { ok: false, reason: "That date or time is no longer available. Please choose another slot." };
  }
  if (!isTimeAvailable(data, input.date, input.time, input.serviceId)) {
    return { ok: false, reason: "That time was just booked. Choose another available time." };
  }

  const idFactory = options.idFactory ?? createLocalId;
  const random = options.random ?? Math.random;
  const createdAt = (options.now ?? new Date()).toISOString();
  const normalizedEmail = input.customerEmail.trim().toLowerCase();
  let customer = input.customerId ? data.customers.find((item) => item.id === input.customerId) : undefined;
  customer ??= data.customers.find((item) => item.email.toLowerCase() === normalizedEmail);
  const customers = [...data.customers];
  if (!customer) {
    customer = {
      id: idFactory("customer"),
      name: input.customerName.trim(),
      email: normalizedEmail,
      phone: input.customerPhone.trim(),
      createdAt,
    };
    customers.push(customer);
  }

  const booking: Booking = {
    ...input,
    id: idFactory("booking"),
    reference: `CC-${input.date.replaceAll("-", "")}-${random().toString(36).slice(2, 6).toUpperCase()}`,
    customerId: customer.id,
    serviceSnapshot: {
      serviceId: service.id,
      name: service.name,
      description: service.description,
      price: service.price,
      duration: service.duration,
      currency: "INR",
      includes: [...service.includes],
      suitableFor: service.suitableFor,
    },
    customerName: input.customerName.trim(),
    customerEmail: normalizedEmail,
    customerPhone: input.customerPhone.trim(),
    status: "confirmed",
    createdAt,
  };
  const hasBirthProfile = input.birthDate && input.birthplace && data.birthProfiles.some((profile) =>
    profile.customerId === customer?.id && profile.birthDate === input.birthDate && profile.birthTime === input.birthTime && profile.birthplace === input.birthplace.trim());
  const nextData: LocalData = {
    ...data,
    customers,
    bookings: [...data.bookings, booking],
    birthProfiles: input.birthDate && input.birthplace && !hasBirthProfile ? [
      ...data.birthProfiles,
      { id: idFactory("birth"), customerId: customer.id, label: "Booking birth details", birthDate: input.birthDate, birthTime: input.birthTime, birthplace: input.birthplace.trim() },
    ] : data.birthProfiles,
    notifications: [{ id: idFactory("notification"), customerId: customer.id, bookingId: booking.id, message: `New demo booking ${booking.reference} from ${booking.customerName}.`, createdAt, read: false }, ...data.notifications],
  };
  return { ok: true, booking, data: nextData };
}

export function updateBookingStatus(data: LocalData, bookingId: string, status: Booking["status"]) {
  if (!data.bookings.some((booking) => booking.id === bookingId)) return data;
  return { ...data, bookings: data.bookings.map((booking) => booking.id === bookingId ? { ...booking, status } : booking) };
}

export type RescheduleResult =
  | { ok: true; data: LocalData }
  | { ok: false; reason: string };

export function rescheduleBookingRecord(data: LocalData, bookingId: string, date: string, time: string): RescheduleResult {
  const target = data.bookings.find((booking) => booking.id === bookingId && booking.status === "confirmed");
  if (!target) return { ok: false, reason: "This booking is no longer active." };
  const duration = target.serviceSnapshot?.duration ?? data.services.find((service) => service.id === target.serviceId)?.duration;
  if (!duration) return { ok: false, reason: "The original service duration is unavailable." };
  if (!availableDates(data, 60).includes(date) || !data.availability.slots.includes(time)) {
    return { ok: false, reason: "That date or time is outside the current availability." };
  }
  if (!isTimeAvailable(data, date, time, target.serviceId, bookingId, duration)) {
    return { ok: false, reason: "That time is already occupied. Choose another slot." };
  }
  return {
    ok: true,
    data: { ...data, bookings: data.bookings.map((booking) => booking.id === bookingId ? { ...booking, date, time } : booking) },
  };
}

export function saveReportForBooking(
  data: LocalData,
  bookingId: string,
  title: string,
  body: string,
  published: boolean,
  options: BookingLogicOptions = {},
) {
  const booking = data.bookings.find((item) => item.id === bookingId);
  if (!booking) return data;
  const existing = data.reports.find((report) => report.bookingId === bookingId);
  const report: Report = {
    id: existing?.id ?? (options.idFactory ?? createLocalId)("report"),
    bookingId,
    customerId: booking.customerId,
    title,
    body,
    published,
    updatedAt: (options.now ?? new Date()).toISOString(),
  };
  return { ...data, reports: [...data.reports.filter((item) => item.bookingId !== bookingId), report] };
}

export function customerWorkspaceRecords(data: LocalData, customerId: string) {
  return {
    bookings: data.bookings.filter((booking) => booking.customerId === customerId),
    birthProfiles: data.birthProfiles.filter((profile) => profile.customerId === customerId),
    reports: data.reports.filter((report) => report.customerId === customerId && report.published),
    notifications: data.notifications.filter((notification) => notification.customerId === customerId),
  };
}

export function adminCustomerRecords(data: LocalData) {
  return data.customers.map((customer) => ({
    customer,
    bookings: data.bookings.filter((booking) => booking.customerId === customer.id),
    birthProfiles: data.birthProfiles.filter((profile) => profile.customerId === customer.id),
    notes: data.notes.filter((note) => note.customerId === customer.id),
    reports: data.reports.filter((report) => report.customerId === customer.id),
    notifications: data.notifications.filter((notification) => notification.customerId === customer.id),
    reviews: data.reviews.filter((review) => review.customerId === customer.id),
  }));
}

export type StoredDataLoadResult = {
  data: LocalData;
  storageIssue: string;
  source: "v2" | "v1" | "fresh";
  migratedFromLegacy: boolean;
  persistMigration: boolean;
};

export function loadStoredLocalData(currentRaw: string | null, legacyRaw: string | null): StoredDataLoadResult {
  const readAndMigrate = (raw: string | null) => {
    if (!raw) return null;
    try {
      return migrateLocalData(JSON.parse(raw));
    } catch {
      return null;
    }
  };

  let storageIssue = "";
  const current = readAndMigrate(currentRaw);
  if (current) return { data: current, storageIssue, source: "v2", migratedFromLegacy: false, persistMigration: false };
  if (currentRaw) storageIssue = "Saved demo data could not be read. The page is showing fresh sample data; use Reset demo data to replace the saved copy.";

  const legacy = readAndMigrate(legacyRaw);
  if (legacy) {
    return {
      data: legacy,
      storageIssue: currentRaw
        ? "Current local demo data could not be read. Older v1 data was loaded for this visit; both saved copies were left in place."
        : "Older local demo data was migrated. Its existing bookings, references, statuses, notes, reports, and admin edits were preserved.",
      source: "v1",
      migratedFromLegacy: true,
      persistMigration: !currentRaw,
    };
  }
  if (legacyRaw) storageIssue = "Saved demo data was incomplete or from an unsupported version. The page is showing fresh sample data; use Reset demo data to replace the saved copy.";
  return { data: createDemoData(), storageIssue, source: "fresh", migratedFromLegacy: false, persistMigration: false };
}

export function formatTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatPrice(amount: number, currency: "INR" = "INR") {
  return new Intl.NumberFormat("en-IN", { currency, maximumFractionDigits: 0, style: "currency" }).format(amount);
}

export const inr = new Intl.NumberFormat("en-IN", {
  currency: "INR",
  maximumFractionDigits: 0,
  style: "currency",
});
