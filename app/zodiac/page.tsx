import { PublicIntro, PublicShell } from "@/components/public-shell";
import { ZodiacGrid } from "@/components/public-sections";

export default function ZodiacPage() {
  return <PublicShell><PublicIntro eyebrow="Zodiac guide" title="The twelve signs">Browse the names, symbols and traditional associations of each sign.</PublicIntro>
    <section className="public-section"><div className="public-container"><ZodiacGrid /><p className="public-caption">Date ranges shown are approximate Western sun-sign dates. Vedic chart placements use a different calculation.</p></div></section></PublicShell>;
}

