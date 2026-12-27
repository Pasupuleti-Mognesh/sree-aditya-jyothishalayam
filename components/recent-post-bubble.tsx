"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isPublishedUpdate, publishedUpdates, type PublishedUpdate } from "@/data/published-updates";

const publishedUpdatesUrl = "https://raw.githubusercontent.com/Pasupuleti-Mognesh/sree-aditya-jyothishalayam/main/data/published-updates.json";

export function RecentPostBubble() {
  const [latest, setLatest] = useState<PublishedUpdate | null>(publishedUpdates[0] ?? null);
  const latestRef = useRef<PublishedUpdate | null>(latest);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;

    async function refreshLatestPost() {
      try {
        const url = new URL(publishedUpdatesUrl);
        url.searchParams.set("_", Date.now().toString());
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("Could not read recent updates.");
        const entries: unknown = await response.json();
        if (!Array.isArray(entries) || !entries.every(isPublishedUpdate)) throw new Error("Recent updates are invalid.");
        if (!active) return;

        const next = entries[0] ?? null;
        if (next?.id !== latestRef.current?.id) setVisible(Boolean(next));
        latestRef.current = next;
        setLatest(next);
      } catch {
        // Keep the bundled copy visible if the public manifest cannot be reached.
      }
    }

    void refreshLatestPost();
    const interval = window.setInterval(() => void refreshLatestPost(), 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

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
