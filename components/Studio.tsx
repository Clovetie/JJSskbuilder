"use client";

// The studio: skills list + timeline editor on the left/middle,
// preview / test / code on the right. Validation & simulation run
// client-side (pure TS); KLUv encode/decode goes through the API.

import { useCallback, useEffect, useMemo, useState } from "react";
import PreviewCanvas from "./PreviewCanvas";
import { BLOCKS, BLOCK_MAP, blockSummary, colorCss, type FieldDef } from "@/lib/blocks";
import { PRESETS, clonePreset } from "@/lib/presets";
import { validateSkills } from "@/lib/validate";
import { simulateSkill } from "@/lib/simulate";
import { parseTagString } from "@/lib/tagstring";
import { BASES } from "@/lib/gamedata";
import type { Block, ParsedSkill, SimResult, SlotType, ValidationReport } from "@/lib/types";

const STORAGE_KEY = "jjs-studio-v1";
const SLOTS: SlotType[] = ["SKILL", "SPECIAL", "AWAKENING", "MELEE", "CHASE"];
type Tab = "preview" | "test" | "code";

const emptySim: SimResult = { events: [], durationSec: 0, totalDamage: 0, hits: 0, dps: 0, tags: {}, notes: [] };

interface CharMeta {
  name: string;
  base: string;
  author: string;
  description: string;
  mechanic: string;
}
const EMPTY_META: CharMeta = { name: "", base: "", author: "", description: "", mechanic: "" };

function defaultBlock(name: string): Block {
  const def = BLOCK_MAP[name];
  const node: Block = { K_NAME: name };
  if (def) for (const f of def.fields) if (f.def !== undefined) node[f.key] = f.def;
  return node;
}

function nextFreeKey(skills: ParsedSkill[]): number {
  const used = new Set(skills.filter((s) => s.slot === "SKILL").map((s) => s.key));
  for (let k = 1; k <= 8; k++) if (!used.has(k)) return k;
  return 1;
}

