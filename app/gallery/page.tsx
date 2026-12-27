import { PublicIntro, PublicShell } from "@/components/public-shell";
import { PublicGallery } from "@/components/public-gallery";
import Image from "next/image";
import { achievements } from "@/data/achievements";

export default function GalleryPage() {
  return <PublicShell><PublicIntro eyebrow="Gallery" title="Gallery & achievements">A collection of moments from D.S.N. Murthy’s professional and community activities.</PublicIntro>
    <section className="public-section"><div className="public-container"><h2>Achievements & events</h2>
      <div className="public-card-grid achievement-grid">{achievements.map(item => <figure className="public-gallery-card" key={item.image}>
        <div className="achievement-image"><Image src={item.image} alt={item.title} fill sizes="(max-width: 760px) 90vw, 360px" /></div>
        <figcaption>{item.title}</figcaption>
      </figure>)}</div></div></section>
    <section className="public-section"><div className="public-container"><h2>Celestial illustrations</h2><PublicGallery /></div></section></PublicShell>;
}

