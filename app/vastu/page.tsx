import Link from "next/link";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { GuidanceCallout } from "@/components/public-sections";
import { CelestialSeal } from "@/components/celestial-seal";

export default function VastuPage() {
  return <PublicShell><PublicIntro eyebrow="Vastu Shastra" title="A closer look at your space">Consider how orientation and layout relate to the way you use your home or workplace.</PublicIntro>
    <section className="public-section"><div className="public-container about-split"><div>
      <h2>Home and workplace layouts</h2><p>A floor plan and compass directions provide a useful starting point. Note how people move through each room, where daylight enters and what the space needs to support.</p>
      <Link className="public-text-link" href="/services/vastu">Explore Vastu guidance ↗</Link>
    </div><div className="about-art"><CelestialSeal className="about-seal" transparent /></div></div></section><GuidanceCallout /></PublicShell>;
}

