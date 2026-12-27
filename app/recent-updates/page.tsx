import { PublicIntro, PublicShell } from "@/components/public-shell";
import { RecentUpdatesFeed } from "@/components/recent-updates-feed";

export default function RecentUpdatesPage() {
  return <PublicShell><PublicIntro eyebrow="News & events" title="Recent Updates">Photos, videos and announcements from SREE ADITYA JYOTHISHALAYAM.</PublicIntro>
    <section className="public-section"><div className="public-container"><RecentUpdatesFeed /></div></section></PublicShell>;
}
