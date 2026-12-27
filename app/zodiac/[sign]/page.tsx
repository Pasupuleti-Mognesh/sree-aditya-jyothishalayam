import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { ZodiacGrid } from "@/components/public-sections";
import { zodiac } from "@/data/public-content";

export function generateStaticParams() { return zodiac.map(sign => ({ sign: sign.name.toLowerCase() })); }

export default async function SignPage({ params }: { params: Promise<{ sign: string }> }) {
  const { sign: slug } = await params;
  const sign = zodiac.find(item => item.name.toLowerCase() === slug);
  if (!sign) notFound();
  return <PublicShell><PublicIntro eyebrow={`${sign.symbol} · ${sign.vedic}`} title={sign.name}>{sign.dates} · Approximate Western sun-sign dates</PublicIntro>
    <section className="public-section"><div className="public-container public-reading"><h2>Interpretive themes</h2>
      <p>{sign.theme} are traditionally linked with {sign.name}. A sun sign offers one point of reference within a broader chart.</p>
      <Link className="public-text-link" href="/zodiac">← All signs</Link></div></section>
    <section className="public-section public-section-alt"><div className="public-container"><ZodiacGrid /></div></section></PublicShell>;
}

