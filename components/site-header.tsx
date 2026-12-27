"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/brand-mark";

const navigation = [
  { href: "/astrologers", label: "Astrologers" },
  { href: "/services", label: "Services" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="nav-shell glass">
        <Link aria-label="Celestial Consult home" className="brand-link" href="/" onClick={() => setMenuOpen(false)}>
          <BrandMark />
          <span>Celestial Consult</span>
        </Link>
        <nav aria-label="Primary navigation" className="desktop-navigation">
          {navigation.map((item) => (
            <Link aria-current={pathname === item.href ? "page" : undefined} className="nav-link" href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <Link className="nav-book button-white" href="/book" onClick={() => setMenuOpen(false)}>Book Consultation</Link>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="mobile-menu glass-circle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <path
                d={menuOpen ? "m6 6 12 12M18 6 6 18" : "M4.5 7h15M4.5 12h15M4.5 17h15"}
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.7"
              />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile navigation" className="mobile-navigation glass" id="mobile-navigation">
          {navigation.map((item) => (
            <Link className="mobile-nav-link" href={item.href} key={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}<span aria-hidden="true">↗</span>
            </Link>
          ))}
          <Link className="mobile-nav-link" href="/book" onClick={() => setMenuOpen(false)}>
            Book Consultation<span aria-hidden="true">↗</span>
          </Link>
        </nav>
      )}
    </header>
  );
}
