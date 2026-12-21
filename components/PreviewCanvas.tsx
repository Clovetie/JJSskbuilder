"use client";

// Canvas preview: top-down stud grid + event timeline strip.
// Purely visual — the simulator (lib/simulate.ts) provides the events.

import { useCallback, useEffect, useRef, useState } from "react";
import type { SimEvent, SimResult } from "@/lib/types";
import { screenFxOf } from "@/lib/screenfx";

interface Props {
  sim: SimResult;
}

const KIND_COLOR: Record<string, string> = {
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
  PROJECTILE: "#e879f9",
  TELEPORT: "#38bdf8",
  GRAB: "#f9a8d4",
};

const EFFECT_COLOR: Record<string, string> = {
  // real47-name list (gamedata.VISUAL_EFFECTS) — exact spelling matters
  Glow: "#a78bfa",
  "Circle Glow": "#93c5fd",
  Burst: "#fb923c",
  Sparks: "#fde047",
  "Energy Sparks": "#fde047",
  "Weak Lightning": "#facc15",
  "Wind Streak": "#67e8f9",
  "360 Wind": "#67e8f9",
  "Wind Ring": "#22d3ee",
  Ring: "#22d3ee",
  Cylinder: "#60a5fa",
  Sphere: "#a78bfa",
  Beam: "#f472b6",
  Beams: "#f472b6",
  Shine: "#fde68a",
  Distortion: "#cbd5e1",
  Flames: "#f97316",
  "Black Flash": "#ff2d3f",
  Slash: "#e2e8f0",
  Cleave: "#e2e8f0",
  Dismantle: "#e2e8f0",
  "Cursed Energy": "#818cf8",
  Blood: "#dc2626",
  Clash: "#fbbf24",
  "Mass Hit": "#f87171",
  "Afterimage2": "#94a3b8",
  "Screen Color": "#0ea5e9",
  "Field of View": "#38bdf8",
  Visibility: "#e2e8f0",
};

const FIELD_H = 236;
const STRIP_H = 64;

