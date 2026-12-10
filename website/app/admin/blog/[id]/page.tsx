"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { marked } from "marked";
import { Area, Box, Loading, SaveBar, Seg, SingleImage, Text, useAdmin, useLoad, useUnsaved } from "@/components/admin/ui";
import { I } from "@/components/icons";
import { slugify } from "@/lib/format";
import type { Post } from "@/lib/types";

const blank = (): Post => ({
  id: "new", slug: "", title: "", excerpt: "", content: "", cover_url: null, tags: [], author: "Shine Properties",
  status: "published", published_at: new Date().toISOString(), seo_title: null, seo_description: null, created_at: "", updated_at: "",
});

export default function PostEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { s, notify } = useAdmin();
  const { data, loading } = useLoad(async () => {
    const [row, all] = await Promise.all([isNew ? Promise.resolve(blank()) : s.get<Post>("blog_posts", id), s.list<Post>("blog_posts")]);
    return { row, slugs: new Set(all.filter((p) => p.id !== id).map((p) => p.slug)) };
  }, [id]);
  const [p, setP] = useState<Post | null>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [errs, setErrs] = useState<{ title?: string; content?: string }>({});
  const ta = useRef<HTMLTextAreaElement | null>(null);
  useUnsaved(dirty);

  useEffect(() => { if (data?.row) setP(data.row); }, [data]);
  if (data && !data.row) return <div className="adm-body"><div className="box empty-box"><strong>This guide no longer exists</strong><Link className="abtn" href="/admin/blog">Back to guides</Link></div></div>;
  if (loading || !p) return <div className="adm-body"><Loading rows={4} /></div>;
  const set = <K extends keyof Post>(k: K, v: Post[K]) => { setP((x) => ({ ...x!, [k]: v })); setDirty(true); };

  function wrap(before: string, after = "", placeholder = "text") {
    const el = ta.current ?? (document.querySelector("textarea.tall") as HTMLTextAreaElement);
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const sel = value.slice(a, b) || placeholder;
    set("content", value.slice(0, a) + before + sel + after + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length); });
  }

  async function save() {
    const e = { title: p!.title.trim() ? undefined : "Add a title.", content: p!.content.trim().length > 40 ? undefined : "Write at least a few sentences." };
    setErrs(e);
    if (e.title || e.content) { notify("Please fix the highlighted fields.", true); return; }
    setSaving(true);
    let slug = slugify(p!.slug || p!.title); const base = slug; let n = 2;
    while (data!.slugs.has(slug)) slug = `${base}-${n++}`;
    try {
      const saved = await s.save<Post>("blog_posts", { ...p!, slug, excerpt: p!.excerpt || p!.content.replace(/[#*_>\[\]()|-]/g, "").slice(0, 160), published_at: p!.published_at || new Date().toISOString() });
      setDirty(false);
      notify(saved.status === "published" ? (isNew ? "Guide published on the website" : "Saved. The website updates in a few seconds.") : "Saved as a draft. It won't show on the website.");
      if (isNew) router.replace(`/admin/blog/${saved.id}`); else setP(saved);
    } catch (e: any) { notify(e.message, true); }
    setSaving(false);
  }

  return (
    <>
      <div className="adm-body">
        <Link href="/admin/blog" className="help" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><I n="back" /> All guides</Link>
        <Box title="Basics">
          <div className="stack">
            <Text label="Title" required value={p.title} error={errs.title} onChange={(v) => set("title", v)} placeholder="e.g. 5 things to check before booking a new flat in Mira Road" max={90} />
            <Area label="Short summary" hint="shown on the guides page and on Google" max={180} rows={2} value={p.excerpt} onChange={(v) => set("excerpt", v)} />
            <div className="g2">
              <SingleImage label="Cover photo" value={p.cover_url} onChange={(v) => set("cover_url", v || null)} folder="blog" />
              <div className="stack">
                <Text label="Topics" hint="separate with commas" value={p.tags.join(", ")} onChange={(v) => set("tags", v.split(",").map((t) => t.trim()).filter(Boolean))} placeholder="Buying, Guides" />
                <div className="f"><span className="lbl">Show on website</span>
                  <Seg<Post["status"]> label="Status" className="status" value={p.status} onChange={(v) => set("status", v)} options={[["published", "Live"], ["draft", "Draft"]]} />
                </div>
              </div>
            </div>
          </div>
        </Box>

        <section className="box">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <h2 style={{ fontSize: "1.08rem" }}>Article</h2>
            <Seg label="View" value={tab} onChange={setTab} options={[["write", "Write"], ["preview", "Preview"]]} />
          </div>
          {tab === "write" ? (
            <>
              <div className="mdbar" role="toolbar" aria-label="Formatting">
                <button type="button" onClick={() => wrap("\n## ", "\n", "Heading")}>Heading</button>
                <button type="button" onClick={() => wrap("**", "**")}>Bold</button>
                <button type="button" onClick={() => wrap("_", "_")}>Italic</button>
                <button type="button" onClick={() => wrap("\n- ", "", "List item")}>Bullet list</button>
                <button type="button" onClick={() => wrap("\n1. ", "", "Step")}>Numbered list</button>
                <button type="button" onClick={() => wrap("[", "](/new-projects)", "link text")}>Link</button>
                <button type="button" onClick={() => wrap("\n> ", "", "Tip")}>Quote</button>
              </div>
              <div className="f">
                <label htmlFor="md" className="hint">Use the buttons, or just type. A blank line starts a new paragraph.</label>
                <textarea id="md" ref={ta} className="code" value={p.content} aria-invalid={!!errs.content} onChange={(e) => set("content", e.target.value)} placeholder={"Start writing…\n\n## A heading\n\nYour paragraph here."} />
                {errs.content && <p className="err"><I n="alert" />{errs.content}</p>}
              </div>
            </>
          ) : (
            <div className="prose" style={{ maxWidth: 760 }} dangerouslySetInnerHTML={{ __html: marked.parse(p.content.replace(/</g, "&lt;"), { async: false }) as string }} />
          )}
        </section>

        <Box title="Google search (optional)" help="Leave these empty to use the title and summary.">
          <div className="g2">
            <Text label="Google title" max={60} value={p.seo_title} onChange={(v) => set("seo_title", v || null)} />
            <Text label="Web address" value={p.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(p.title)} />
            <Area className="span-all" label="Google description" max={160} rows={2} value={p.seo_description} onChange={(v) => set("seo_description", v || null)} />
          </div>
        </Box>
      </div>
      <SaveBar onSave={save} saving={saving} dirty={dirty} label={p.status === "published" ? "Save and publish" : "Save draft"}>
        {!isNew && p.status === "published" && !dirty && <a className="abtn" href={`/blog/${p.slug}`} target="_blank" rel="noopener"><I n="eye" /> View</a>}
      </SaveBar>
    </>
  );
}
