"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { store, resetDemo } from "./store";
import { AdminCtx, notify, useConfirmHost } from "./ui";
import { BrandMark, I } from "@/components/icons";

const NAV: { grp?: string; href: string; label: string; icon: string }[] = [
  { href: "/admin", label: "Dashboard", icon: "dash" },
  { grp: "Listings", href: "/admin/properties", label: "Properties", icon: "home" },
  { href: "/admin/blog", label: "Guides (blog)", icon: "doc" },
  { grp: "Website", href: "/admin/marquee", label: "Top banner", icon: "mega" },
  { href: "/admin/popup", label: "Welcome popup", icon: "window" },
  { href: "/admin/partners", label: "Builder partners", icon: "building" },
  { href: "/admin/reviews", label: "Reviews", icon: "star" },
  { grp: "Leads", href: "/admin/enquiries", label: "Enquiries", icon: "mail" },
  { grp: "Business", href: "/admin/settings", label: "Contact & settings", icon: "gear" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const s = store();
  const path = usePathname();
  const router = useRouter();
  const { confirm, node: confirmNode } = useConfirmHost();
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [menu, setMenu] = useState(false);
  const [newLeads, setNewLeads] = useState(0);
  const dirty = useRef(false);
  const setDirty = useCallback((d: boolean) => { dirty.current = d; }, []);

  useEffect(() => { s.session().then((u) => setEmail(u?.email ?? null)).catch(() => setEmail(null)); }, [s]);
  useEffect(() => setMenu(false), [path]);
  const refreshLeads = useCallback(() => {
    s.list("enquiries").then((l) => setNewLeads(l.filter((e: any) => e.status === "new").length)).catch(() => {});
  }, [s]);
  useEffect(() => { if (email) refreshLeads(); }, [email, refreshLeads]);

  /** Ask before leaving a page that has unsaved changes. */
  const guard = async (e: React.MouseEvent, href: string) => {
    if (!dirty.current || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (await confirm({ title: "Leave without saving?", body: "Your changes on this page will be lost.", ok: "Leave page", danger: true })) {
      dirty.current = false;
      router.push(href);
    }
  };

  if (email === undefined) return <div className="login"><span className="spin" style={{ color: "#fff", width: 28, height: 28 }} aria-label="Loading" /></div>;
  if (!email) return <Login onIn={(e) => setEmail(e)} />;

  const current = [...NAV].reverse().find((n) => (n.href === "/admin" ? path === "/admin" : path.startsWith(n.href)));
  return (
    <AdminCtx.Provider value={{ s, email, notify, confirm, newLeads, refreshLeads, setDirty }}>
      <div className="adm">
        <aside className={`adm-side${menu ? " open" : ""}`} aria-label="Admin menu">
          <div className="adm-brand"><BrandMark /><div><strong>Shine Properties</strong><small>Admin panel</small></div></div>
          <nav className="adm-nav">
            {NAV.map((n) => (
              <div key={n.href} style={{ display: "contents" }}>
                {n.grp && <div className="grp">{n.grp}</div>}
                <Link href={n.href} aria-current={current?.href === n.href ? "page" : undefined} onClick={(e) => guard(e, n.href)}>
                  <I n={n.icon} /> {n.label}
                  {n.icon === "mail" && newLeads > 0 && <span className="count" aria-label={`${newLeads} new`}>{newLeads}</span>}
                </Link>
              </div>
            ))}
          </nav>
          <div className="adm-side-foot">
            <span className="who">{email}</span>
            <a href="/" target="_blank" rel="noopener">Open website</a>
            <button onClick={async () => { if (await confirm({ title: "Sign out?", ok: "Sign out" })) { await s.signOut(); setEmail(null); } }}>Sign out</button>
          </div>
        </aside>
        {menu && <div className="adm-scrim" onClick={() => setMenu(false)} aria-hidden="true" />}
        <div className="adm-main">
          <header className="adm-top">
            <button className="adm-burger" onClick={() => setMenu((m) => !m)} aria-label="Open menu" aria-expanded={menu}><I n="menu" /></button>
            <h1>{current?.label || "Admin"}</h1>
            <a className="abtn sm" href="/" target="_blank" rel="noopener"><I n="eye" /> View site</a>
          </header>
          {s.demo && (
            <div style={{ padding: "16px clamp(14px,3vw,32px) 0", maxWidth: 1280 }}>
              <div className="adm-demo">
                <span><b>Demo mode.</b> Changes save on this computer and show on the site right away. Connect Supabase to go live (see README).</span>
                <button onClick={async () => {
                  if (await confirm({ title: "Reset all demo data?", body: "Every demo change you made will be replaced with the original sample data.", ok: "Reset demo data", danger: true })) {
                    await resetDemo(); notify("Demo data reset"); location.reload();
                  }
                }}>Reset demo data</button>
              </div>
            </div>
          )}
          {children}
        </div>
      </div>
      {confirmNode}
    </AdminCtx.Provider>
  );
}

function Login({ onIn }: { onIn: (email: string) => void }) {
  const s = store();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="login">
      <form onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const f = new FormData(e.currentTarget);
        const email = String(f.get("email") || "").trim();
        const msg = await s.signIn(email, String(f.get("password") || ""));
        setBusy(false);
        if (msg) setErr(msg); else onIn(s.demo ? "demo@shineproperties.in" : email);
      }}>
        <BrandMark />
        <h1>Sign in to manage your website</h1>
        {s.demo ? (
          <p className="help">Demo mode: no password needed on this computer. Changes you make show on the website straight away.</p>
        ) : (
          <>
            <div className="f"><label htmlFor="lg-e"><span className="lbl">Email</span></label><input id="lg-e" name="email" type="email" autoComplete="username" required /></div>
            <div className="f"><label htmlFor="lg-p"><span className="lbl">Password</span></label><input id="lg-p" name="password" type="password" autoComplete="current-password" required /></div>
          </>
        )}
        {err && <div className="err-box" role="alert"><I n="alert" />{err}</div>}
        <button className="abtn primary" style={{ minHeight: 48 }} disabled={busy}>{busy ? <><span className="spin" /> Signing in</> : s.demo ? "Enter the admin panel" : "Sign in"}</button>
        {!s.demo && <p className="help" style={{ fontSize: ".85rem" }}>Forgot your password? Reset it in Supabase under Authentication, then Users.</p>}
      </form>
    </div>
  );
}
