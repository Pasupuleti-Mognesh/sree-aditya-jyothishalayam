import { PublicIntro, PublicShell } from "@/components/public-shell";
import { GuidanceCallout, ServiceCards } from "@/components/public-sections";

export default function ServicesPage() {
  return <PublicShell><PublicIntro eyebrow="Our services" title="Areas of consultation">Choose a subject to see what the conversation covers and how to prepare.</PublicIntro>
    <section className="public-section"><div className="public-container"><ServiceCards /></div></section><GuidanceCallout /></PublicShell>;
}

