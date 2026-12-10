import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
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
    </section>
  );
}
