import Link from "next/link";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { CelestialSeal } from "@/components/celestial-seal";
import { consultantProfile, siteName } from "@/data/public-content";
import Image from "next/image";

export default function AboutPage() {
  return <PublicShell><PublicIntro eyebrow="About us" title="The practice behind the guidance">A closer look at how we bring Jyotish and Vastu into everyday conversations.</PublicIntro>
    <section className="public-section"><div className="public-container about-split">
      <div><p className="public-kicker">{siteName}</p><h2>{consultantProfile.name || "A personal, considered approach"}</h2>
        <p>{consultantProfile.introduction}</p>
        <p>Languages · {consultantProfile.languages.join(", ")}</p>
        {consultantProfile.qualifications.map(item => <p key={item}>{item}</p>)}
        {consultantProfile.availability && <p>{consultantProfile.availability}</p>}
        <p>Our sessions offer a traditional framework for reflection on the choices and spaces that matter to you.</p>
        <Link className="public-button" href="/services">Explore services ↗</Link>
      </div><div className="about-art">{consultantProfile.portrait
        ? <div className="about-portrait"><Image src={consultantProfile.portrait} alt={consultantProfile.name ? `Portrait of ${consultantProfile.name}` : "Consultant portrait"} fill sizes="(max-width: 760px) 90vw, 450px" /></div>
        : <CelestialSeal className="about-seal" transparent />}</div>
    </div></section></PublicShell>;
}

