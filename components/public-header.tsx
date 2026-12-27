"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteName } from "@/data/public-content";
import { RecentPostBubble } from "@/components/recent-post-bubble";

const links = [
  ["/", "Home"], ["/about", "About Us"], ["/services", "Services"],
  ["/astrology", "Astrology"], ["/vastu", "Vastu"], ["/gallery", "Gallery"],
  ["/recent-updates", "Recent Updates"],
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return <header className="public-header">
    <div className="public-nav-wrap">
      <Link className="public-brand" href="/" onClick={() => setOpen(false)} aria-label={`${siteName} home`}>
        <Image className="public-brand-logo" src="/sree-aditya-logo.webp" alt="" width={48} height={48} unoptimized priority /><span>{siteName}</span>
      </Link>
      <button type="button" className="public-menu-toggle" aria-expanded={open} aria-controls="public-navigation" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="public-navigation" className={`public-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
        {links.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
        <Link className="public-nav-contact" href="/contact" aria-current={path === "/contact" ? "page" : undefined} onClick={() => setOpen(false)}>Contact</Link>
      </nav>
      <RecentPostBubble />
    </div>
  </header>;
}

