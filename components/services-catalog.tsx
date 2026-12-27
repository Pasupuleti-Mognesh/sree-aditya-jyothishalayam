"use client";

import Link from "next/link";
import { useLocalData } from "@/components/local-data-provider";
import { inr } from "@/data/demo-data";
import { BookingLink } from "@/components/booking-link";

export function ServicesCatalog({ inPage = false }: { inPage?: boolean }) {
  const { data } = useLocalData();
  const services = data.services.filter((service) => service.active);
  return (
    <>
      {services.length ? (
        <section aria-label="Consultation services" className="card-grid">
          {services.map((service, index) => (
            <article className="glass info-card service-card" key={service.id}>
              <div aria-hidden="true" className="service-index">{String(index + 1).padStart(2, "0")}</div>
              <p className="card-eyebrow">Consultation with one independent consultant</p>
              <h2>{service.name}</h2>
              <p className="service-meta">{service.duration} minutes <span aria-hidden="true">·</span> {inr.format(service.price)}</p>
              <p className="card-description">{service.description}</p>
              <h3 className="service-subheading">What’s included</h3>
              <ul className="feature-list">
                {service.includes.map((item) => <li key={item}><span aria-hidden="true">—</span>{item}</li>)}
              </ul>
              <p className="service-suitable"><strong>Suitable for:</strong> {service.suitableFor}</p>
              <BookingLink className="text-link" inPage={inPage} serviceId={service.id}>Book this consultation <span aria-hidden="true">↗</span></BookingLink>
            </article>
          ))}
        </section>
      ) : (
        <section className="glass empty-state" aria-live="polite">
          <h2>Consultations are temporarily unavailable</h2>
          <p>Please check again later or use the contact page to leave a local demo message.</p>
          <Link className="text-link" href={inPage ? "#contact" : "/contact"}>Contact the consultant <span aria-hidden="true">↗</span></Link>
        </section>
      )}
      <p className="page-footnote">Fictional prototype prices and descriptions. No payment is collected.</p>
    </>
  );
}
