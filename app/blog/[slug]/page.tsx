import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicIntro, PublicShell } from "@/components/public-shell";
import { articles } from "@/data/editorial";

export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })); }

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  return <PublicShell><PublicIntro eyebrow={article.category} title={article.title}>{article.excerpt}</PublicIntro>
    <section className="public-section"><article className="public-container public-reading">
      {article.sections.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}
      <Link className="public-text-link" href="/blog">← Back to journal</Link>
    </article></section></PublicShell>;
}

