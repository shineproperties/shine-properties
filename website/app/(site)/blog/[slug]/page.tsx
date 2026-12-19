import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { getPost, getPosts, getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta, postSchema } from "@/lib/seo";
import { formatDate, readingMinutes, waLink } from "@/lib/format";
import { imgUrl } from "@/lib/img";
import { Pic } from "@/components/site/Pic";
import { Cta, JsonLd, Trail } from "@/components/site/Blocks";
import { IconWA } from "@/components/icons";

export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    return (await getPosts()).map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: "Article not found", robots: { index: false } };
  return pageMeta({
    title: p.seo_title || p.title,
    description: p.seo_description || p.excerpt,
    path: `/blog/${p.slug}`,
    image: p.cover_url ? imgUrl(p.cover_url, 1200) : undefined,
    type: "article",
  });
}

/** Markdown → HTML. Raw HTML typed into posts is escaped, so only admins' Markdown is rendered. */
function render(md: string): string {
  const renderer = new marked.Renderer();
  renderer.html = ({ text }) => text.replace(/</g, "&lt;");
  renderer.link = ({ href, text }) => {
    const ext = /^https?:\/\//.test(href);
    const safe = /^(https?:|mailto:|tel:|\/|#)/.test(href) ? href : "#";
    return `<a href="${safe}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
  };
  return marked.parse(md, { renderer, gfm: true, async: false }) as string;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [p, all, s] = await Promise.all([getPost(slug), getPosts(), getSettings()]);
  if (!p) notFound();
  const related = all.filter((x) => x.id !== p.id).sort((a, b) => b.tags.filter((t) => p.tags.includes(t)).length - a.tags.filter((t) => p.tags.includes(t)).length).slice(0, 3);

  return (
    <>
      <article>
        <div className="wrap">
          <header className="article-head">
            <Trail items={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: p.title }]} />
            <h1>{p.title}</h1>
            <p className="lede">{p.excerpt}</p>
            <div className="post-meta">
              {p.tags.map((t) => <span key={t} className="topic">{t}</span>)}
              <span>By {p.author}</span><time dateTime={p.published_at || undefined}>{formatDate(p.published_at)}</time><span>{readingMinutes(p.content)} min read</span>
            </div>
          </header>
          {p.cover_url && (
            <div className="article-cover">
              <Pic src={p.cover_url} alt={p.title} priority widths={[640, 960, 1280, 1600, 1920, 2560]} sizes="(max-width: 1760px) 100vw, 1650px" />
            </div>
          )}
          <div className="article-layout">
            <div className="prose" dangerouslySetInnerHTML={{ __html: render(p.content) }} />
            <aside className="article-aside">
              <h2>Have a question about this?</h2>
              <p>Our team in Sheetal Nagar will answer on WhatsApp, usually within the hour.</p>
              <a className="btn btn-wa btn-block" href={waLink(s.contact.whatsapp, `Hi Shine Properties, I read "${p.title}" and have a question.`)} target="_blank" rel="noopener noreferrer"><IconWA /> Ask on WhatsApp</a>
              <Link className="btn btn-outline btn-block" href="/new-projects">Browse new projects</Link>
            </aside>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section section-alt">
          <div className="wrap">
            <div className="sec-head"><div><h2>More from the blog</h2></div><Link className="text-link" href="/blog">All blog posts</Link></div>
            <div className="posts">
              {related.map((r) => (
                <article className="post" key={r.id}>
                  <div className="post-media">{r.cover_url && <Pic src={r.cover_url} alt="" widths={[400, 640, 800, 1080, 1280]} sizes="(max-width: 600px) 100vw, 33vw" />}</div>
                  <div className="post-body">
                    <div className="post-meta"><time dateTime={r.published_at || undefined}>{formatDate(r.published_at)}</time></div>
                    <h3><Link href={`/blog/${r.slug}`}>{r.title}</Link></h3>
                    <p>{r.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <Cta s={s} />
      <JsonLd data={postSchema(p)} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }])} />
    </>
  );
}
