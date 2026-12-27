import Link from "next/link";
import { GuidanceCallout, SectionHeading, ServiceCards, ZodiacGrid } from "@/components/public-sections";
import { PublicGallery } from "@/components/public-gallery";
import { TestimonialSection } from "@/components/testimonial-section";
import Image from "next/image";
import { consultantProfile, siteName } from "@/data/public-content";

export function ReferencePublicHome() {
  return <>
    <section className="public-hero">
      <div className="hero-wheel-backdrop" aria-hidden="true">
        <Image alt="" className="hero-wheel-etching" src="/vedic-zodiac-etching.webp" width={468} height={468} unoptimized priority />
      </div>
      <div className="public-container public-hero-centered">
        <div className="public-hero-copy">
          <p className="public-kicker"><span className="kicker-line" /> Jyotish · Vastu Shastra</p>
          <h1>Jyotish for life’s <em>turning points</em></h1>
          <p className="public-hero-brand">{siteName}</p>
          <p className="public-hero-description">A contemporary space for Vedic astrology and Vastu, with personal perspectives on work, relationships and home.</p>
          <div className="public-actions"><Link className="public-button" href="/services">Explore services <span aria-hidden="true">↗</span></Link><Link className="public-outline-button" href="/about">About us</Link></div>
        </div>
      </div>
      <Link className="hero-scroll-link" href="#about">Our practice <span aria-hidden="true">↓</span></Link>
    </section>

    <section className="public-section" id="about"><div className="public-container about-split">
      <div><p className="public-kicker">About the practice</p><h2>Tradition with a personal perspective</h2><p>At {siteName}, {consultantProfile.name} brings Jyotish and Vastu into conversations about your questions, priorities and the spaces around you.</p><Link className="public-text-link" href="/about">Meet the practice ↗</Link></div>
      <figure className="about-art home-consultant-art">
        <div className="about-portrait"><Image src={consultantProfile.portrait || "/dsn-murthy-portrait.webp"} alt={`Portrait of ${consultantProfile.name}`} fill sizes="(max-width: 760px) 72vw, 360px" /></div>
        <figcaption>{consultantProfile.name}</figcaption>
      </figure>
    </div></section>

    <section className="public-section public-section-alt" id="services"><div className="public-container">
      <SectionHeading kicker="Our services" title="Choose your area of focus">From birth charts to spatial planning, find the subject that best fits your questions.</SectionHeading>
      <ServiceCards /><p className="public-center-action"><Link className="public-outline-button" href="/services">View all services</Link></p>
    </div></section>

    <section className="public-section" id="guidance"><div className="public-container">
      <SectionHeading kicker="Practice areas" title="Three ways to explore" />
      <div className="focus-grid">
        {[["Vedic astrology", "Read the chart as a framework for reflecting on life’s changing priorities.", "/astrology"], ["Vastu Shastra", "Consider how direction, light and layout shape the spaces you use.", "/vastu"], ["Recent Updates", "See the latest posts from the practice.", "/recent-updates"]].map(([title, body, href]) =>
          <Link className="focus-card" href={href} key={title}><h3>{title}</h3><p>{body}</p><span>Explore ↗</span></Link>)}
      </div>
    </div></section>

    <section className="public-section public-section-alt" id="zodiac"><div className="public-container">
      <SectionHeading kicker="Zodiac guide" title="The twelve signs, at a glance">Browse each sign’s traditional name and interpretive themes.</SectionHeading>
      <ZodiacGrid />
    </div></section>

    <section className="public-section" id="resources"><div className="public-container">
      <SectionHeading kicker="Visual resources" title="The study collection" />
      <PublicGallery />
      <p className="public-center-action"><Link className="public-outline-button" href="/gallery">Open gallery</Link></p>
      <div className="focus-grid">
        {[["Gallery", "Explore achievements and celestial illustrations.", "/gallery"], ["Recent Updates", "View photos, videos and news from the practice.", "/recent-updates"]].map(([title, body, href]) =>
          <Link className="focus-card" href={href} key={title}><h3>{title}</h3><p>{body}</p><span>Explore ↗</span></Link>)}
      </div>
    </div></section>

    <section className="public-section public-section-alt" id="testimonials"><div className="public-container">
      <TestimonialSection />
    </div></section>
    <GuidanceCallout />
  </>;
}

