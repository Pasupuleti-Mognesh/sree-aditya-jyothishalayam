import Link from "next/link";
import { articles } from "@/data/editorial";
import { SiteHeader } from "@/components/site-header";

export function EditorialPage({ eyebrow, title, introduction, category }: {
  eyebrow: string;
  title: string;
  introduction: string;
  category?: string;
}) {
  const selected = category ? articles.filter((article) => article.category === category) : articles;
  return (
    <main className="inner-page">
      <SiteHeader />
      <div className="page-content">
        <div className="page-intro">
          <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{introduction}</p>
        </div>
        <section aria-label="Related articles" className="editorial-grid">
          {selected.map((article) => (
            <article className="glass editorial-card" key={article.slug}>
              <p className="card-eyebrow">{article.category}</p>
              <h2>{article.title}</h2><p>{article.excerpt}</p>
              <Link className="text-link" href={`/blog/${article.slug}`}>Read article <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </section>
        <p className="page-footnote"><Link className="text-link" href="/services">Explore consultations <span aria-hidden="true">↗</span></Link></p>
      </div>
    </main>
  );
}
