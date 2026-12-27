"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchPublicUpdates } from "@/lib/public-updates-client";
import type { PublishedUpdate } from "@/data/published-updates";

export function RecentUpdatesFeed() {
  const [posts, setPosts] = useState<PublishedUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let currentController: AbortController | null = null;

    async function refresh() {
      currentController?.abort();
      const controller = new AbortController();
      currentController = controller;
      try {
        const nextPosts = await fetchPublicUpdates(controller.signal);
        if (!active) return;
        setPosts(nextPosts);
        setFailed(false);
      } catch {
        if (!active || controller.signal.aborted) return;
        setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void refresh();
    const interval = window.setInterval(() => void refresh(), 30_000);
    return () => {
      active = false;
      currentController?.abort();
      window.clearInterval(interval);
    };
  }, []);

  if (loading) {
    return <div className="public-card"><h2>Loading recent updates</h2><p>Checking the latest posts from the practice…</p></div>;
  }

  if (failed) {
    return <div className="public-card"><h2>Updates could not be loaded</h2><p>Please refresh this page to try again.</p></div>;
  }

  return posts.length ? <div className="public-card-grid">{posts.map(post => <article className="public-card update-post" key={post.id}>
    {post.media && post.kind === "video" && <video src={post.media} controls playsInline preload="metadata" />}
    {post.media && post.kind === "image" && <Image src={post.media} alt={post.title} width={800} height={500} unoptimized />}
    <p className="public-kicker">{post.date}</p><h2>{post.title}</h2><p>{post.description}</p>
  </article>)}</div> : <div className="public-card"><h2>Updates coming soon</h2><p>New photos and videos will appear here.</p><Link className="public-text-link" href="/gallery">View achievements ↗</Link></div>;
}
