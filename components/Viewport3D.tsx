"use client";

// Viewport3D.tsx — three.js viewport driven by the SAME SimEvents as the
// 2D canvas: hitboxes flash as translucent boxes at their real stud
// geometry, VISUAL nodes bloom at their authored color/position, SFX
// pulse rings, PROJECTILES travel forward, and VELO nudges the rig.
// Purely client-side (loaded via next/dynamic ssr:false).

import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import * as THREE from "three";
import type { SimEvent, SimResult } from "@/lib/types";
import { screenFxAt, rgbCss } from "@/lib/screenfx";

interface Props {
  sim: SimResult;
}

/** Native-effect → viewport color when the event carries no COLOR. */
const EFFECT_COLORS: Record<string, string> = {
  Glow: "#7dd3fc",
  "Circle Glow": "#93c5fd",
  Burst: "#fb923c",
  Sparks: "#fde68a",
  "Wind Ring": "#38bdf8",
  "Wind Streak": "#7dd3fc",
  Cylinder: "#60a5fa",
  Sphere: "#a78bfa",
  Beam: "#f87171",
  Beams: "#f87171",
  Shine: "#fde68a",
  Distortion: "#cbd5e1",
  Flames: "#f97316",
  "Black Flash": "#ef4444",
  Ring: "#38bdf8",
  Slash: "#e2e8f0",
  "Cursed Energy": "#818cf8",
};

