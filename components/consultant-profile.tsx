"use client";

import Link from "next/link";
import { useLocalData } from "@/components/local-data-provider";
import { inr } from "@/data/demo-data";
import { BookingLink } from "@/components/booking-link";

export function ConsultantProfile({ inPage = false }: { inPage?: boolean }) {
  const { data } = useLocalData();
  const { consultant, services, availability, reviews } = data;
  const visibleReviews = reviews.filter((review) => review.visible);
  return (
    <div className="page-content profile-content">
      <section className="consultant-lead">
        <div
          aria-label={consultant.photoUrl ? `Photograph of ${consultant.name}` : "Consultant photo placeholder"}
          className={`consultant-photo glass ${consultant.photoUrl ? "has-photo" : ""}`}
          role="img"
          style={consultant.photoUrl ? { backgroundImage: `url("${consultant.photoUrl.replaceAll('"', "")}")` } : undefined}
        >
          {!consultant.photoUrl && <span aria-hidden="true">{consultant.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>}
        </div>
        <div className="consultant-intro">
          <p className="eyebrow">Your consultant · Fictional demo profile</p>
          <h1>{consultant.name}</h1>
          <p className="profile-introduction">{consultant.introduction}</p>
          <div className="profile-facts">
            <span>{consultant.experience}</span>
            <span>English · Hindi · Telugu</span>
          </div>
          <BookingLink className="button-white profile-book" inPage={inPage}>Book Consultation</BookingLink>
          <Link className="text-link profile-contact-link" href={inPage ? "#contact" : "/contact"}>Contact the consultant <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="profile-section-grid">
        <article className="glass profile-detail-card">
          <p className="card-eyebrow">Approach and background</p>
          <h2>Experience & qualifications</h2>
          <p>{consultant.experience}</p>
          <ul className="feature-list">{consultant.qualifications.map((item) => <li key={item}><span aria-hidden="true">—</span>{item}</li>)}</ul>
          <p className="profile-data-note">Experience and qualifications shown here are editable fictional demo details.</p>
        </article>
        <article className="glass profile-detail-card">
          <p className="card-eyebrow">Areas of focus</p>
          <h2>Specialties & languages</h2>
          <div className="profile-tags">{consultant.specialties.map((item) => <span key={item}>{item}</span>)}</div>
          <p className="languages-label">Consultations in</p>
          <div className="profile-tags">{consultant.languages.map((item) => <span key={item}>{item}</span>)}</div>
        </article>
        <article className="glass profile-detail-card profile-availability-card">
          <p className="card-eyebrow">Local sample schedule</p>
          <h2>Availability</h2>
          <p>{consultant.availabilitySummary}</p>
          <p className="profile-data-note">{availability.timezone}. Dates and slots are checked again when a demo booking is confirmed.</p>
          <BookingLink className="text-link" inPage={inPage}>View available times <span aria-hidden="true">↗</span></BookingLink>
        </article>
      </section>

      <section className="profile-lower-section">
        <div className="section-heading-row"><div><p className="eyebrow">Consultations</p><h2>Choose a session</h2></div><Link className="text-link" href={inPage ? "#services" : "/services"}>All services <span aria-hidden="true">↗</span></Link></div>
        <div className="compact-service-grid">
          {services.filter((service) => service.active).map((service) => (
            <article className="glass compact-service" key={service.id}>
              <h3>{service.name}</h3><p>{service.duration} min · {inr.format(service.price)}</p>
              <BookingLink className="text-link" inPage={inPage} serviceId={service.id}>Book this session <span aria-hidden="true">↗</span></BookingLink>
            </article>
          ))}
          {services.every((service) => !service.active) && <p className="empty-state glass">No sessions are currently available.</p>}
        </div>
      </section>

      {visibleReviews.length > 0 && (
        <section className="profile-lower-section">
          <div className="section-heading-row"><div><p className="eyebrow">Customer reflections · Fictional samples</p><h2>Kind words</h2></div></div>
          <div className="review-grid">{visibleReviews.map((review) => <figure className="glass review-card" key={review.id}><blockquote>“{review.quote}”</blockquote><figcaption>{review.customerName} <span aria-label={`${review.rating} out of 5 stars`}> · {"★".repeat(review.rating)}</span></figcaption></figure>)}</div>
        </section>
      )}
      <p className="page-footnote">All profile details and testimonials are fictional local demo content. Edit them in the consultant workspace before using real business details.<br /><Link className="text-link" href="/account">Customer workspace <span aria-hidden="true">↗</span></Link> · <Link className="text-link" href="/admin">Consultant workspace <span aria-hidden="true">↗</span></Link></p>
    </div>
  );
}
