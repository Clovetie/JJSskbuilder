// Curated game data subsets for JJS Skill Studio.
// Not exhaustive — these are the values our research confirmed. Extend as you
// verify more IDs in-game. Sources: docs/research/SOURCES.md.

export interface SoundId {
  id: number;
  name: string;
  category: "Attack" | "Impact" | "Movement" | "Special" | "Block" | "Kill";
}

/** Community-verified sound IDs (dead IDs are the #1 builder complaint). */
export const SOUND_IDS: SoundId[] = [
  { id: 4571259077, name: "M1 Swing", category: "Attack" },
  { id: 8595975878, name: "M1 Hit", category: "Attack" },
  { id: 8595975458, name: "M1 Hit (alt / pitch variant)", category: "Attack" },
  { id: 12764933067, name: "Black Flash Hit", category: "Attack" },
  { id: 91186117342, name: "Impact 1", category: "Impact" },
  { id: 9125669515, name: "Metal Hit", category: "Impact" },
  { id: 7093763783, name: "Ground Impact", category: "Impact" },
  { id: 3778609188, name: "Break", category: "Impact" },
  { id: 4909206080, name: "Dash", category: "Movement" },
  { id: 4306994267, name: "Block / Parry Stance", category: "Block" },
  { id: 3059775781, name: "Domain Open", category: "Special" },
  { id: 3059775624, name: "Red Explode", category: "Special" },
  { id: 411286671, name: "Lapse Blue Pull", category: "Special" },
  { id: 138158731526545, name: "Community example SFX", category: "Attack" },
];

/** Native VISUAL effect names seen in community exports (game ships 47). */
export const VISUAL_EFFECTS: string[] = [
  "Black Flash",
  "Slash",
  "Glow",
  "Explosion",
  "Spark",
  "Smoke",
  "Aura",
  "Ring",
  "Blood",
  "Lightning",
  "Wind",
  "Shockwave",
];

export const STATES = ["IFrame", "SpeedMultiplier", "Stun", "NoDash", "NoBlock", "NoM1"];

export const ATTACK_TYPES = ["Melee", "Explosion", "Domain", "Projectile"];

/** Base characters used as the root of a moveset. */
export const BASES = [
  "Honored One (Gojo)",
  "Vessel (Yuji)",
  "King of Curses (Sukuna)",
  "Perfection (Mahito)",
  "Ten Shadows (Megumi)",
  "Hired Killer (Toji)",
  "Blood Manipulator (Choso)",
  "Thunder God (Kashimo)",
  "Restless Gambler (Hakari)",
  "Switcher (Todo)",
  "Cursed Child (Yuta)",
  "Heavenly Restricted",
  "True Cannon (Mechamaru)",
  "Custom / Any",
];

/** Sample animations: [set, index] + preview window (seconds).
 *  ANIM_USE[0] = ordinal of the animation's origin character (oldest → newest). */
export const ANIMS: { use: [number, number]; preview: [number, number]; note: string }[] = [
  { use: [1, 5], preview: [0, 0.56], note: "Basic strike (community example)" },
  { use: [1, 5], preview: [3.95, 5.36], note: "Fever Breaker Axe Kick window" },
  { use: [1, 0], preview: [0, 0.4], note: "Generic windup" },
  { use: [1, 1], preview: [0, 0.6], note: "Generic hit follow-through" },
];
