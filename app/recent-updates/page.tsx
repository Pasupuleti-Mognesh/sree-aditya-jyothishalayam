import Link from "next/link";
import Image from "next/image";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { UpdateEditor } from "@/components/update-editor";
import { listRecentUpdates } from "@/lib/recent-updates";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function RecentUpdatesPage() {
  const posts = await listRecentUpdates();
  return <PublicShell><PublicIntro eyebrow="News & events" title="Recent Updates">Photos, videos and announcements from SREE ADITYA JYOTHISHALAYAM.</PublicIntro>
    <section className="public-section"><div className="public-container">
      {posts.length ? <div className="public-card-grid">{posts.map(post => <article className="public-card update-post" key={post.id}>
        {post.kind === "video" ? <video src={post.mediaUrl} controls playsInline preload="metadata" /> : <Image src={post.mediaUrl} alt={post.title} width={800} height={500} unoptimized />}
        <p className="public-kicker">{new Date(post.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" })}</p>
        <h2>{post.title}</h2><p>{post.description}</p>
      </article>)}</div> : <div className="public-card"><h2>Updates coming soon</h2><p>New photos and videos will appear here when published.</p><Link className="public-text-link" href="/gallery">View achievements ↗</Link></div>}
      {process.env.NODE_ENV === "development" && <div className="local-editor"><UpdateEditor /></div>}
    </div></section></PublicShell>;
}