export default function Studio() {
  const [skills, setSkills] = useState<ParsedSkill[]>(() => clonePreset("black-flash")?.skills ?? []);
  const [activeSkill, setActiveSkill] = useState(0);
  const [activeBlock, setActiveBlock] = useState<number | null>(0);
  const [tab, setTab] = useState<Tab>("preview");
  const [hydrated, setHydrated] = useState(false);

  // code tab state
  const [codeText, setCodeText] = useState("");
  const [codeStatus, setCodeStatus] = useState<{ kind: "" | "good" | "bad"; msg: string }>({ kind: "", msg: "" });
  const [busy, setBusy] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [rawEdit, setRawEdit] = useState<string | null>(null);

  // character state
  const [charMeta, setCharMeta] = useState<CharMeta>(EMPTY_META);
  const [tagStr, setTagStr] = useState("");
  const [charList, setCharList] = useState<
    { slug: string; name: string; base: string; author?: string; skills: number }[] | null
  >(null);

  // hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          skills?: ParsedSkill[];
          activeSkill?: number;
          charMeta?: Partial<CharMeta>;
          tagStr?: string;
        };
        if (Array.isArray(saved.skills) && saved.skills.length) {
          setSkills(saved.skills);
          setActiveSkill(Math.min(saved.activeSkill ?? 0, saved.skills.length - 1));
        }
        if (saved.charMeta) setCharMeta({ ...EMPTY_META, ...saved.charMeta });
        if (typeof saved.tagStr === "string") setTagStr(saved.tagStr);
      }
    } catch {
      /* ignore corrupt state */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ skills, activeSkill, charMeta, tagStr }));
    } catch {
      /* quota */
    }
  }, [skills, activeSkill, charMeta, tagStr, hydrated]);

  const idx = Math.min(activeSkill, Math.max(0, skills.length - 1));
  const skill: ParsedSkill | undefined = skills[idx];

  const tags = useMemo(() => parseTagString(tagStr), [tagStr]);
  const report: ValidationReport = useMemo(() => validateSkills(skills), [skills]);
  const sim: SimResult = useMemo(() => (skill ? simulateSkill(skill, { tags }) : emptySim), [skill, tags]);
  const errors = report.issues.filter((i) => i.severity === "error");
  const warnings = report.issues.filter((i) => i.severity === "warning");

  const mutate = useCallback((fn: (prev: ParsedSkill[]) => ParsedSkill[]) => {
    setSkills((prev) => fn(prev.map((s) => ({ ...s, line: [...s.line] }))));
  }, []);

  /* ---------- skill ops ---------- */
  const addSkill = (slot: SlotType) => {
    const fresh: ParsedSkill = {
      name: slot === "SKILL" ? `New Skill ${skills.filter((s) => s.slot === "SKILL").length + 1}` : `New ${slot}`,
      slot,
      key: slot === "SKILL" ? nextFreeKey(skills) : undefined,
      cooldown: slot === "SKILL" ? 5 : undefined,
      line: [defaultBlock("WAIT"), defaultBlock("HITBOX")],
      req: [],
      prop: [],
    };
    setSkills((prev) => [...prev, fresh]);
    setActiveSkill(skills.length);
    setActiveBlock(0);
    setRawEdit(null);
  };

  const removeSkill = (i: number) => {
    if (skills.length <= 1) return;
    setSkills((prev) => prev.filter((_, j) => j !== i));
    setActiveSkill(Math.max(0, i - 1));
    setActiveBlock(0);
  };

  const duplicateSkill = (i: number) => {
    const copy = JSON.parse(JSON.stringify(skills[i])) as ParsedSkill;
    copy.name = `${copy.name} (copy)`;
    if (copy.slot === "SKILL") copy.key = nextFreeKey([...skills, copy]);
    setSkills((prev) => [...prev, copy]);
    setActiveSkill(skills.length);
    setActiveBlock(0);
  };

  const setMeta = (patch: Partial<ParsedSkill>) => {
    mutate((prev) => prev.map((s, j) => (j === idx ? { ...s, ...patch } : s)));
  };

  /* ---------- block ops ---------- */
  const addBlock = (name: string) => {
    const at = skill ? skill.line.length : 0;
    mutate((prev) =>
      prev.map((s, j) => (j === idx ? { ...s, line: [...s.line, defaultBlock(name)] } : s))
    );
    setActiveBlock(at);
    setRawEdit(null);
  };

  const removeBlock = (bi: number) => {
    mutate((prev) =>
      prev.map((s, j) => (j === idx ? { ...s, line: s.line.filter((_, k) => k !== bi) } : s))
    );
    setActiveBlock(null);
    setRawEdit(null);
  };

  const moveBlock = (bi: number, dir: -1 | 1) => {
    const to = bi + dir;
    if (to < 0 || !skill || to >= skill.line.length) return;
    mutate((prev) =>
      prev.map((s, j) => {
        if (j !== idx) return s;
        const line = [...s.line];
        [line[bi], line[to]] = [line[to], line[bi]];
        return { ...s, line };
      })
    );
    setActiveBlock(to);
    setRawEdit(null);
  };

  const setField = (bi: number, key: string, value: unknown) => {
    mutate((prev) =>
      prev.map((s, j) => {
        if (j !== idx) return s;
        const line = [...s.line];
        line[bi] = { ...line[bi], [key]: value };
        return { ...s, line };
      })
    );
  };

  /* ---------- presets ---------- */
  const loadPreset = (id: string) => {
    const p = clonePreset(id);
    if (!p) return;
    setSkills(p.skills);
    setActiveSkill(0);
    setActiveBlock(0);
    setCodeStatus({ kind: "good", msg: `Loaded preset “${p.name}”` });
  };

  /* ---------- API actions ---------- */
  const exportCode = async () => {
    setBusy(true);
    setCodeStatus({ kind: "", msg: "Encoding…" });
    try {
      const res = await fetch("/api/skills/encode", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skills }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error?.message ?? "Encode failed");
      setCodeText(data.code);
      const errs = data.report?.issues?.filter((i: { severity: string }) => i.severity === "error").length ?? 0;
      setCodeStatus({
        kind: errs ? "bad" : "good",
        msg: errs
          ? `Encoded — but validation reports ${errs} error(s); import may fail. See Test tab.`
          : `Encoded ${skills.length} skill(s) → paste-ready KLUv/... code.`,
      });
    } catch (e) {
      setCodeStatus({ kind: "bad", msg: e instanceof Error ? e.message : "Encode failed" });
    } finally {
      setBusy(false);
    }
  };

  const importCode = async () => {
    setBusy(true);
    setCodeStatus({ kind: "", msg: "Decoding…" });
    try {
      const res = await fetch("/api/skills/decode", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: codeText }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error?.message ?? "Decode failed");
      setSkills(data.skills);
      setActiveSkill(0);
      setActiveBlock(0);
      const errs = data.report?.issues?.filter((i: { severity: string }) => i.severity === "error").length ?? 0;
      setCodeStatus({
        kind: errs ? "bad" : "good",
        msg: `Decoded ${data.skills.length} skill(s)${errs ? ` — ${errs} validation error(s)` : " — valid"} .`,
      });
    } catch (e) {
      setCodeStatus({ kind: "bad", msg: e instanceof Error ? e.message : "Decode failed" });
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string, okMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCodeStatus({ kind: "good", msg: okMsg });
    } catch {
      setCodeStatus({ kind: "bad", msg: "Clipboard unavailable — select and copy manually" });
    }
  };

  const characterJson = () => JSON.stringify({ ...charMeta, skills }, null, 2);

  const loadCharList = async () => {
    if (charList) return;
    try {
      const res = await fetch("/api/characters");
      const data = (await res.json()) as { characters?: typeof charList };
      setCharList(data.characters ?? []);
    } catch {
      setCharList([]);
    }
  };

  const openCharacter = async (slug: string) => {
    setBusy(true);
    setCodeStatus({ kind: "", msg: "Opening character…" });
    try {
      const res = await fetch(`/api/characters/${slug}`);
      const data = (await res.json()) as {
        character?: { name?: string; base?: string; author?: string; description?: string; mechanic?: string; skills?: ParsedSkill[] };
        report?: { issues?: { severity: string }[] };
        error?: { message?: string };
      };
      if (!data.character?.skills) throw new Error(data.error?.message ?? "Character not found");
      setSkills(data.character.skills);
      setCharMeta({
        name: data.character.name ?? "",
        base: data.character.base ?? "",
        author: data.character.author ?? "",
        description: data.character.description ?? "",
        mechanic: data.character.mechanic ?? "",
      });
      setActiveSkill(0);
      setActiveBlock(0);
      const errs = data.report?.issues?.filter((i) => i.severity === "error").length ?? 0;
      setCodeStatus({
        kind: errs ? "bad" : "good",
        msg: `Opened “${data.character.name}” — ${data.character.skills.length} slots, ${errs} validation error(s).`,
      });
    } catch (e) {
      setCodeStatus({ kind: "bad", msg: e instanceof Error ? e.message : "Failed to open character" });
    } finally {
      setBusy(false);
    }
  };

  const downloadJson = () => {
    const blob = new Blob([characterJson()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "moveset.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const jumpToIssue = (skillName: string | undefined, node: number | undefined) => {
    const si = skills.findIndex((s) => (s.name || `[${s.slot}]`) === skillName);
    if (si >= 0) {
      setActiveSkill(si);
      if (node !== undefined) setActiveBlock(node);
      setTab("test");
    }
  };

  if (!skill) return null;
  const blockDef = activeBlock !== null && skill.line[activeBlock] ? BLOCK_MAP[skill.line[activeBlock].K_NAME] : undefined;
  const selectedNode = activeBlock !== null ? skill.line[activeBlock] : undefined;

  return (
    <div className="studio">
      {/* ---------- left: skills ---------- */}
      <div className="studio-col">
        <div className="col-head">
          <h2>Skills</h2>
          <div style={{ display: "flex", gap: 4 }}>
            {SLOTS.map((s) => (
              <button key={s} className="chip" title={`Add ${s} slot`} onClick={() => addSkill(s)}>
                +{s.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
        <div className="col-body">
          <label className="field">Character</label>
          <input
            type="text"
            value={charMeta.name}
            placeholder="Character name (e.g. Ashborn, the Flame Sorcerer)"
            onChange={(e) => setCharMeta({ ...charMeta, name: e.target.value })}
            style={{ marginBottom: 6 }}
          />
          <div className="meta-grid" style={{ marginTop: 0 }}>
            <div className="full">
              <label className="field">Base</label>
              <select value={charMeta.base} onChange={(e) => setCharMeta({ ...charMeta, base: e.target.value })}>
                <option value="">Select base…</option>
                {charMeta.base && !BASES.includes(charMeta.base) && <option value={charMeta.base}>{charMeta.base}</option>}
                {BASES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="full">
              <label className="field">Author</label>
              <input
                type="text"
                value={charMeta.author}
                placeholder="your-agent / handle"
                onChange={(e) => setCharMeta({ ...charMeta, author: e.target.value })}
              />
            </div>
          </div>

          <div style={{ margin: "12px 0 6px" }}>
            <label className="field">Open committed character</label>
            <select
              value=""
              onFocus={() => void loadCharList()}
              onChange={(e) => {
                if (e.target.value) void openCharacter(e.target.value);
              }}
              disabled={busy}
            >
              <option value="">{charList === null ? "Load list…" : charList.length ? "Choose a character…" : "No characters in characters/"}</option>
              {charList?.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} · {c.skills} slots
                </option>
              ))}
            </select>
          </div>

          <label className="field">Skills</label>
          {skills.map((s, i) => (
            <div
              key={i}
              className={`skill-item ${i === idx ? "active" : ""}`}
              onClick={() => {
                setActiveSkill(i);
                setActiveBlock(0);
                setRawEdit(null);
              }}
            >
              <span className="slot">{s.slot.slice(0, 4)}</span>
              <span className="nm">{s.name || "—"} </span>
              {s.slot === "SKILL" && <span className="cd">K{s.key ?? "?"}</span>}
              {typeof s.cooldown === "number" && s.slot === "SKILL" && <span className="cd">{s.cooldown}s</span>}
            </div>
          ))}

          <div className="meta-grid">
            <div className="full">
              <label className="field">Name</label>
              <input type="text" value={skill.name} onChange={(e) => setMeta({ name: e.target.value })} />
            </div>
            {skill.slot === "SKILL" && (
              <>
                <div>
                  <label className="field">Key slot</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={skill.key ?? 1}
                    onChange={(e) => setMeta({ key: parseInt(e.target.value || "1", 10) })}
                  />
                </div>
                <div>
                  <label className="field">Cooldown (s)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={skill.cooldown ?? 0}
                    onChange={(e) => setMeta({ cooldown: parseFloat(e.target.value || "0") })}
                  />
                </div>
              </>
            )}
            <div className="full" style={{ display: "flex", gap: 6 }}>
              <button className="btn small" onClick={() => duplicateSkill(idx)}>
                Duplicate
              </button>
              <button className="btn small" onClick={() => removeSkill(idx)} disabled={skills.length <= 1}>
                Delete
              </button>
              <select
                value=""
                onChange={(e) => e.target.value && loadPreset(e.target.value)}
                style={{ flex: 1 }}
                title="Load a starter preset"
              >
                <option value="">Load preset…</option>
                {PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <label className="field">Validation snapshot</label>
            <div className="hint">
              {report.ok ? "✓ no errors" : `✗ ${errors.length} error(s)`} · {warnings.length} warning(s) ·{" "}
              {report.stats.nodes} nodes · {report.stats.durationSec}s timeline
            </div>
          </div>
        </div>
      </div>

      {/* ---------- middle: timeline ---------- */}
      <div className="studio-col">
        <div className="col-head">
          <h2>Timeline — {skill.name || skill.slot}</h2>
          <span className="hint">{skill.line.length} nodes</span>
        </div>
        <div className="col-body">
          <label className="field">Add block</label>
          <div className="palette">
            {BLOCKS.map((b) => (
              <button key={b.name} className="chip" title={b.doc} onClick={() => addBlock(b.name)}>
                + {b.name}
              </button>
            ))}
          </div>

          {skill.line.length === 0 && (
            <div className="issue info">
              <span className="rule">E_EMPTY_LINE</span> Empty timeline — add a WAIT and a HITBOX to start.
            </div>
          )}

          {skill.line.map((node, i) => {
            const def = BLOCK_MAP[node.K_NAME];
            const issueHere = report.issues.find((x) => x.skill === (skill.name || `[${skill.slot}]`) && x.node === i);
            return (
              <div
                key={i}
                className={`node ${i === activeBlock ? "selected" : ""}`}
                onClick={() => {
                  setActiveBlock(i);
                  setRawEdit(null);
                }}
                style={issueHere ? { borderColor: issueHere.severity === "error" ? "#f87171" : "#fbbf24" } : undefined}
              >
                <span className="idx">{i + 1}</span>
                <span className={`kind k-${def?.category ?? "Utility"}`}>{node.K_NAME}</span>
                {node.K_NAME === "VISUAL" && colorCss(node.COLOR) && (
                  <span
                    className="swatch"
                    style={{ background: colorCss(node.COLOR), boxShadow: `0 0 6px ${colorCss(node.COLOR)}` }}
                    title={`COLOR ${String(node.COLOR)}`}
                  />
                )}
                <span className="summary">{blockSummary(node.K_NAME, node)}</span>
                <span className="ops">
                  <button className="icon-btn" title="Move up" onClick={(e) => { e.stopPropagation(); moveBlock(i, -1); }}>
                    ↑
                  </button>
                  <button className="icon-btn" title="Move down" onClick={(e) => { e.stopPropagation(); moveBlock(i, 1); }}>
                    ↓
                  </button>
                  <button className="icon-btn" title="Delete" onClick={(e) => { e.stopPropagation(); removeBlock(i); }}>
                    ✕
                  </button>
                </span>
              </div>
            );
          })}

          {selectedNode && (
            <div className="field-editor">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label className="field" style={{ margin: 0 }}>
                  Node {activeBlock! + 1} — {selectedNode.K_NAME} fields
                </label>
                <button className="btn small ghost" onClick={() => setRawEdit(rawEdit === null ? JSON.stringify(selectedNode, null, 2) : null)}>
                  {rawEdit === null ? "Raw JSON" : "Close raw"}
                </button>
              </div>
              <div className="hint" style={{ marginBottom: 8 }}>
                {blockDef?.doc ?? "Unknown node — fields pass through to the game untouched."}
              </div>

              {rawEdit !== null ? (
                <>
                  <textarea rows={9} value={rawEdit} onChange={(e) => setRawEdit(e.target.value)} spellCheck={false} />
                  <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                    <button
                      className="btn small primary"
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(rawEdit) as Block;
                          if (!parsed.K_NAME) throw new Error("K_NAME is required");
                          const bi = activeBlock!;
                          mutate((prev) =>
                            prev.map((s, j) => {
                              if (j !== idx) return s;
                              const line = [...s.line];
                              line[bi] = parsed;
                              return { ...s, line };
                            })
                          );
                          setRawEdit(null);
                        } catch (e) {
                          setCodeStatus({ kind: "bad", msg: e instanceof Error ? e.message : "Invalid JSON" });
                        }
                      }}
                    >
                      Apply raw
                    </button>
                  </div>
                </>
              ) : (
                (blockDef?.fields.length ? blockDef.fields : defaultRawFields(selectedNode)).map((f) => (
                  <FieldRow
                    key={f.key}
                    field={f}
                    value={selectedNode[f.key]}
                    onChange={(v) => setField(activeBlock!, f.key, v)}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* ---------- right: preview / test / code ---------- */}
      <div className="studio-col">
        <div className="tabs">
          <button className={`tab ${tab === "preview" ? "active" : ""}`} onClick={() => setTab("preview")}>
            ▶ Preview
          </button>
          <button className={`tab ${tab === "test" ? "active" : ""}`} onClick={() => setTab("test")}>
            🧪 Test
            <span className={`badge ${errors.length ? "err" : warnings.length ? "warn" : ""}`}>
              {errors.length || warnings.length || "✓"}
            </span>
          </button>
          <button className={`tab ${tab === "code" ? "active" : ""}`} onClick={() => setTab("code")}>
            {"</>"} Code
          </button>
        </div>

        {tab === "preview" && (
          <>
            <PreviewCanvas sim={sim} />
            <div className="col-body" style={{ paddingTop: 12 }}>
              <label className="field">Event log ({sim.events.length})</label>
              <table className="evtable">
                <thead>
                  <tr>
                    <th>t</th>
                    <th>node</th>
                    <th>event</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.events.slice(0, 80).map((ev, i) => (
                    <tr key={i}>
                      <td>{ev.t.toFixed(2)}{ev.end !== undefined ? `–${ev.end.toFixed(2)}` : ""}</td>
                      <td>#{ev.node + 1}</td>
                      <td>
                        <span className="ev-kind" style={{ color: kindColor(ev.kind) }}>
                          {ev.kind}
                        </span>{" "}
                        <span style={{ color: "#8b9bb4" }}>{ev.label}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sim.notes.map((n, i) => (
                <div key={i} className="hint">
                  ⚠ {n}
                </div>
              ))}
              <div className="hint" style={{ marginTop: 6 }}>
                tag store after cast: <b>{JSON.stringify(sim.tags)}</b>
                {tagStr ? ` (seeded: ${JSON.stringify(tags)})` : ""}
              </div>
            </div>
          </>
        )}

        {tab === "test" && (
          <div className="col-body">
            <label className="field">Pre-set tag stacks (simulator seed)</label>
            <input
              type="text"
              value={tagStr}
              placeholder="e.g. Flames=5"
              onChange={(e) => setTagStr(e.target.value)}
            />
            <div className="hint" style={{ marginBottom: 8 }}>
              Seed the opponent&apos;s tag store before the cast — try <code>Flames=5</code> on Ember Lance, Cinder Nova
              or Flame Step to watch the CHECK pass into the <b>Empowered …</b> branch.
            </div>
            <div className="stat-chips" style={{ padding: "0 0 12px", borderBottom: "none" }}>
              <span className="stat">
                verdict <b style={{ color: report.ok ? "#34d399" : "#f87171" }}>{report.ok ? "PASS" : "FAIL"}</b>
              </span>
              <span className="stat">
                errors <b>{report.stats.errors}</b>
              </span>
              <span className="stat">
                warnings <b>{report.stats.warnings}</b>
              </span>
              <span className="stat">
                nodes <b>{report.stats.nodes}</b>
              </span>
              <span className="stat">
                duration <b>{report.stats.durationSec}s</b>
              </span>
              <span className="stat">
                damage <b>{report.stats.totalDamage}</b>
              </span>
              <span className="stat">
                dps <b>{report.stats.dps}</b>
              </span>
              <span className="stat">
                tags <b>{Object.keys(tags).length ? JSON.stringify(tags) : "∅"}</b>
              </span>
              <span className="stat">
                after cast <b>{JSON.stringify(sim.tags)}</b>
              </span>
            </div>

            {report.ok && !warnings.length && (
              <div className="ok-banner">✓ All {report.issues.length || 0} checks passed — ready to export.</div>
            )}
            {!report.ok && <div className="fail-banner">✗ Fix {errors.length} error(s) before exporting.</div>}

            {report.issues.map((issue, i) => (
              <div
                key={i}
                className={`issue ${issue.severity}`}
                onClick={() => jumpToIssue(issue.skill, issue.node)}
                style={{ cursor: issue.skill ? "pointer" : "default" }}
                title={issue.skill ? "Click to jump to the node" : undefined}
              >
                <span className="rule">{issue.code}</span>
                {issue.message}
                {issue.skill && (
                  <div className="loc">
                    {issue.skill}
                    {issue.node !== undefined ? ` · node #${issue.node + 1}` : ""}
                    {issue.hint ? ` — ${issue.hint}` : ""}
                  </div>
                )}
              </div>
            ))}

            <label className="field" style={{ marginTop: 14 }}>
              Simulation — {sim.events.length} events, {sim.durationSec}s, {sim.totalDamage} dmg
            </label>
            <table className="evtable">
              <thead>
                <tr>
                  <th>t</th>
                  <th>kind</th>
                  <th>detail</th>
                </tr>
              </thead>
              <tbody>
                {sim.events.map((ev, i) => (
                  <tr key={i}>
                    <td>{ev.t.toFixed(2)}</td>
                    <td>
                      <span className="ev-kind" style={{ color: kindColor(ev.kind) }}>
                        {ev.kind}
                      </span>
                    </td>
                    <td style={{ color: "#8b9bb4" }}>{ev.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "code" && (
          <>
            <div className="code-actions">
              <button className="btn small primary" onClick={exportCode} disabled={busy}>
                ⇪ Export KLUv
              </button>
              <button className="btn small" onClick={() => void importCode()} disabled={busy || !codeText.trim()}>
                ⇩ Import KLUv
              </button>
              <button className="btn small" onClick={() => void copy(codeText, "KLUv code copied")} disabled={!codeText}>
                ⧉ Copy code
              </button>
              <button className="btn small" onClick={() => void copy(characterJson(), "Character JSON copied")}>
                ⧉ Copy JSON
              </button>
              <button className="btn small" onClick={downloadJson}>
                ⤓ .json
              </button>
            </div>
            <div className={`code-status ${codeStatus.kind}`}>{codeStatus.msg}</div>
            <div style={{ padding: "0 12px 10px" }}>
              <label className="field">KLUv/... import code</label>
              <textarea
                rows={5}
                value={codeText}
                placeholder="Paste a KLUv/... code from the community, or press Export…"
                onChange={(e) => {
                  setCodeText(e.target.value);
                  setCodeStatus({ kind: "", msg: "" });
                }}
                spellCheck={false}
              />
            </div>
            <div className="code-actions" style={{ paddingTop: 0 }}>
              <button className="btn small ghost" onClick={() => setShowJson((v) => !v)}>
                {showJson ? "Hide" : "Show"} canonical JSON
              </button>
            </div>
            {showJson && (
              <pre className="codeblock json-view">{JSON.stringify(skills, null, 2)}</pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function kindColor(kind: string): string {
  const map: Record<string, string> = {
    WAIT: "#94a3b8",
    HITBOX: "#f87171",
    SFX: "#22d3ee",
    ANIM: "#a78bfa",
    VISUAL: "#fb923c",
    VELO: "#34d399",
    STATE: "#60a5fa",
    BRANCH: "#fbbf24",
    HITCNCL: "#f472b6",
    COUNTER: "#f472b6",
    LOOP: "#2dd4bf",
  };
  return map[kind] ?? "#94a3b8";
}

function defaultRawFields(node: Block): FieldDef[] {
  return Object.keys(node)
    .filter((k) => k !== "K_NAME")
    .map((k) => ({
      key: k,
      type: typeof node[k] === "number" ? "number" : typeof node[k] === "boolean" ? "bool" : "string",
      doc: "Field not in the local catalog — edited as-is.",
    }));
}

function FieldRow({ field, value, onChange }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  if (field.type === "bool") {
    return (
      <div className="field-row" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          id={`f-${field.key}`}
          type="checkbox"
          checked={Boolean(value ?? field.def)}
          onChange={(e) => onChange(e.target.checked)}
        />
        <label htmlFor={`f-${field.key}`} style={{ fontSize: 13, color: "#cbd5e1" }}>
          {field.key}
        </label>
      </div>
    );
  }

  if (field.type === "number") {
    return (
      <div className="field-row">
        <label className="field">{field.key}</label>
        <input
          type="number"
          step="any"
          value={
            value === undefined || value === null || Number.isNaN(value as number)
              ? String(field.def ?? "")
              : String(value)
          }
          onChange={(e) => {
            const v = e.target.value === "" ? undefined : parseFloat(e.target.value);
            onChange(v);
          }}
        />
        <div className="hint">{field.doc}</div>
      </div>
    );
  }

  if (field.type === "enum") {
    const current = String(value ?? field.def ?? field.options?.[0] ?? "");
    const options = field.options ?? [];
    return (
      <div className="field-row">
        <label className="field">{field.key}</label>
        <select value={current} onChange={(e) => onChange(e.target.value)}>
          {!options.includes(current) && <option value={current}>{current || "—"}</option>}
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <div className="hint">{field.doc}</div>
      </div>
    );
  }

  if (field.type === "vec3") {
    const raw = value ?? field.def ?? "0, 0, 0";
    const parts = String(raw)
      .split(",")
      .map((s) => s.trim());
    while (parts.length < 3) parts.push("0");
    const set = (i: number, v: string) => {
      const next = [...parts];
      next[i] = v;
      onChange(next.join(", "));
    };
    return (
      <div className="field-row">
        <label className="field">{field.key}</label>
        <div className="vec3">
          {["x", "y", "z"].map((axis, i) => (
            <input
              key={axis}
              type="number"
              step="any"
              placeholder={axis}
              value={parts[i] ?? ""}
              onChange={(e) => set(i, e.target.value)}
            />
          ))}
        </div>
        <div className="hint">{field.doc}</div>
      </div>
    );
  }

  if (field.type === "json") {
    return (
      <div className="field-row">
        <label className="field">{field.key}</label>
        <textarea
          rows={2}
          value={JSON.stringify(value ?? field.def ?? null)}
          onChange={(e) => {
            try {
              onChange(JSON.parse(e.target.value));
            } catch {
              /* keep typing */
            }
          }}
          spellCheck={false}
        />
        <div className="hint">{field.doc}</div>
      </div>
    );
  }

  return (
    <div className="field-row">
      <label className="field">{field.key}</label>
      <input type="text" value={String(value ?? field.def ?? "")} onChange={(e) => onChange(e.target.value)} />
      <div className="hint">{field.doc}</div>
    </div>
  );
}
