import Link from "next/link";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { GuidanceCallout, SectionHeading, ZodiacGrid } from "@/components/public-sections";

export default function AstrologyPage() {
  return <PublicShell><PublicIntro eyebrow="Vedic astrology" title="Understanding your birth chart">A starting point for the chart, its traditional symbols and the questions you can bring to a reading.</PublicIntro>
    <section className="public-section"><div className="public-container public-reading"><h2>What goes into a reading</h2>
      <p>Birth date, time and place are used to prepare the chart. Your own questions help set the focus for the discussion.</p>
      <Link className="public-text-link" href="/services/birth-chart">Birth chart reading ↗</Link></div></section>
    <section className="public-section public-section-alt"><div className="public-container"><SectionHeading kicker="Zodiac guide" title="The twelve signs" /><ZodiacGrid /></div></section>
    <GuidanceCallout /></PublicShell>;
}