export default function PreviewCanvas({ sim }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [width, setWidth] = useState(440);
  const duration = Math.max(sim.durationSec, 0.001);

  // measure width
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(320, el.clientWidth)));
    ro.observe(el);
    setWidth(Math.max(320, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  // restart when the simulated skill changes
  useEffect(() => {
    setTime(0);
    setPlaying(false);
  }, [sim]);

  // transport loop
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (ts: number) => {
      const dt = (ts - last) / 1000;
      last = ts;
      setTime((t) => {
        const next = t + dt;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);

  const userOffset = useCallback(
    (t: number): [number, number] => {
      let dx = 0;
      let dz = 0;
      for (const ev of sim.events) {
        if (ev.kind !== "VELO" || !ev.force) continue;
        if (t < ev.t) continue;
        const span = (ev.end ?? ev.t + 0.2) - ev.t;
        const p = span > 0 ? Math.min(1, (t - ev.t) / span) : 1;
        const ease = 1 - (1 - p) * (1 - p);
        dx += ev.force[0] * 0.12 * ease;
        dz += ev.force[2] * 0.12 * ease;
      }
      return [dx, dz];
    },
    [sim]
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const cssW = width;
    const cssH = FIELD_H + STRIP_H;
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const t = time;
    const scale = 13; // px per stud
    const ox = cssW / 2;
    const oy = FIELD_H - 52;
    const [ux, uz] = userOffset(t);
    const px = (x: number, z: number) => [ox + x * scale, oy - z * scale] as const;

    // field background
    ctx.fillStyle = "#0a0e13";
    ctx.fillRect(0, 0, cssW, FIELD_H);

    // grid
    ctx.strokeStyle = "#151d2a";
    ctx.lineWidth = 1;
    for (let g = -30; g <= 30; g += 4) {
      const sx = ox + g * scale;
      if (sx >= 0 && sx <= cssW) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, FIELD_H);
        ctx.stroke();
      }
      const sy = oy - g * scale;
      if (sy >= 0 && sy <= FIELD_H) {
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(cssW, sy);
        ctx.stroke();
      }
    }

    const [uxs, uzs] = px(ux, uz);

    // dummy (target) — fixed in front of the user
    const [dxs, dys] = px(0, 6);
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(dxs, dys, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.font = "10px ui-monospace, monospace";
    ctx.fillText("dummy", dxs + 11, dys + 3);

    // active span events
    for (const ev of sim.events) {
      const active = ev.t <= t && (ev.end === undefined ? false : t < ev.end);
      const age = t - ev.t;
      if (ev.kind === "HITBOX" && age >= 0 && age < 0.45) {
        const alpha = 1 - age / 0.45;
        const pos = ev.pos ?? [0, 0, 3];
        const size = ev.size ?? [5, 5, 5];
        const [hx, hz] = px(ux + pos[0], uz + pos[2]);
        const w = size[0] * scale;
        const h = size[2] * scale;
        ctx.fillStyle = `rgba(248,113,113,${0.16 * alpha})`;
        ctx.strokeStyle = `rgba(248,113,113,${0.9 * alpha})`;
        ctx.lineWidth = 1.6;
        ctx.fillRect(hx - w / 2, hz - h / 2, w, h);
        ctx.strokeRect(hx - w / 2, hz - h / 2, w, h);
        if (ev.damage && age < 0.7) {
          ctx.fillStyle = `rgba(255,120,120,${1 - age / 0.7})`;
          ctx.font = "bold 13px ui-monospace, monospace";
          ctx.fillText(`-${ev.damage}`, dxs + 12, dys - 12 - age * 18);
        }
        // impact ring on dummy
        if (age < 0.35) {
          ctx.strokeStyle = `rgba(255,255,255,${1 - age / 0.35})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(dxs, dys, 8 + age * 60, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (ev.kind === "VISUAL" && active) {
        const span = (ev.end ?? ev.t + 1) - ev.t;
        const p = (t - ev.t) / Math.max(span, 0.001);
        // screen-space fxs (the ult cutscene): wash + letterbox bars cover
        // the field instead of blooming at a limb
        const screen = screenFxOf(ev, t);
        if (screen) {
          ctx.fillStyle = hexA(rgbHex(ev.color) ?? "#000000", screen.alpha);
          if (screen.type === "tint") {
            ctx.fillRect(0, 0, cssW, FIELD_H);
          } else {
            const h = (screen.thicknessPct / 100) * FIELD_H;
            ctx.fillRect(0, screen.top ? 0 : FIELD_H - h, cssW, h);
          }
        } else {
          // authored COLOR wins over the per-effect default
          const color = rgbHex(ev.color) ?? EFFECT_COLOR[ev.effect ?? ""] ?? "#fb923c";
          // LAST HIT 1 → on the dummy; otherwise the limb frame = user + POSITION offset
          const [vx, vz] = px(ux + (ev.pos?.[0] ?? 0), uz + (ev.pos?.[2] ?? 0));
          const target = ev.lastHit ? [dxs, dys] : [vx, vz];
          const r = 14 + p * 46;
          const grad = ctx.createRadialGradient(target[0], target[1], 2, target[0], target[1], r);
          grad.addColorStop(0, hexA(color, 0.75 * (1 - p)));
          grad.addColorStop(1, hexA(color, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(target[0], target[1], r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (ev.kind === "SFX" && age >= 0 && age < 0.5) {
        const p = age / 0.5;
        ctx.strokeStyle = hexA("#22d3ee", 1 - p);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(uxs, uzs, 6 + p * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (ev.kind === "ANIM" && active) {
        ctx.strokeStyle = "rgba(167,139,250,0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(uxs, uzs, 13, -0.6, 2.4);
        ctx.stroke();
      }
      if (ev.kind === "STATE" && active) {
        badge(ctx, uzs - 26, "STATE", "#60a5fa", uxs - 24);
      }
      if (ev.kind === "COUNTER" && active) {
        ctx.strokeStyle = "rgba(244,114,182,0.9)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(uxs, uzs, 16, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      if (ev.kind === "PROJECTILE" && active) {
        const span = (ev.end ?? ev.t + 1) - ev.t;
        const p = (t - ev.t) / Math.max(span, 0.001);
        const [sx, sy] = px(ux, uz + p * 12);
        ctx.fillStyle = rgbHex(ev.color) ?? "#e879f9";
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // user
    ctx.fillStyle = "#7c5cff";
    ctx.beginPath();
    ctx.arc(uxs, uzs, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c4b5fd";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "10px ui-monospace, monospace";
    ctx.fillText("user", uxs + 12, uzs + 3);

    // facing line
    ctx.strokeStyle = "rgba(196,181,253,0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(uxs, uzs);
    ctx.lineTo(dxs, dys);
    ctx.stroke();
    ctx.setLineDash([]);

    // ---- timeline strip ----
    const stripY = FIELD_H;
    ctx.fillStyle = "#0d1219";
    ctx.fillRect(0, stripY, cssW, STRIP_H);
    ctx.strokeStyle = "#243044";
    ctx.beginPath();
    ctx.moveTo(0, stripY + 0.5);
    ctx.lineTo(cssW, stripY + 0.5);
    ctx.stroke();

    const tx = (tt: number) => 6 + (tt / duration) * (cssW - 12);
    // second ruler
    ctx.fillStyle = "#5b6b85";
    ctx.font = "9px ui-monospace, monospace";
    const step = duration > 8 ? 2 : duration > 3 ? 1 : 0.5;
    for (let s = 0; s <= duration + 1e-6; s += step) {
      const x = tx(s);
      ctx.fillRect(x, stripY + 4, 1, 5);
      ctx.fillText(`${s.toFixed(step < 1 ? 1 : 0)}s`, x + 2, stripY + 13);
    }

    // event ticks
    sim.events.forEach((ev, i) => {
      const color = KIND_COLOR[ev.kind] ?? "#64748b";
      const x = tx(ev.t);
      const y = stripY + 20 + (i % 4) * 9;
      ctx.fillStyle = color;
      ctx.globalAlpha = ev.t <= t ? 1 : 0.4;
      if (ev.end !== undefined && ev.end > ev.t) {
        const x2 = tx(ev.end);
        ctx.fillRect(x, y, Math.max(2, x2 - x), 4);
      } else {
        ctx.fillRect(x, y, 2, 7);
      }
      ctx.globalAlpha = 1;
    });

    // playhead
    const phx = tx(t);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(phx, stripY + 2);
    ctx.lineTo(phx, stripY + STRIP_H - 4);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(phx - 4, stripY + 2);
    ctx.lineTo(phx + 4, stripY + 2);
    ctx.lineTo(phx, stripY + 8);
    ctx.closePath();
    ctx.fill();
  }, [sim, time, width, userOffset]);

  useEffect(() => {
    draw();
  }, [draw]);

  const seekFromStrip = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (e.clientY - rect.top < FIELD_H) return;
    const p = Math.max(0, Math.min(1, (x - 6) / Math.max(1, rect.width - 12)));
    setTime(p * duration);
  };

  return (
    <div>
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} onClick={seekFromStrip} style={{ cursor: "crosshair" }} />
      </div>
      <div className="transport">
        <button className="btn small" onClick={() => setPlaying((p) => !p)}>
          {playing ? "⏸ Pause" : time >= duration ? "↻ Replay" : "▶ Play"}
        </button>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={Math.min(time, duration)}
          onChange={(e) => {
            setPlaying(false);
            setTime(parseFloat(e.target.value));
          }}
        />
        <span className="time-label">
          {time.toFixed(2)} / {duration.toFixed(2)}s
        </span>
      </div>
    </div>
  );
}

function hexA(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
}

/** "255, 120, 40" → "#ff7828" (null when malformed). */
function rgbHex(v?: string): string | null {
  if (!v) return null;
  const p = v.split(",").map((s) => parseInt(s.trim(), 10));
  if (p.length !== 3 || p.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) return null;
  return `#${p.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

function badge(ctx: CanvasRenderingContext2D, y: number, text: string, color: string, x: number) {
  ctx.font = "bold 9px ui-monospace, monospace";
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = "#0a0e13";
  ctx.fillText(text, x + 5, y + 10);
}
