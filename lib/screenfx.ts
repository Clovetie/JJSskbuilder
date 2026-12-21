// Screen-space effects for the preview overlays: the ult cutscene's
// Screen Color wash and the two Billboard letterbox bars. Both preview
// renderers (2D canvas + 3D viewport) read the same descriptors so the
// two views cannot drift apart.
//
// Opacity scales differ per effect, matching how the roster authors them:
//   Screen Color — tint strength 0–1 (ten-shadows Lurking Shadow: 0.6 → 0).
//   Billboard    — the VISUAL 0–100 fade (0 = fully visible → 100 = gone).

import type { SimEvent } from "./types";

export type ScreenFx =
  | { type: "tint"; color: string; alpha: number }
  | { type: "bar"; color: string; top: boolean; thicknessPct: number; alpha: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** "r, g, b" → "rgb(r, g, b)" for CSS consumers (null when malformed). */
export function rgbCss(v?: string): string | null {
  if (!v) return null;
  const p = v.split(",").map((s) => parseInt(s.trim(), 10));
  if (p.length !== 3 || p.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) return null;
  return `rgb(${p[0]}, ${p[1]}, ${p[2]})`;
}

/** The screen-fx descriptor for one event at time t, or null if it isn't one. */
export function screenFxOf(ev: SimEvent, t: number): ScreenFx | null {
  if (ev.kind !== "VISUAL" || ev.end === undefined || !(ev.t <= t && t < ev.end)) return null;
  const p = clamp01((t - ev.t) / Math.max(ev.end - ev.t, 0.001));
  const color = ev.color ?? "0, 0, 0";
  if (ev.effect === "Screen Color") {
    const alpha = lerp(clamp01(ev.opacity ?? 0.6), clamp01(ev.altOpacity ?? 0), p);
    return { type: "tint", color, alpha };
  }
  if (ev.effect === "Billboard") {
    const a1 = 1 - clamp01((ev.opacity ?? 0) / 100);
    const a2 = 1 - clamp01((ev.altOpacity ?? 100) / 100);
    // y picks the edge (sign-slip bars sit at ±y); SIZE scales the thickness.
    const top = (ev.pos?.[1] ?? 0) >= 0;
    const thicknessPct = Math.max(2, (ev.sizeMul ?? 1) * 2);
    return { type: "bar", color, top, thicknessPct, alpha: lerp(a1, a2, p) };
  }
  return null;
}

/** Every screen-fx active at time t, in event order. */
export function screenFxAt(events: SimEvent[], t: number): ScreenFx[] {
  const out: ScreenFx[] = [];
  for (const ev of events) {
    const fx = screenFxOf(ev, t);
    if (fx) out.push(fx);
  }
  return out;
}
