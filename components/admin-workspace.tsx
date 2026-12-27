"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useLocalData } from "@/components/local-data-provider";
import { adminCustomerRecords, formatDate, formatPrice, formatTime, inr, isValidTime } from "@/data/demo-data";
import type { Availability, Booking, Service } from "@/types/domain";

const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function splitLines(value: string) {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

function ProfileEditor() {
  const { data, updateProfile } = useLocalData();
  const profile = data.consultant;
  const [name, setName] = useState(profile.name);
  const [introduction, setIntroduction] = useState(profile.introduction);
  const [experience, setExperience] = useState(profile.experience);
  const [qualifications, setQualifications] = useState(profile.qualifications.join("\n"));
  const [specialties, setSpecialties] = useState(profile.specialties.join("\n"));
  const [languages, setLanguages] = useState(profile.languages.join("\n"));
  const [availabilitySummary, setAvailabilitySummary] = useState(profile.availabilitySummary);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl);
  const [message, setMessage] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateProfile({ name: name.trim(), introduction: introduction.trim(), experience: experience.trim(), qualifications: splitLines(qualifications), specialties: splitLines(specialties), languages: splitLines(languages), availabilitySummary: availabilitySummary.trim(), photoUrl });
    setMessage("Consultant profile saved in this browser.");
  }
  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage("Choose an image file."); return; }
    if (file.size > 850_000) { setMessage("For browser storage, choose an image smaller than 850 KB."); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") { setPhotoUrl(reader.result); setMessage("Photo selected. Save the profile to keep it in local demo data."); } };
    reader.readAsDataURL(file);
  }
  return <form className="glass admin-card admin-form" onSubmit={save}>
    <p className="card-eyebrow">Single consultant profile</p><h2>Profile and public content</h2>
    <div className="admin-fields"><label className="field-group"><span>Consultant name</span><input maxLength={120} onChange={(event) => setName(event.target.value)} required value={name} /></label><label className="field-group"><span>Experience</span><input maxLength={180} onChange={(event) => setExperience(event.target.value)} value={experience} /></label>
      <label className="field-group field-wide"><span>Professional introduction</span><textarea maxLength={1400} onChange={(event) => setIntroduction(event.target.value)} required rows={3} value={introduction} /></label>
      <label className="field-group"><span>Qualifications · one per line</span><textarea onChange={(event) => setQualifications(event.target.value)} rows={4} value={qualifications} /></label><label className="field-group"><span>Specialties · one per line</span><textarea onChange={(event) => setSpecialties(event.target.value)} rows={4} value={specialties} /></label>
      <label className="field-group"><span>Languages · one per line</span><textarea onChange={(event) => setLanguages(event.target.value)} rows={3} value={languages} /></label><label className="field-group"><span>Public availability summary</span><input maxLength={180} onChange={(event) => setAvailabilitySummary(event.target.value)} value={availabilitySummary} /></label>
      <label className="field-group field-wide"><span>Consultant photograph</span><input accept="image/*" onChange={selectPhoto} type="file" /><small>Optional, local only. Image files up to 850 KB. No cloud upload.</small></label>
    </div>
    <div className="admin-actions"><button className="button-white" type="submit">Save profile</button>{photoUrl && <button className="button-secondary" onClick={() => setPhotoUrl("")} type="button">Remove photo</button>}</div>
    {message && <p aria-live="polite" className="form-feedback">{message}</p>}
    <p className="profile-data-note">This profile starts with fictional sample text. Replace it with the consultant’s approved details and qualifications.</p>
  </form>;
}

