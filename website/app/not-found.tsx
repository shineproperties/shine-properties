import Link from "next/link";
import { getCatalog, getSettings } from "@/lib/data";
import { Footer, Header } from "@/components/site/Chrome";

export default async function NotFound() {
  const [s, c] = await Promise.all([getSettings(), getCatalog()]);
  return (
    <>
      <Header s={s} counts={{ new: c.count("new"), resale: c.count("resale"), rent: c.count("rent"), all: c.count() }} />
      <main id="main" className="section">
        <div className="wrap">
          <div className="empty">
            <h1 style={{ fontSize: "2rem" }}>This page isn't here</h1>
            <p>The home may have been sold or rented, or the link is incomplete. Here's what's available now.</p>
            <div className="btns">
              <Link className="btn" href="/new-projects">See new projects</Link>
              <Link className="btn btn-outline" href="/">Go to home</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer s={s} />
    </>
  );
}
