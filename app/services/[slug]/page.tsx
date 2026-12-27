import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { GuidanceCallout } from "@/components/public-sections";
import { services } from "@/data/public-content";

export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return <PublicShell><PublicIntro eyebrow={service.category} title={service.name}>{service.description}</PublicIntro>
    <section className="public-section"><div className="public-container public-reading">
      <h2>Preparing for the discussion</h2><p>{service.details}</p>
      <Link className="public-text-link" href="/services">← All services</Link>
    </div></section><GuidanceCallout /></PublicShell>;
}