function ServiceEditor({ service }: { service: Service }) {
  const { saveService } = useLocalData();
  const [draft, setDraft] = useState(service);
  const [message, setMessage] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveService({ ...draft, price: Math.max(0, Number(draft.price)), duration: Math.max(15, Number(draft.duration)), includes: splitLines(draft.includes.join("\n")) });
    setMessage("Service saved locally.");
  }
  return <form className="glass service-edit-card" onSubmit={save}>
    <div className="service-editor-top"><div><p className="card-eyebrow">Shared service data</p><h3>{service.name}</h3></div><label className="toggle-label"><input checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} type="checkbox" /> Available</label></div>
    <div className="admin-fields"><label className="field-group"><span>Service name</span><input maxLength={100} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} /></label><label className="field-group"><span>Duration · minutes</span><input min={15} onChange={(event) => setDraft({ ...draft, duration: Number(event.target.value) })} required type="number" value={draft.duration} /></label><label className="field-group"><span>Sample price · ₹</span><input min={0} onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} required type="number" value={draft.price} /></label><label className="field-group field-wide"><span>Description</span><textarea maxLength={900} onChange={(event) => setDraft({ ...draft, description: event.target.value })} required rows={3} value={draft.description} /></label><label className="field-group"><span>What’s included · one per line</span><textarea onChange={(event) => setDraft({ ...draft, includes: splitLines(event.target.value) })} rows={4} value={draft.includes.join("\n")} /></label><label className="field-group"><span>Suitable for</span><textarea maxLength={500} onChange={(event) => setDraft({ ...draft, suitableFor: event.target.value })} rows={4} value={draft.suitableFor} /></label></div>
    <button className="button-white" type="submit">Save service</button>{message && <p aria-live="polite" className="form-feedback">{message}</p>}
  </form>;
}

function AvailabilityEditor() {
  const { data, saveAvailability, updateProfile } = useLocalData();
  const [draft, setDraft] = useState<Availability>(data.availability);
  const [summary, setSummary] = useState(data.consultant.availabilitySummary);
  const [newBlock, setNewBlock] = useState("");
  const [message, setMessage] = useState("");
  function toggleDay(day: number) {
    setDraft({ ...draft, weekdays: draft.weekdays.includes(day) ? draft.weekdays.filter((value) => value !== day) : [...draft.weekdays, day].sort() });
  }
  function save() {
    if (draft.slots.some((slot) => !isValidTime(slot))) {
      setMessage("Enter each start time as a valid 24-hour time, from 00:00 through 23:59.");
      return;
    }
    saveAvailability({ ...draft, slots: [...new Set(draft.slots)].sort() });
    updateProfile({ ...data.consultant, availabilitySummary: summary });
    setMessage("Availability saved. New bookings now use this schedule.");
  }
  return <section className="glass admin-card">
    <p className="card-eyebrow">Schedule</p><h2>Weekly availability and holidays</h2>
    <fieldset className="weekday-picker"><legend>Open weekdays</legend>{weekDays.map((day, index) => <label key={day}><input checked={draft.weekdays.includes(index)} onChange={() => toggleDay(index)} type="checkbox" />{day}</label>)}</fieldset>
    <label className="field-group availability-slots"><span>Start times · one HH:MM per line (24-hour clock)</span><textarea onChange={(event) => setDraft({ ...draft, slots: splitLines(event.target.value) })} rows={5} value={draft.slots.join("\n")} /></label>
    <label className="field-group availability-summary-input"><span>Public availability description</span><input maxLength={180} onChange={(event) => setSummary(event.target.value)} value={summary} /></label>
    <div className="blocked-date-row"><label className="field-group"><span>Add a holiday or blocked date</span><input onChange={(event) => setNewBlock(event.target.value)} type="date" value={newBlock} /></label><button className="button-secondary" disabled={!newBlock} onClick={() => { if (!draft.blockedDates.includes(newBlock)) setDraft({ ...draft, blockedDates: [...draft.blockedDates, newBlock].sort() }); setNewBlock(""); }} type="button">Block date</button></div>
    {draft.blockedDates.length > 0 && <ul className="blocked-date-list">{draft.blockedDates.map((day) => <li key={day}>{formatDate(day)} <button aria-label={`Remove blocked date ${day}`} onClick={() => setDraft({ ...draft, blockedDates: draft.blockedDates.filter((item) => item !== day) })} type="button">Remove</button></li>)}</ul>}
    <button className="button-white" onClick={save} type="button">Save availability</button>{message && <p aria-live="polite" className="form-feedback">{message}</p>}
  </section>;
}

