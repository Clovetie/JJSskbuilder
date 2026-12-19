import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { renderMarkdown } from "@/lib/md";

export const dynamic = "force-static";

const DOCS_DIR = path.join(process.cwd(), "docs", "research");

function loadDocs(): { file: string; body: string }[] {
  try {
    const available = fs.readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md"));
    // README first, then numeric docs (01…NN) ascending, then SOURCES last;
    // any stray names sort alphabetically inside the numeric run.
    const rank = (f: string): [number, number, string] => {
      if (f === "README.md") return [0, 0, ""];
      if (f === "SOURCES.md") return [2, 0, ""];
      const m = /^(\d+)-/.exec(f);
      return [1, m ? Number(m[1]) : Number.MAX_SAFE_INTEGER, f];
    };
    return available
      .sort((a, b) => {
        const [ga, na, sa] = rank(a);
        const [gb, nb, sb] = rank(b);
        return ga - gb || na - nb || sa.localeCompare(sb);
      })
      .map((file) => ({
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
      {/* ?check=NN scrolls to that doc on load (used by our deploy verification). */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "(function(){var m=/[?&]check=(\\d+)/.exec(location.search);if(!m)return;var n=m[1].padStart(2,'0');var el=document.querySelector('section[id^=\"'+n+'-\"]');if(el)el.scrollIntoView();})();",
        }}
      />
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
