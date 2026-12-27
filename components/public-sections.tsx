import Link from "next/link";
import { services, siteName, zodiac } from "@/data/public-content";
import { CelestialSeal } from "@/components/celestial-seal";

export function SectionHeading({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return <div className="public-section-heading"><p className="public-kicker">{kicker}</p><h2>{title}</h2>{children && <p>{children}</p>}<span className="public-ornament" aria-hidden="true">— ✧ —</span></div>;
}

export function ServiceCards({ category }: { category?: string }) {
  return <div className="public-card-grid">{services.filter(s => !category || s.category === category).map((service, index) =>
    <article className="public-card" key={service.slug}>
      <div className="public-card-top"><span className="public-card-icon" aria-hidden="true">{["☉", "☽", "✧", "⌖", "✳", "☼"][index % 6]}</span><span className="public-card-number">{String(index + 1).padStart(2, "0")}</span></div>
      <p className="public-kicker">{service.category}</p><h3>{service.name}</h3><p>{service.description}</p>
      <Link className="public-text-link" href={`/services/${service.slug}`}>Explore service <span aria-hidden="true">↗</span></Link>
    </article>)}</div>;
}

export function ZodiacGrid() {
  return <div className="zodiac-grid">{zodiac.map(sign => <Link className="zodiac-card" key={sign.name} href={`/zodiac/${sign.name.toLowerCase()}`}>
    <span className="zodiac-symbol" aria-hidden="true">{sign.symbol}{"\uFE0E"}</span><strong>{sign.name}</strong><small>{sign.vedic}</small>
  </Link>)}</div>;
}

export function GuidanceCallout() {
  return <section className="public-callout"><div className="public-container callout-inner">
    <div><p className="public-kicker">Contact</p><h2>Bring us your questions</h2><p>Find contact information for {siteName}.</p><Link className="public-button" href="/contact">Contact us <span aria-hidden="true">↗</span></Link></div>
    <CelestialSeal className="callout-seal" transparent />
  </div></section>;
}

