import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ maxWidth: 640, margin: "48px auto", padding: "0 16px", textAlign: "center" }}>
      <div style={{ fontSize: 34 }}>🧭</div>
      <h1 style={{ fontSize: 20, margin: "8px 0" }}>Page not found</h1>
      <p style={{ color: "#8b9bb4", fontSize: 13 }}>
        That route doesn&apos;t exist — try the Studio or the research docs.
      </p>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <Link className="btn small primary" href="/studio">
          Open Studio
        </Link>
        <Link className="btn small" href="/docs">
          Research docs
        </Link>
      </div>
    </div>
  );
}
