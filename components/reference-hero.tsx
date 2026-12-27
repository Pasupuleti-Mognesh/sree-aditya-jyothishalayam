import Link from "next/link";
import { siteName } from "@/data/public-content";

export function ReferenceHero() {
  return (
    <div className="reference-artboard">
      <h1 className="sr-only">{siteName}</h1>
      <div aria-hidden="true" className="reference-wheel">
        <div className="reference-wheel-spin" />
      </div>
      <div aria-hidden="true" className="reference-live-type">
        <span className="reference-live-title">Sree Aditya</span>
        <span className="reference-live-divider">✧</span>
        <span className="reference-live-subtitle">Jyothishalayam</span>
        <span className="reference-live-tagline">Aligning Stars. Balancing Spaces. Enriching Lives.</span>
        <span className="reference-live-cta">Explore Services</span>
      </div>
      <Link className="reference-hit reference-explore" href="#services">
        <span className="sr-only">Explore Services</span>
      </Link>
      <Link className="reference-hit reference-scroll" href="#about">
        <span className="sr-only">Scroll down to About Us</span>
      </Link>
      <Link className="reference-hit reference-astrology" href="#astrology">
        <span className="sr-only">Discover Vedic Astrology</span>
      </Link>
      <Link className="reference-hit reference-vastu" href="#vastu">
        <span className="sr-only">Explore Vastu</span>
      </Link>
    </div>
  );
}
