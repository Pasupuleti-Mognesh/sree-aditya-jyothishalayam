"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useLocalData } from "@/components/local-data-provider";
import { availableDates, availableTimes, formatDate, formatPrice, formatTime, inr } from "@/data/demo-data";
import type { Booking } from "@/types/domain";
import { SELECT_BOOKING_SERVICE } from "@/components/booking-link";

type Draft = Omit<Booking, "id" | "reference" | "serviceSnapshot" | "createdAt" | "status">;

export function BookingFlow({ initialServiceId = "" }: { initialServiceId?: string }) {
  const { data, createBooking } = useLocalData();
  const activeServices = data.services.filter((service) => service.active);
  const activeCustomer = data.customers.find((customer) => customer.id === data.activeCustomerId) ?? data.customers[0];
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [step, setStep] = useState<"details" | "review" | "confirmed">("details");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const selectService = (event: Event) => {
      const id: unknown = (event as CustomEvent<unknown>).detail;
      if (typeof id === "string" && data.services.some((service) => service.id === id && service.active)) {
        setServiceId(id);
        setTime("");
        setStep("details");
        setError("");
      }
    };
    window.addEventListener(SELECT_BOOKING_SERVICE, selectService);
    return () => window.removeEventListener(SELECT_BOOKING_SERVICE, selectService);
  }, [data.services]);
  const dates = useMemo(() => availableDates(data), [data]);
  const times = useMemo(() => date && serviceId ? availableTimes(data, date, serviceId) : [], [data, date, serviceId]);
  const selectedService = activeServices.find((service) => service.id === serviceId);
  const draftCustomer = draft ? data.customers.find((customer) => customer.id === draft.customerId) : activeCustomer;

  function reviewBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    if (!selectedService || !times.includes(time)) {
      setError("Choose an available consultation, date and time before continuing.");
      return;
    }
    setDraft({
      serviceId,
      customerId: data.activeCustomerId,
      date,
      time,
      customerName: String(form.get("customerName") ?? "").trim(),
      customerEmail: String(form.get("customerEmail") ?? "").trim(),
      customerPhone: String(form.get("customerPhone") ?? "").trim(),
      birthDate: String(form.get("birthDate") ?? ""),
      birthTime: String(form.get("birthTime") ?? ""),
      birthplace: String(form.get("birthplace") ?? "").trim(),
      goals: String(form.get("goals") ?? "").trim(),
    });
    setStep("review");
  }

  function confirmBooking() {
    if (!draft) return;
    const result = createBooking(draft);
    if (!result.ok) {
      setError(result.reason);
      setStep("details");
      return;
    }
    setBooking(result.booking);
    setError("");
    setStep("confirmed");
  }

  if (!activeServices.length) return <section className="glass empty-state"><h2>Booking is temporarily unavailable</h2><p>No consultation is currently open for booking.</p><Link className="text-link" href="/contact">Contact the consultant <span aria-hidden="true">↗</span></Link></section>;

  if (step === "confirmed" && booking) {
    return <section aria-live="polite" className="glass booking-panel confirmation-panel">
      <div aria-hidden="true" className="confirmation-symbol"><svg fill="none" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg></div>
      <p className="eyebrow">Demo booking confirmed</p><h2>Your consultation is saved locally</h2>
      <p className="confirmation-copy">Reference: <strong>{booking.reference}</strong>. This appointment exists only in this browser. It has not been sent to the consultant.</p>
      <dl className="confirmation-details"><div><dt>Consultation</dt><dd>{booking.serviceSnapshot.name} · {booking.serviceSnapshot.duration} min</dd></div><div><dt>Consultant</dt><dd>{data.consultant.name}</dd></div><div><dt>Date and time</dt><dd>{formatDate(booking.date)} · {formatTime(booking.time)} IST</dd></div><div><dt>Sample price</dt><dd>{formatPrice(booking.serviceSnapshot.price, booking.serviceSnapshot.currency)}</dd></div></dl>
      <Link className="button-white confirmation-reset" href="/account">View your demo bookings</Link>
    </section>;
  }

  if (step === "review" && draft) {
    return <section className="glass booking-panel">
      <p className="booking-demo-label">REVIEW · NO PAYMENT · {draftCustomer?.name ?? "DEMO ACCOUNT"}</p><h2 className="booking-review-title">Check your details</h2>
      <dl className="booking-review-list"><div><dt>Consultation</dt><dd>{selectedService?.name} · {selectedService?.duration} min · {selectedService ? inr.format(selectedService.price) : ""}</dd></div><div><dt>Demo customer</dt><dd>{draftCustomer?.name ?? "Not selected"}</dd></div><div><dt>Consultant</dt><dd>{data.consultant.name}</dd></div><div><dt>Date and time</dt><dd>{formatDate(draft.date)} · {formatTime(draft.time)} IST</dd></div><div><dt>Your contact</dt><dd>{draft.customerName} · {draft.customerEmail} · {draft.customerPhone}</dd></div><div><dt>Birth details</dt><dd>{draft.birthDate} · {draft.birthTime || "Time not provided"} · {draft.birthplace}</dd></div><div><dt>Questions or goals</dt><dd>{draft.goals}</dd></div></dl>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="booking-review-actions"><button className="button-secondary" onClick={() => { setError(""); setStep("details"); }} type="button">Edit details</button><button className="button-white" onClick={confirmBooking} type="button">Confirm demo booking</button></div>
      <p className="booking-disclaimer">This creates a local sample booking only. No payment, email or real appointment is involved.</p>
    </section>;
  }

  return <form className="glass booking-panel" key={activeCustomer?.id} onSubmit={reviewBooking}>
    <p className="booking-demo-label">DEMO BOOKING · LOCAL BROWSER ONLY · {activeCustomer?.name ?? "CUSTOMER NOT SELECTED"}</p>
    <p className="booking-disclaimer">This booking will be attached to the selected demo customer. <Link className="text-link" href="/account">Switch demo customer</Link></p>
    <div className="booking-fields">
      <label className="field-group field-wide"><span>Consultation service</span><select onChange={(event) => { setServiceId(event.target.value); setTime(""); }} required value={serviceId}><option disabled value="">Choose a consultation</option>{activeServices.map((service) => <option key={service.id} value={service.id}>{service.name} · {service.duration} min · {inr.format(service.price)}</option>)}</select></label>
      <label className="field-group"><span>Available date</span><select onChange={(event) => { setDate(event.target.value); setTime(""); }} required value={date}><option disabled value="">Choose a date</option>{dates.map((value) => <option key={value} value={value}>{formatDate(value)}</option>)}</select></label>
      <label className="field-group"><span>Available time · IST</span><select disabled={!date || !serviceId} onChange={(event) => setTime(event.target.value)} required value={time}><option disabled value="">{date ? times.length ? "Choose a time" : "No times available" : "Choose a date first"}</option>{times.map((value) => <option key={value} value={value}>{formatTime(value)}</option>)}</select></label>
      <label className="field-group"><span>Your name</span><input autoComplete="name" defaultValue={draft?.customerName ?? activeCustomer?.name} maxLength={100} name="customerName" required /></label>
      <label className="field-group"><span>Email address</span><input autoComplete="email" defaultValue={draft?.customerEmail ?? activeCustomer?.email} maxLength={200} name="customerEmail" required type="email" /></label>
      <label className="field-group"><span>Phone number</span><input autoComplete="tel" defaultValue={draft?.customerPhone ?? activeCustomer?.phone} maxLength={40} name="customerPhone" required type="tel" /></label>
      <label className="field-group"><span>Birth date</span><input defaultValue={draft?.birthDate} name="birthDate" required type="date" /></label>
      <label className="field-group"><span>Birth time <small>(if known)</small></span><input defaultValue={draft?.birthTime} name="birthTime" type="time" /></label>
      <label className="field-group field-wide"><span>Birthplace</span><input autoComplete="address-level2" defaultValue={draft?.birthplace} maxLength={160} name="birthplace" placeholder="City and country" required /></label>
      <label className="field-group field-wide"><span>Questions or consultation goals</span><textarea defaultValue={draft?.goals} maxLength={2000} name="goals" placeholder="What would you like to explore?" required rows={4} /></label>
    </div>
    {selectedService && <div className="booking-summary"><div><span>Consultant</span><strong>{data.consultant.name}</strong></div><div><span>Sample total</span><strong>{inr.format(selectedService.price)} · {selectedService.duration} min</strong></div></div>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button-white booking-submit" type="submit">Review booking</button>
    <p className="booking-disclaimer">The local browser is not secure account storage. Avoid entering sensitive information. No real booking or payment is connected.</p>
  </form>;
}
