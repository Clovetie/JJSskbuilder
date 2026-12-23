"use client";

// CutsceneMaker.tsx — letterboxed camera-cutscene composer.
// Builds a shot list of LOOK + WAIT pairs (the game's camera nodes), previews
// each shot as an eased camera move with black top/bottom letterbox bars,
// and inserts the nodes into the active timeline. The 3D camera path is an
// artist approximation of what LOOK does in-game — the emitted fields are
// the real ones (TIME / SMOOTHNESS / LAST HIT / CAMERA DIRECTION / GROUNDED…).

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Grid } from "@react-three/drei";
import type { Block } from "@/lib/types";
import { LETTERBOX_TEXTURE } from "@/lib/gamedata";

interface Props {
  skillName: string;
  branchName: string | null;
  onInsert: (nodes: Block[]) => void;
}

/** Spherical camera pose around the fighter: [azimuth°, distance, height]. */
type Pose = [number, number, number];

interface Preset {
  id: string;
  label: string;
  /** LOOK fields this preset emits. */
  look: {
    TIME: number;
    SMOOTHNESS: number;
    "LAST HIT": number;
    "CAMERA DIRECTION": boolean;
    GROUNDED: boolean;
    "HORIZONTAL ONLY": boolean;
  };
  from: Pose;
  to: Pose;
}