function AdminBookingCard({ booking }: { booking: Booking }) {
  const { data, saveNote, saveReport, setBookingStatus } = useLocalData();
  const note = data.notes.find((item) => item.bookingId === booking.id);
  const report = data.reports.find((item) => item.bookingId === booking.id && item.customerId === booking.customerId);
  const [noteText, setNoteText] = useState(note?.text ?? "");
  const [title, setTitle] = useState(report?.title ?? "Consultation report");
  const [body, setBody] = useState(report?.body ?? "");
  const [message, setMessage] = useState("");
  return <article className="glass admin-booking-card">
    <div className="workspace-card-top"><div><p className="card-eyebrow">{booking.reference}</p><h3>{booking.customerName} · {booking.serviceSnapshot.name}</h3></div><span className={`status-pill status-${booking.status}`}>{booking.status}</span></div>
    <div className="admin-booking-details"><p><strong>When:</strong> {formatDate(booking.date)} · {formatTime(booking.time)} IST</p><p><strong>Booked service:</strong> {booking.serviceSnapshot.duration} min · {formatPrice(booking.serviceSnapshot.price, booking.serviceSnapshot.currency)}</p><p><strong>Contact:</strong> {booking.customerEmail} · {booking.customerPhone}</p><p><strong>Birth details:</strong> {booking.birthDate || "Not given"} · {booking.birthTime || "Time not given"} · {booking.birthplace || "Not given"}</p><p><strong>Goals:</strong> {booking.goals || "Not provided"}</p></div>
    <div className="admin-booking-actions">{booking.status === "confirmed" && <><button className="button-secondary" onClick={() => setBookingStatus(booking.id, "completed")} type="button">Mark completed</button><button className="button-secondary" onClick={() => setBookingStatus(booking.id, "cancelled")} type="button">Cancel booking</button></>}</div>
    <div className="admin-fields admin-record-fields"><label className="field-group"><span>Private consultant notes</span><textarea maxLength={4000} onChange={(event) => setNoteText(event.target.value)} rows={4} value={noteText} /></label><label className="field-group"><span>Report title</span><input maxLength={160} onChange={(event) => setTitle(event.target.value)} value={title} /></label><label className="field-group field-wide"><span>Report draft / published text</span><textarea maxLength={10000} onChange={(event) => setBody(event.target.value)} rows={5} value={body} /></label></div>
    <div className="admin-actions"><button className="button-secondary" onClick={() => { saveNote(booking.id, noteText); setMessage("Private note saved locally."); }} type="button">Save private note</button><button className="button-white" onClick={() => { saveReport(booking.id, title, body, false); setMessage("Report draft saved locally."); }} type="button">Save report draft</button><button className="button-secondary" disabled={!body.trim()} onClick={() => { saveReport(booking.id, title, body, true); setMessage("Report published to the customer workspace."); }} type="button">Publish report</button></div>
    {report?.published && <p className="form-feedback">A report is currently published. Saving a draft does not unpublish it; publish an updated version to replace it.</p>}{message && <p aria-live="polite" className="form-feedback">{message}</p>}
  </article>;
}

