import Link from "next/link";
import { getPosts, getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { formatDate, readingMinutes } from "@/lib/format";
import { Pic, Placeholder } from "@/components/site/Pic";
import { Cta, JsonLd, PageHead } from "@/components/site/Blocks";
import { Pager } from "@/components/site/Pager";

export const revalidate = 3600;
const PER = 9;

type Props = { searchParams: Promise<{ page?: string; tag?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const { page, tag } = await searchParams;
  const n = Number(page) || 1;
  return pageMeta({
    title: `Shine Properties blog: buying, renting and home loans in Mira Road${n > 1 ? ` (page ${n})` : ""}`,
    description: "Practical guides on buying, renting and investing in Mira Road East: new projects, carpet area, home loans, stamp duty, leave and licence and more, from Shine Properties.",
    path: n > 1 ? `/blog?page=${n}` : "/blog",
    noindex: !!tag,
  });
}

export default async function BlogIndex({ searchParams }: Props) {
  const { page, tag } = await searchParams;
  const [all, s] = await Promise.all([getPosts(), getSettings()]);
  const tags = [...new Set(all.flatMap((p) => p.tags))];
  const list = tag ? all.filter((p) => p.tags.includes(tag)) : all;
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(Math.max(1, Number(page) || 1), pages);
  const items = list.slice((cur - 1) * PER, cur * PER);
  const lead = cur === 1 && !tag ? items[0] : undefined;
  const rest = lead ? items.slice(1) : items;

  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "Blog" }]} title="Blog: buying and renting in Mira Road" lede="Plain-language advice from our office: what to check, what it costs and how to avoid surprises.">
        {tags.length > 0 && (
          <nav className="tabs" aria-label="Topics">
            <Link href="/blog" aria-current={!tag ? "page" : undefined} scroll={false}>All posts<span className="count num">{all.length}</span></Link>
            {tags.map((t) => <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} aria-current={tag === t ? "page" : undefined} scroll={false}>{t}</Link>)}
          </nav>
        )}
      </PageHead>

      <section className="results">
        <div className="wrap">
          {!list.length && <div className="empty"><h2>No blog posts yet</h2><p>New posts are being written. Check back soon.</p></div>}
          {lead && (
            <article className="post post-lead">
              <div className="post-media">
                {lead.cover_url ? <Pic src={lead.cover_url} alt="" priority widths={[640, 960, 1280, 1600, 2000]} sizes="(max-width: 800px) 100vw, 56vw" /> : <Placeholder label="" />}
              </div>
              <div className="post-body">
                <div className="post-meta">{lead.tags[0] && <span className="topic">{lead.tags[0]}</span>}<time dateTime={lead.published_at || undefined}>{formatDate(lead.published_at)}</time><span>{readingMinutes(lead.content)} min read</span></div>
                <h2><Link href={`/blog/${lead.slug}`}>{lead.title}</Link></h2>
                <p>{lead.excerpt}</p>
              </div>
            </article>
          )}
          <div className="posts">
            {rest.map((p) => (
              <article className="post" key={p.id}>
                <div className="post-media">{p.cover_url ? <Pic src={p.cover_url} alt="" widths={[400, 640, 800, 1080, 1280]} sizes="(max-width: 600px) 100vw, 33vw" /> : <Placeholder label="" />}</div>
                <div className="post-body">
                  <div className="post-meta">{p.tags[0] && <span className="topic">{p.tags[0]}</span>}<time dateTime={p.published_at || undefined}>{formatDate(p.published_at)}</time></div>
                  <h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3>
                  <p>{p.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
          <Pager page={cur} pages={pages} base="/blog" params={tag ? { tag } : {}} />
        </div>
      </section>
      <Cta s={s} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
    </>
  );
}