/** Preset library — field shapes match the shipped LOOK node (Ánthema idx). */
const PRESETS: Preset[] = [
  {
    id: "behind",
    label: "Behind push",
    look: { TIME: 0.8, SMOOTHNESS: 120, "LAST HIT": -1, "CAMERA DIRECTION": true, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [180, 9.5, 4.4],
    to: [180, 6.4, 3.2],
  },
  {
    id: "target",
    label: "Target swing",
    look: { TIME: 1, SMOOTHNESS: 60, "LAST HIT": 2, "CAMERA DIRECTION": false, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [45, 8.5, 3.4],
    to: [-28, 7, 3],
  },
  {
    id: "push",
    label: "Dolly in",
    look: { TIME: 1.4, SMOOTHNESS: 40, "LAST HIT": -1, "CAMERA DIRECTION": false, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [8, 12.5, 5.2],
    to: [8, 6.6, 3],
  },
  {
    id: "crane",
    label: "Crane down",
    look: { TIME: 1.6, SMOOTHNESS: 40, "LAST HIT": -1, "CAMERA DIRECTION": false, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [35, 11, 9.5],
    to: [35, 8, 2.4],
  },
  {
    id: "orbit",
    label: "Orbit sweep",
    look: { TIME: 2.4, SMOOTHNESS: 40, "LAST HIT": -1, "CAMERA DIRECTION": false, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [0, 9.5, 4],
    to: [130, 9.5, 4],
  },
  {
    id: "low",
    label: "Low hero",
    look: { TIME: 1.2, SMOOTHNESS: 60, "LAST HIT": -1, "CAMERA DIRECTION": false, GROUNDED: true, "HORIZONTAL ONLY": false },
    from: [-50, 6.6, 1.3],
    to: [-34, 6.2, 1.8],
  },
  {
    id: "hold",
    label: "Hold frame",
    look: { TIME: 1, SMOOTHNESS: 40, "LAST HIT": -1, "CAMERA DIRECTION": false, GROUNDED: false, "HORIZONTAL ONLY": false },
    from: [22, 8.2, 3.6],
    to: [22, 8.2, 3.6],
  },
];

interface Shot {
  id: number;
  presetId: string;
  time: number;
  smoothness: number;
  lastHit: number;
  cameraDirection: boolean;
  grounded: boolean;
  horizontalOnly: boolean;
  from: Pose;
  to: Pose;
}

let nextId = 1;
function shotFromPreset(p: Preset): Shot {
  return {
    id: nextId++,
    presetId: p.id,
    time: p.look.TIME,
    smoothness: p.look.SMOOTHNESS,
    lastHit: p.look["LAST HIT"],
    cameraDirection: p.look["CAMERA DIRECTION"],
    grounded: p.look.GROUNDED,
    horizontalOnly: p.look["HORIZONTAL ONLY"],
    from: [...p.from] as Pose,
    to: [...p.to] as Pose,
  };
}

function shotDuration(s: Shot): number {
  return Math.max(0.1, s.time);
}

function totalDuration(shots: Shot[]): number {
  return shots.reduce((sum, s) => sum + shotDuration(s), 0);
}

/** Camera pose for the cutscene timeline — hard cuts between shots,
 *  smoothness-driven ease inside a shot (higher = snappier). */
function cameraPose(shots: Shot[], t: number): Pose {
  if (!shots.length) return [0, 6.5, 12];
  let acc = 0;
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const dur = shotDuration(s);
    if (t < acc + dur || i === shots.length - 1) {
      const p = Math.max(0, Math.min(1, (t - acc) / dur));
      const sn = Math.max(0.1, Math.min(1, s.smoothness / 200));
      const e = 1 - Math.pow(1 - p, 1 + 4 * sn);
      const az = ((s.from[0] + (s.to[0] - s.from[0]) * e) * Math.PI) / 180;
      const dist = s.from[1] + (s.to[1] - s.from[1]) * e;
      const h = s.from[2] + (s.to[2] - s.from[2]) * e;
      return [Math.sin(az) * dist, h, Math.cos(az) * dist];
    }
    acc += dur;
  }
  return [0, 6.5, 12];
}

const LOOK_AT: [number, number, number] = [0, 1.7, 1.6];

function ShotCamera({ shots, time }: { shots: Shot[]; time: number }) {
  useFrame(({ camera }) => {
    const [x, y, z] = cameraPose(shots, time);
    camera.position.set(x, y, z);
    camera.lookAt(LOOK_AT[0], LOOK_AT[1], LOOK_AT[2]);
  });
  return null;
}

/** Static fighter silhouette + training dummy (no sim events here). */
function Stage({ shots, time }: { shots: Shot[]; time: number }) {
  const breath = Math.sin(time * 2.4) * 0.03;
  return (
    <>
      <color attach="background" args={["#07090c"]} />
      <fog attach="fog" args={["#07090c", 22, 52]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 10, 4]} intensity={1.3} />
      <pointLight position={[-4, 4, -3]} intensity={10} color="#38bdf8" />
      <Grid
        args={[44, 44]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#17202b"
        sectionSize={5}
        sectionThickness={0.6}
        sectionColor="#293545"
        fadeDistance={34}
        infiniteGrid
        position-y={0}
      />
      {/* fighter */}
      <group>
        <mesh position={[0, 3.62 + breath, 0]}>
          <sphereGeometry args={[0.5, 24, 18]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
        <mesh position={[0, 3.66 + breath, 0.28]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.86, 0.3, 0.5]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.42 + breath, 0]}>
          <boxGeometry args={[1.25, 1.6, 0.72]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[-0.87, 3.0 + breath, 0]} rotation={[0.15, 0, 0.08]}>
          <boxGeometry args={[0.42, 1.5, 0.42]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0.87, 3.0 + breath, 0]} rotation={[0.15, 0, -0.08]}>
          <boxGeometry args={[0.42, 1.5, 0.42]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[-0.33, 0.85, 0]}>
          <boxGeometry args={[0.46, 1.7, 0.46]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0.33, 0.85, 0]}>
          <boxGeometry args={[0.46, 1.7, 0.46]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>
      {/* target dummy */}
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
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} />
        </mesh>
      </group>
      <ShotCamera shots={shots} time={time} />
    </>
  );
}

export default function CutsceneMaker({ skillName, branchName, onInsert }: Props) {
  const [shots, setShots] = useState<Shot[]>([]);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [barPct, setBarPct] = useState(11);
  const [barsPinned, setBarsPinned] = useState(true);
  const [flash, setFlash] = useState("");
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const duration = Math.max(totalDuration(shots), 0.001);

  // restart when the shot list changes shape
  useEffect(() => {
    setTime(0);
    setPlaying(false);
  }, [shots]);

  // transport loop (same contract as Viewport3D)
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

  const notify = (msg: string) => {
    setFlash(msg);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(""), 3000);
  };

  const addShot = (presetId: string) => {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setShots((prev) => [...prev, shotFromPreset(p)]);
  };

  const patchShot = (id: number, patch: Partial<Shot>) => {
    setShots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const moveShot = (index: number, dir: -1 | 1) => {
    setShots((prev) => {
      const j = index + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  };

  const removeShot = (id: number) => setShots((prev) => prev.filter((s) => s.id !== id));

  const shotNodes = (s: Shot): Block[] => [
    {
      K_NAME: "LOOK",
      TIME: s.time,
      SMOOTHNESS: s.smoothness,
      "HORIZONTAL ONLY": s.horizontalOnly,
      "LAST HIT": s.lastHit,
      "CAMERA DIRECTION": s.cameraDirection,
      GROUNDED: s.grounded,
      "RELATIVE FROM BRANCH": false,
    },
    { K_NAME: "WAIT", TIME: s.time },
  ];

  // The full in-game cutscene package: black wash + texture-pinned letterbox
  // bars + FOV punch/restore around the LOOK shots. The bars MUST carry a
  // TEXTURE — Billboard/Overlay render a decal texture and spawn nothing
  // without one (the preview's DOM bars alone never reached the game).
  const cutsceneNodes = (): Block[] => {
    if (!shots.length) return [];
    const total = Math.max(totalDuration(shots), 0.8);
    const barSize = Math.max(2, barPct / 2);
    const bar = (pos: string, altPos: string): Block => ({
      K_NAME: "VISUAL",
      EFFECT: "Billboard",
      COLOR: "0, 0, 0",
      "ALT COLOR": "0, 0, 0",
      TIME: total,
      OPACITY: 0,
      "ALT OPACITY": 100,
      SIZE: barSize,
      "BODY PART": "HumanoidRootPart",
      "LAST HIT": -1,
      POSITION: pos,
      "ALT POSITION": altPos,
      TEXTURE: LETTERBOX_TEXTURE,
      "VISUAL TAG": "letterbox",
    });
    const fov = (amount: number, time: number): Block => ({
      K_NAME: "VISUAL",
      EFFECT: "Field of View",
      AMOUNT: amount,
      TIME: time,
      OPACITY: 0,
      "ALT OPACITY": 0,
      SIZE: 1,
      "BODY PART": "HumanoidRootPart",
      "LAST HIT": -1,
    });
    return [
      {
        K_NAME: "VISUAL",
        EFFECT: "Screen Color",
        COLOR: "0, 0, 0",
        "ALT COLOR": "0, 0, 0",
        TIME: total,
        OPACITY: 0.85,
        "ALT OPACITY": 0,
        SIZE: 1,
        "BODY PART": "HumanoidRootPart",
        "LAST HIT": -1,
      },
      bar("0, 3, -1", "0, -6, -1"),
      bar("0, -3, -1", "0, 6, -1"),
      fov(12, 0.35),
      {
        K_NAME: "SFX",
        ID: 3778609188,
        SPEED: 1,
        VOLUME: 2,
        END: 5,
        START: 0,
        "FADE IN": 0,
        "FADE OUT": 0,
        CANCEL: false,
        GLOBAL: true,
        "CLIENT SIDED": false,
      },
      ...shots.flatMap(shotNodes),
      fov(0, 0.3),
    ];
  };

  const emit = () => {
    if (!shots.length) return;
    const nodes = cutsceneNodes();
    onInsert(nodes);
    notify(`Inserted ${nodes.length} nodes (${shots.length} shot${shots.length > 1 ? "s" : ""} + letterbox wash/bars/FOV) → ${skillName}${branchName ? ` › ${branchName}` : " › line"}`);
  };

  const copyNodes = async () => {
    if (!shots.length) return;
    const payload = JSON.stringify(cutsceneNodes(), null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      notify("LOOK + WAIT nodes copied as JSON");
      return;
    } catch {
      /* permissions policy may block the async clipboard API — legacy fallback */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = payload;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      notify(ok ? "LOOK + WAIT nodes copied as JSON" : "Clipboard unavailable — use Insert instead");
    } catch {
      notify("Clipboard unavailable — use Insert instead");
    }
  };

  const barsOn = barsPinned || playing || time > 0;

  return (
    <div className="cutscene-wrap col-body">
      <div className="cutscene-stage">
        <Canvas dpr={[1, 2]} camera={{ position: [0, 6.5, 12], fov: 42 }} gl={{ antialias: true }}>
          <Stage shots={shots} time={time} />
        </Canvas>
        {/* black top/bottom letterbox bars */}
        <div className="letterbox top" style={{ height: barsOn ? `${barPct}%` : 0 }} />
        <div className="letterbox bottom" style={{ height: barsOn ? `${barPct}%` : 0 }} />
        <div className="v3d-hint">
          {shots.length ? `${shots.length} shot${shots.length > 1 ? "s" : ""} · ${duration.toFixed(1)}s` : "add shots below"}
        </div>
      </div>

      <div className="transport">
        <button
          className="btn small"
          disabled={!shots.length}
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
        <button
          className={`btn small ${barsPinned ? "primary" : ""}`}
          onClick={() => setBarsPinned((v) => !v)}
          title="Pin the letterbox bars"
        >
          🎞 bars
        </button>
        <label className="field" style={{ marginBottom: 0, whiteSpace: "nowrap" }}>
          {barPct}%
        </label>
        <input
          type="range"
          min={5}
          max={24}
          step={1}
          value={barPct}
          onChange={(e) => setBarPct(Number(e.target.value))}
          title="Letterbox bar height"
          style={{ width: 72 }}
        />
      </div>

      <label className="field">Add shot</label>
      <div className="cutscene-presets">
        {PRESETS.map((p) => (
          <button key={p.id} className="btn small" onClick={() => addShot(p.id)} title={`LOOK ${p.look.TIME}s · smooth ${p.look.SMOOTHNESS}`}>
            + {p.label}
          </button>
        ))}
      </div>

      {shots.length > 0 && (
        <table className="evtable cutscene-shots">
          <thead>
            <tr>
              <th>#</th>
              <th>shot</th>
              <th>time</th>
              <th>smooth</th>
              <th>flags</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shots.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>
                  <select
                    value={s.presetId}
                    onChange={(e) => {
                      const p = PRESETS.find((x) => x.id === e.target.value);
                      if (!p) return;
                      patchShot(s.id, {
                        presetId: p.id,
                        time: p.look.TIME,
                        smoothness: p.look.SMOOTHNESS,
                        lastHit: p.look["LAST HIT"],
                        cameraDirection: p.look["CAMERA DIRECTION"],
                        grounded: p.look.GROUNDED,
                        horizontalOnly: p.look["HORIZONTAL ONLY"],
                        from: [...p.from] as Pose,
                        to: [...p.to] as Pose,
                      });
                    }}
                  >
                    {PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    min={0.1}
                    max={10}
                    step={0.1}
                    value={s.time}
                    onChange={(e) => patchShot(s.id, { time: Math.max(0.1, parseFloat(e.target.value) || 0.1) })}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    step={5}
                    value={s.smoothness}
                    onChange={(e) => patchShot(s.id, { smoothness: Math.max(1, parseFloat(e.target.value) || 40) })}
                  />
                </td>
                <td className="hint" style={{ whiteSpace: "nowrap" }}>
                  {s.cameraDirection ? "CD " : ""}
                  {s.grounded ? "GR " : ""}
                  {s.horizontalOnly ? "HO " : ""}
                  {s.lastHit !== -1 ? `LH${s.lastHit}` : ""}
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn small ghost" onClick={() => moveShot(i, -1)} title="Move up">
                    ↑
                  </button>
                  <button className="btn small ghost" onClick={() => moveShot(i, 1)} title="Move down">
                    ↓
                  </button>
                  <button className="btn small ghost" onClick={() => removeShot(s.id)} title="Remove">
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="code-actions" style={{ paddingTop: 10 }}>
        <button className="btn small primary" onClick={emit} disabled={!shots.length}>
          ⤓ Insert LOOKs into {skillName}
          {branchName ? ` › ${branchName}` : ""}
        </button>
        <button className="btn small" onClick={copyNodes} disabled={!shots.length}>
          ⧉ Copy nodes
        </button>
      </div>
      {flash && <div className="code-status good">{flash}</div>}
      <div className="hint" style={{ marginTop: 6 }}>
        Each shot emits <code>LOOK</code> + <code>WAIT</code> (the tween spans, the wait sequences it), wrapped in the
        real cutscene package: a black <code>Screen Color</code> wash, texture-pinned <code>Billboard</code> letterbox
        bars at the <b>🎞 bars %</b> height, a <code>Field of View</code> punch + restore, and a global whoosh — so the
        bars you preview are the bars the game spawns. Camera paths are a preview approximation — emitted fields are
        the real LOOK keys. Pair a high-smoothness shot with <code>VELO 0,1,75</code> + Track for the wiki flight
        recipe.
      </div>
      {!shots.length && (
        <div className="hint" style={{ marginTop: 4 }}>
          Start with <b>Behind push</b> or <b>Dolly in</b> — reorder with ↑↓, then Insert appends to the end of the
          active timeline.
        </div>
      )}
    </div>
  );
}