function rgbToHex(rgb?: string): string {
  if (!rgb) return "#93c5fd";
  const parts = rgb.split(",").map((s) => Number(s.trim()));
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return "#93c5fd";
  const c = parts.map((n) => Math.max(0, Math.min(255, Math.round(n))));
  return `#${c.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

/** Progress of an event at time t, or -1 when outside its window. */
function prog(ev: SimEvent, t: number, extra = 0): number {
  const end = (ev.end ?? ev.t + 0.15) + extra;
  if (t < ev.t || t > end) return -1;
  return end > ev.t ? (t - ev.t) / (end - ev.t) : 1;
}

/* ---------------------------------------------------------------- rig -- */

function Rig({ sim, time }: { sim: SimResult; time: number }) {
  // Same displacement math as the 2D canvas (VELO → eased offset), clamped
  // so long barrages can't push the fighter out of frame.
  const [dx, dy, dz] = useMemo(() => {
    let x = 0;
    let y = 0;
    let z = 0;
    for (const ev of sim.events) {
      if (ev.kind !== "VELO" || !ev.force) continue;
      if (time < ev.t) continue;
      const span = (ev.end ?? ev.t + 0.2) - ev.t;
      const p = span > 0 ? Math.min(1, (time - ev.t) / span) : 1;
      const ease = 1 - (1 - p) * (1 - p);
      x += ev.force[0] * 0.12 * ease;
      y += ev.force[1] * 0.05 * ease;
      z += ev.force[2] * 0.12 * ease;
    }
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    return [clamp(x, 4), clamp(y, 1.6), clamp(z, 5)] as const;
  }, [sim, time]);

  // Punch pose: any HITBOX in its impact window drives the right arm forward.
  const punch = useMemo(() => {
    let best = -1;
    for (const ev of sim.events) {
      if (ev.kind !== "HITBOX") continue;
      const w = prog({ ...ev, end: ev.t + 0.24 }, time);
      if (w >= 0) best = Math.max(best, 1 - w);
    }
    return best;
  }, [sim, time]);

  const breath = Math.sin(time * 2.4) * 0.03;
  const armSwing = -0.18 - punch * 1.45;
  const torsoLean = punch * 0.16;

  return (
    <group position={[dx, dy, dz]}>
      {/* head + blindfold accent */}
      <mesh position={[0, 3.62, 0]}>
        <sphereGeometry args={[0.5, 24, 18]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.66, 0.28]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.86, 0.3, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      {/* torso */}
      <mesh position={[0, 2.42 + breath, 0]} rotation={[torsoLean, 0, 0]}>
        <boxGeometry args={[1.25, 1.6, 0.72]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* left arm (idle) */}
      <group position={[-0.87, 3.0 + breath, 0]} rotation={[0.15, 0, 0.08]}>
        <mesh position={[0, -0.7, 0]}>
          <boxGeometry args={[0.42, 1.5, 0.42]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>
      {/* right arm (punches) */}
      <group position={[0.87, 3.0 + breath, 0]} rotation={[armSwing, 0, -0.08]}>
        <mesh position={[0, -0.7, 0]}>
          <boxGeometry args={[0.42, 1.5, 0.42]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0, -1.55, 0]}>
          <boxGeometry args={[0.46, 0.46, 0.46]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
      </group>
      {/* legs */}
      <mesh position={[-0.33, 0.85, 0]}>
        <boxGeometry args={[0.5, 1.7, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      <mesh position={[0.33, 0.85, 0]}>
        <boxGeometry args={[0.5, 1.7, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------- effects -- */

function HitboxFX({ ev, time }: { ev: SimEvent; time: number }) {
  const p = prog({ ...ev, end: ev.t + 0.24 }, time);
  const size = (ev.size ?? [5, 5, 5]) as [number, number, number];
  const pos = (ev.pos ?? [0, 0, 3]) as [number, number, number];
  const geo = useMemo(() => new THREE.BoxGeometry(...size), [size[0], size[1], size[2]]);
  if (p < 0) return null;
  const fade = 1 - p;
  return (
    <group position={pos}>
      <mesh geometry={geo}>
        <meshBasicMaterial color="#f87171" transparent opacity={0.16 + 0.3 * fade} depthWrite={false} />
      </mesh>
      <lineSegments geometry={new THREE.EdgesGeometry(geo)}>
        <lineBasicMaterial color="#f87171" transparent opacity={0.5 + 0.5 * fade} />
      </lineSegments>
    </group>
  );
}

function VisualFX({ ev, time }: { ev: SimEvent; time: number }) {
  const p = prog(ev, time);
  if (p < 0) return null;
  // screen-space fxs (wash + letterbox bars) render as DOM overlays in the
  // wrap — no world sprite for them
  if (ev.effect === "Screen Color" || ev.effect === "Billboard") return null;
  // LAST HIT 1 → on the dummy; otherwise the limb frame = user + POSITION.
  const pos: [number, number, number] = ev.lastHit
    ? [0, 1.6, 6]
    : [ev.pos?.[0] ?? 0, 1.9 + (ev.pos?.[1] ?? 0), ev.pos?.[2] ?? 1.5];
  const color = ev.color ? rgbToHex(ev.color) : (EFFECT_COLORS[ev.effect ?? ""] ?? "#93c5fd");
  const scale = 1 + p * 1.6;
  const opacity = (1 - p) * 0.75 + 0.1;
  return (
    <mesh position={pos} scale={scale}>
      <sphereGeometry args={[1.1, 20, 14]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function ProjectileFX({ ev, time }: { ev: SimEvent; time: number }) {
  const p = prog(ev, time);
  if (p < 0) return null;
  const start = (ev.pos ?? [0, 0, 3]) as [number, number, number];
  const pos: [number, number, number] = [start[0], start[1], start[2] + p * 18];
  const color = ev.color ? rgbToHex(ev.color) : "#fb7185";
  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.6, 18, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} />
      </mesh>
      <mesh scale={2.1}>
        <sphereGeometry args={[0.6, 18, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

function SfxRing({ ev, time }: { ev: SimEvent; time: number }) {
  const p = prog({ ...ev, end: ev.t + 0.3 }, time);
  if (p < 0) return null;
  return (
    <mesh position={[0, 2.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1 + p * 3.2}>
      <torusGeometry args={[0.7, 0.045, 8, 40]} />
      <meshBasicMaterial color="#38bdf8" transparent opacity={(1 - p) * 0.8} depthWrite={false} />
    </mesh>
  );
}

/* --------------------------------------------------------------- scene -- */

function Scene({ sim, time }: { sim: SimResult; time: number }) {
  return (
    <>
      <color attach="background" args={["#0a0e13"]} />
      <fog attach="fog" args={["#0a0e13", 20, 48]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 10, 4]} intensity={1.4} />
      <pointLight position={[-4, 4, -3]} intensity={12} color="#38bdf8" />
      <Grid
        args={[44, 44]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#1c2733"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#334155"
        fadeDistance={34}
        infiniteGrid
        position-y={0}
      />
      <Rig sim={sim} time={time} />
      {/* training dummy — target for LAST HIT visuals/hitboxes, z+6 like the 2D field */}
      <group position={[0, 0, 6]}>
        <mesh position={[0, 1.5, 0]}>
          <capsuleGeometry args={[0.5, 1.2, 6, 14]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.65} />
        </mesh>
        <mesh position={[0, 2.65, 0]}>
          <sphereGeometry args={[0.42, 20, 14]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.7, 0.95, 28]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.55} />
        </mesh>
      </group>
      {sim.events.map((ev, i) => {
        if (ev.kind === "HITBOX") return <HitboxFX key={`h${i}`} ev={ev} time={time} />;
        if (ev.kind === "VISUAL") return <VisualFX key={`v${i}`} ev={ev} time={time} />;
        if (ev.kind === "PROJECTILE") return <ProjectileFX key={`p${i}`} ev={ev} time={time} />;
        if (ev.kind === "SFX") return <SfxRing key={`s${i}`} ev={ev} time={time} />;
        return null;
      })}
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={4}
        maxDistance={26}
        maxPolarAngle={1.45}
        target={[0, 1.7, 0]}
      />
    </>
  );
}

/* ------------------------------------------------------------ viewport -- */

export default function Viewport3D({ sim }: Props) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const duration = Math.max(sim.durationSec, 0.001);
  const screenFx = screenFxAt(sim.events, time);

  // restart when the simulated skill changes
  useEffect(() => {
    setTime(0);
    setPlaying(false);
  }, [sim]);

  // transport loop (same contract as PreviewCanvas)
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

  return (
    <>
      <div className="viewport3d-wrap">
        <Canvas dpr={[1, 2]} camera={{ position: [7, 5, 8.5], fov: 42 }} gl={{ antialias: true }}>
          <Scene sim={sim} time={time} />
        </Canvas>
        {screenFx.map((fx, i) =>
          fx.type === "tint" ? (
            <div
              key={`sx${i}`}
              className="screenfx-tint"
              style={{ background: rgbCss(fx.color) ?? "#000", opacity: fx.alpha }}
            />
          ) : (
            <div
              key={`sx${i}`}
              className="screenfx-bar"
              style={{
                ...(fx.top ? { top: 0 } : { bottom: 0 }),
                height: `${fx.thicknessPct}%`,
                background: rgbCss(fx.color) ?? "#000",
                opacity: fx.alpha,
              }}
            />
          )
        )}
        <div className="v3d-hint">drag to orbit · scroll to zoom</div>
      </div>
      <div className="transport">
        <button
          className="btn small"
          onClick={() => {
            if (time >= duration) setTime(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? "⏸ Pause" : time >= duration ? "↻ Replay" : "▶ Play"}
        </button>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={time}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value));
          }}
        />
        <span className="time-label">
          {time.toFixed(2)} / {duration.toFixed(2)}s
        </span>
      </div>
    </>
  );
}
