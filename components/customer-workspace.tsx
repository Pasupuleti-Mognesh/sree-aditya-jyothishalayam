"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocalData } from "@/components/local-data-provider";
import { availableDates, availableTimes, customerWorkspaceRecords, formatDate, formatPrice, formatTime, localToday } from "@/data/demo-data";
import type { Booking } from "@/types/domain";

function BookingCard({ booking }: { booking: Booking }) {
  const { data, cancelBooking, rescheduleBooking } = useLocalData();
  const [reschedule, setReschedule] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const times = date ? availableTimes(data, date, booking.serviceId, booking.id, booking.serviceSnapshot.duration) : [];
  const report = data.reports.find((item) => item.bookingId === booking.id && item.customerId === booking.customerId && item.published);
  const isCurrent = booking.status === "confirmed" && booking.date >= localToday(data.availability.timezone);

  function saveNewTime() {
    if (!date || !time) return;
    const result = rescheduleBooking(booking.id, date, time);
    setMessage(result.ok ? "Your local demo booking was rescheduled." : result.reason ?? "Could not reschedule this booking.");
    if (result.ok) setReschedule(false);
  }

  return <article className="glass workspace-card">
    <div className="workspace-card-top"><div><p className="card-eyebrow">{booking.reference}</p><h3>{booking.serviceSnapshot.name}</h3></div><span className={`status-pill status-${booking.status}`}>{booking.status}</span></div>
    <p className="workspace-meta">{formatDate(booking.date)} · {formatTime(booking.time)} IST · {booking.serviceSnapshot.duration} min · {formatPrice(booking.serviceSnapshot.price, booking.serviceSnapshot.currency)}</p>
    <p className="workspace-body"><strong>What you’d like to explore:</strong> {booking.goals}</p>
    {report && <div className="report-preview"><p className="card-eyebrow">Published demo report</p><h4>{report.title}</h4><p>{report.body}</p></div>}
    {isCurrent && <div className="workspace-actions"><button className="button-secondary" onClick={() => { setReschedule((value) => !value); setMessage(""); }} type="button">{reschedule ? "Close reschedule" : "Reschedule"}</button><button className="button-secondary" onClick={() => { cancelBooking(booking.id); setMessage("Booking cancelled in this browser."); }} type="button">Cancel booking</button></div>}
    {reschedule && isCurrent && <div className="reschedule-fields"><label className="field-group"><span>New date</span><select onChange={(event) => { setDate(event.target.value); setTime(""); }} value={date}><option value="">Choose a date</option>{availableDates(data).map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}</select></label><label className="field-group"><span>New time</span><select disabled={!date} onChange={(event) => setTime(event.target.value)} value={time}><option value="">Choose a time</option>{times.map((slot) => <option key={slot} value={slot}>{formatTime(slot)}</option>)}</select></label><button className="button-white" disabled={!date || !time} onClick={saveNewTime} type="button">Save new time</button></div>}
    {message && <p aria-live="polite" className="form-feedback">{message}</p>}
  </article>;
}

export function CustomerWorkspace() {
  const { data, ready, setActiveCustomer } = useLocalData();
  if (!ready) return <div className="page-content workspace-content"><p className="empty-state glass" role="status">Loading demo customer records…</p></div>;
  const activeCustomer = data.customers.find((customer) => customer.id === data.activeCustomerId) ?? data.customers[0];
  const activeCustomerId = activeCustomer?.id ?? "";
  const today = localToday(data.availability.timezone);
  const { bookings: customerBookings, birthProfiles, reports, notifications } = customerWorkspaceRecords(data, activeCustomerId);
  const upcoming = customerBookings.filter((booking) => booking.status === "confirmed" && booking.date >= today).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const past = customerBookings.filter((booking) => booking.status !== "confirmed" || booking.date < today).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  return <div className="page-content workspace-content">
    <div className="page-intro"><p className="eyebrow">Customer workspace · Local demo</p><h1>Your consultations</h1><p>This demo selector filters fictional records. It is not authentication or access control; anyone using this browser can still inspect the local data.</p></div>
    <section className="workspace-section demo-account-section"><label className="field-group"><span>Selected demo account</span><select aria-label="Selected demo customer account" onChange={(event) => setActiveCustomer(event.target.value)} value={activeCustomerId}>{data.customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.email}</option>)}</select></label><p className="profile-data-note">Switching accounts changes which local bookings, birth details, reports, and notifications are shown.</p></section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Bookings</p><h2>Upcoming</h2></div><Link className="button-white" href="/book">Book a consultation</Link></div>{upcoming.length ? <div className="workspace-list">{upcoming.map((booking) => <BookingCard booking={booking} key={booking.id} />)}</div> : <div className="glass empty-state"><h3>No upcoming consultations</h3><p>Your locally saved demo bookings will appear here.</p><Link className="text-link" href="/book">Choose a consultation <span aria-hidden="true">↗</span></Link></div>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">History</p><h2>Past and cancelled</h2></div></div>{past.length ? <div className="workspace-list">{past.map((booking) => <BookingCard booking={booking} key={booking.id} />)}</div> : <p className="empty-state glass">No past demo bookings yet.</p>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Saved information</p><h2>Birth profiles</h2></div></div>{birthProfiles.length ? <div className="workspace-list">{birthProfiles.map((profile) => <article className="glass workspace-card" key={profile.id}><h3>{profile.label}</h3><p>{profile.birthDate} · {profile.birthTime || "Time not provided"} · {profile.birthplace}</p><p className="profile-data-note">Local demo data; no chart calculation is connected.</p></article>)}</div> : <p className="empty-state glass">No saved birth details for {activeCustomer?.name ?? "this demo account"}. No astrology chart has been calculated.</p>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Reports</p><h2>Published reports</h2></div></div>{reports.length ? <div className="workspace-list">{reports.map((report) => <article className="glass workspace-card" key={report.id}><h3>{report.title}</h3><p>{report.body}</p></article>)}</div> : <p className="empty-state glass">No reports have been published in this demo.</p>}</section>
    <section className="workspace-section"><div className="section-heading-row"><div><p className="eyebrow">Updates</p><h2>Notifications</h2></div></div>{notifications.length ? <ul className="glass notification-list">{notifications.map((notice) => <li key={notice.id}>{notice.message}</li>)}</ul> : <p className="empty-state glass">No local notifications.</p>}</section>
    <p className="page-footnote"><Link className="text-link" href="/admin">Open consultant workspace <span aria-hidden="true">↗</span></Link> · Local storage is not secure authentication or a production database.</p>
  </div>;
}