export function AdminWorkspace() {
  const { data, toggleReview, resetDemoData, ready } = useLocalData();
  if (!ready) {
    return <div className="page-content workspace-content"><p className="empty-state glass" role="status">Loading your local demo workspace…</p></div>;
  }
  const estimated = data.bookings.filter((booking) => booking.status !== "cancelled").reduce((sum, booking) => sum + booking.serviceSnapshot.price, 0);
  const customers = adminCustomerRecords(data);
  return <div className="page-content workspace-content">
    <div className="page-intro"><p className="eyebrow">Consultant workspace · Local demo</p><h1>Manage your practice</h1><p>This open demo has no admin login. Do not store real customer records or private notes here.</p></div>
    <div className="local-only-banner glass"><strong>Browser-local prototype</strong><span>Local storage is visible to browser users and is not secure authentication, a backup or a production database.</span></div>
    <section className="admin-metrics"><article className="glass metric-card"><span>Saved demo bookings</span><strong>{data.bookings.length}</strong></article><article className="glass metric-card"><span>Confirmed</span><strong>{data.bookings.filter((booking) => booking.status === "confirmed").length}</strong></article><article className="glass metric-card"><span>Simulated booking value</span><strong>{inr.format(estimated)}</strong><small>No money collected</small></article></section>
    <section className="workspace-section"><ProfileEditor /></section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Catalog</p><h2>Services and sample prices</h2></div></div><div className="admin-service-list">{data.services.map((service) => <ServiceEditor key={service.id} service={service} />)}</div></section>
    <section className="workspace-section"><AvailabilityEditor /></section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Customer records · all demo accounts</p><h2>Customers</h2></div></div>{customers.length ? <div className="admin-customer-list">{customers.map(({ customer, bookings, birthProfiles: births, reports, notifications, notes }) => {
      return <article className="glass admin-customer-card" key={customer.id}><div className="workspace-card-top"><div><p className="card-eyebrow">{customer.id}</p><h3>{customer.name}</h3></div><span className="status-pill">{bookings.length} bookings</span></div><p>{customer.email} · {customer.phone || "No phone saved"}</p>
        {bookings.length > 0 && <div className="admin-customer-records"><strong>Bookings</strong><ul className="admin-customer-bookings">{bookings.map((booking) => <li key={booking.id}>{booking.reference} · {booking.serviceSnapshot.name} · {booking.status} · {formatDate(booking.date)} at {formatTime(booking.time)} · {booking.serviceSnapshot.duration} min · {formatPrice(booking.serviceSnapshot.price, booking.serviceSnapshot.currency)}</li>)}</ul></div>}
        {births.length > 0 && <div className="admin-customer-records"><strong>Birth profiles</strong><ul className="admin-customer-bookings">{births.map((profile) => <li key={profile.id}>{profile.label} · {profile.birthDate} · {profile.birthTime || "Time not provided"} · {profile.birthplace}</li>)}</ul></div>}
        {notes.length > 0 && <div className="admin-customer-records"><strong>Private consultant notes</strong><ul className="admin-customer-bookings">{notes.map((note) => <li key={note.id}>{data.bookings.find((booking) => booking.id === note.bookingId)?.reference ?? "Booking"}: {note.text || "Empty note"}</li>)}</ul></div>}
        {reports.length > 0 && <div className="admin-customer-records"><strong>Reports</strong><ul className="admin-customer-bookings">{reports.map((report) => <li key={report.id}>{report.title} · {report.published ? "Published" : "Draft"} · {report.body}</li>)}</ul></div>}
        {notifications.length > 0 && <div className="admin-customer-records"><strong>Notifications</strong><ul className="admin-customer-bookings">{notifications.map((notice) => <li key={notice.id}>{notice.read ? "Read" : "Unread"} · {notice.message}</li>)}</ul></div>}
      </article>;
    })}</div> : <p className="empty-state glass">No demo customer records yet.</p>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Appointments</p><h2>Booking management</h2></div></div>{data.bookings.length ? <div className="admin-booking-list">{data.bookings.map((booking) => <AdminBookingCard booking={booking} key={booking.id} />)}</div> : <p className="empty-state glass">No demo bookings yet. Create one from the booking page to see appointment details here.</p>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Content</p><h2>Customer reviews</h2></div></div><div className="admin-review-list">{data.reviews.length ? data.reviews.map((review) => <article className="glass admin-review-card" key={review.id}><div><strong>{review.customerName}</strong><p>“{review.quote}”</p></div><button className="button-secondary" onClick={() => toggleReview(review.id)} type="button">{review.visible ? "Hide review" : "Show review"}</button></article>) : <p className="empty-state glass">No reviews yet.</p>}</div></section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Local data</p><h2>Reset fictional demo data</h2></div></div><p className="profile-data-note">Reset removes current browser-local demo edits and bookings, then reloads the fictional starting data.</p><button className="button-secondary" onClick={() => { if (window.confirm("Reset all fictional demo data saved in this browser?")) resetDemoData(); }} type="button">Reset demo data</button><Link className="text-link admin-account-link" href="/account">View customer workspace <span aria-hidden="true">↗</span></Link></section>
  </div>;
}
