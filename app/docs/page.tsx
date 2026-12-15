import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { renderMarkdown } from "@/lib/md";

export const dynamic = "force-static";

const DOCS_DIR = path.join(process.cwd(), "docs", "research");

const ORDER = [
  "README.md",
  "01-skill-building-overview.md",
  "02-klvu-code-format.md",
  "03-block-reference.md",
  "04-competitive-analysis.md",
  "05-starter-recipes.md",
  "SOURCES.md",
];

function loadDocs(): { file: string; body: string }[] {
  try {
    const available = fs.readdirSync(DOCS_DIR);
    return ORDER.filter((f) => available.includes(f)).map((file) => ({
      file,
      body: fs.readFileSync(path.join(DOCS_DIR, file), "utf8"),
    }));
  } catch {
    return [];
  }
}

export default function DocsPage() {
  const docs = loadDocs();

  if (!docs.length) {
    return (
      <div className="docs">
        <h1>Research</h1>
        <p>
          The research set was not found on disk. Clone the repository (docs/research/) or read it on{" "}
          <a href="https://github.com/Clovetie/JJSskbuilder">GitHub</a>.
        </p>
        <p>
          <Link href="/">← Back</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="docs">
      <div className="toc">
        <strong>Research index</strong>
        <div>
          {docs.map((d) => (
            <a key={d.file} href={`#${slugOf(d.file)}`}>
              {titleOf(d.file)}
            </a>
          ))}
        </div>
      </div>
      {docs.map((d) => (
        <section key={d.file} id={slugOf(d.file)}>
          {renderMarkdown(d.body)}
          <hr />
        </section>
      ))}
      <p>
        <Link href="/studio">⚡ Open the Studio →</Link>
      </p>
    </div>
  );
}

function slugOf(file: string): string {
  return file.replace(/\.md$/, "").toLowerCase();
}

function titleOf(file: string): string {
  if (file === "README.md") return "Index";
  if (file === "SOURCES.md") return "Sources";
  const m = /^(\d+)[-.]\s*(.+)\.md$/.exec(file);
  if (m) return `${m[1]} — ${m[2].replace(/-/g, " ")}`;
  return file;
}
