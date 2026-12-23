import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "JJS Skill Studio — build, preview & test Jujutsu Shenanigans skills",
  description:
    "Agent-first browser studio for Jujutsu Shenanigans Skill Builder: edit timelines, preview hitboxes, lint and simulate movesets, and export KLUv/... import codes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark">⚡</span> JJS Skill Studio
          </Link>
          <nav>
            <Link href="/studio">Studio</Link>
            <Link href="/characters">Characters</Link>
            <Link href="/docs">Research</Link>
            <a href="/api/blocks" target="_blank" rel="noreferrer">
              API
            </a>
            <a href="https://github.com/Clovetie/JJSskbuilder" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <span>
            Fan-made research & tooling for Jujutsu Shenanigans. Not affiliated with Roblox or the JJS developers.
          </span>
        </footer>
      </body>
    </html>
  );
}
