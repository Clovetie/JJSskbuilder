"use client";

/** App-router error boundary — shows a friendly, actionable panel instead
 *  of the bare runtime-error dump (the phrase users see when a page fails). */
export default function StudioError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div style={{ maxWidth: 640, margin: "48px auto", padding: "0 16px", textAlign: "center" }}>
      <div style={{ fontSize: 34 }}>⚠️</div>
      <h1 style={{ fontSize: 20, margin: "8px 0" }}>This page couldn&apos;t load</h1>
      <p style={{ color: "#8b9bb4", fontSize: 13, lineHeight: 1.6 }}>
        {error.message || "An unexpected error occurred while rendering."}
      </p>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <button className="btn small primary" onClick={reset}>
          Try again
        </button>
        <a className="btn small" href="/studio">
          Back to Studio
        </a>
      </div>
    </div>
  );
}
