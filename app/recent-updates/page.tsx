import Image from "next/image";
import Link from "next/link";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { publishedUpdates } from "@/data/published-updates";

export default function RecentUpdatesPage() {
  return <PublicShell><PublicIntro eyebrow="News & events" title="Recent Updates">Photos, videos and announcements from SREE ADITYA JYOTHISHALAYAM.</PublicIntro>
    <section className="public-section"><div className="public-container">
      {publishedUpdates.length ? <div className="public-card-grid">{publishedUpdates.map(post => <article className="public-card update-post" key={post.id}>
        {post.media && post.kind === "video" && <video src={post.media} controls playsInline preload="metadata" />}
        {post.media && post.kind === "image" && <Image src={post.media} alt={post.title} width={800} height={500} unoptimized />}
        <p className="public-kicker">{post.date}</p><h2>{post.title}</h2><p>{post.description}</p>
      </article>)}</div> : <div className="public-card"><h2>Updates coming soon</h2><p>New photos and videos will appear here.</p><Link className="public-text-link" href="/gallery">View achievements ↗</Link></div>}
    </div></section></PublicShell>;
}
