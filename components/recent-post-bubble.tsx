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

  if (!latest) return null;

  return <div className="recent-post-bubble-wrap">
    <button className="recent-post-bubble-button" type="button" aria-label="Show the latest post" aria-expanded={visible} onClick={() => setVisible(open => !open)}>
      <span aria-hidden="true">✦</span><span className="recent-post-bubble-dot" aria-hidden="true" />
    </button>
    {visible && <aside className="recent-post-popover" aria-live="polite" aria-label="Latest post">
      <button className="recent-post-close" type="button" onClick={() => setVisible(false)} aria-label="Close latest post">×</button>
      {latest.media && latest.kind === "image" && <Image src={latest.media} alt="" width={460} height={280} unoptimized />}
      {latest.media && latest.kind === "video" && <video src={latest.media} muted playsInline autoPlay />}
      <p className="public-kicker">New from the practice</p>
      <h2>{latest.title}</h2>
      <p>{latest.description}</p>
      <Link className="public-text-link" href="/recent-updates">View recent updates ↗</Link>
    </aside>}
  </div>;
}
