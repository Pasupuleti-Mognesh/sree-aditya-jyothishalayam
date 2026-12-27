"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { publishedUpdates } from "@/data/published-updates";

export function RecentPostBubble() {
  const latest = publishedUpdates[0];
  const [visible, setVisible] = useState(Boolean(latest));

  useEffect(() => {
    if (!visible || !latest) return;
    const timeout = window.setTimeout(() => setVisible(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [latest, visible]);

  return <div className="recent-post-bubble-wrap">
    <button className="recent-post-bubble-button" type="button" aria-label={latest ? "Show the latest post" : "Show recent updates"} aria-expanded={visible} aria-controls="latest-update-preview" onClick={() => setVisible(open => !open)}>
      <svg className="recent-post-bubble-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {latest && <span className="recent-post-bubble-dot" aria-hidden="true" />}
    </button>
    {visible && <aside id="latest-update-preview" className="recent-post-popover" aria-live="polite" aria-label="Latest post">
      <button className="recent-post-close" type="button" onClick={() => setVisible(false)} aria-label="Close latest post">×</button>
      {latest ? <>
        {latest.media && latest.kind === "image" && <Image src={latest.media} alt="" width={460} height={280} unoptimized />}
        {latest.media && latest.kind === "video" && <video src={latest.media} muted playsInline autoPlay />}
        <p className="public-kicker">New from the practice</p>
        <h2>{latest.title}</h2>
        <p>{latest.description}</p>
        <Link className="public-text-link" href="/recent-updates">View recent updates ↗</Link>
      </> : <>
        <p className="public-kicker">Recent updates</p>
        <h2>No posts yet</h2>
        <p>New photos, videos and announcements will appear here.</p>
        <Link className="public-text-link" href="/recent-updates">Visit recent updates ↗</Link>
      </>}
    </aside>}
  </div>;
}
