import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { contactDetails, siteName, whatsappUrl } from "@/data/public-content";
import { HeroBackdrop } from "@/components/hero-backdrop";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return <div className="public-site">
    <HeroBackdrop />
    <PublicHeader />
    <main>{children}</main>
    <footer className="public-footer">
      <div className="public-container footer-grid">
        <div><h2>{siteName}</h2><p>Vedic astrology and Vastu guidance.</p></div>
        <div><h3>Explore</h3><Link href="/about">About us</Link><Link href="/services">Services</Link><Link href="/recent-updates">Recent Updates</Link></div>
        <div><h3>Resources</h3><Link href="/zodiac">Zodiac guide</Link><Link href="/gallery">Gallery & achievements</Link></div>
        <div><h3>Connect</h3><Link href="/contact">Contact us</Link><a href={`tel:${contactDetails.phone}`}>{contactDetails.phone}</a><a href={whatsappUrl}>WhatsApp ↗</a></div>
      </div>
      <div className="public-container footer-bottom">© {siteName}</div>
    </footer>
  </div>;
}

export function PublicIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <section className="public-intro"><div className="public-container">
    <p className="public-kicker">{eyebrow}</p><h1>{title}</h1>{children && <p className="public-lede">{children}</p>}
    <div className="public-ornament" aria-hidden="true">— ✧ —</div>
  </div></section>;
}

