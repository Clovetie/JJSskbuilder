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

/** The game's HITBOX `ATTACK TYPE` values (counters key off these — an
 *  invalid value silently breaks counter interactions). Verified against
 *  pythonshenanigans' AttackType literal and tuke10's node reference. */
export const ATTACK_TYPES = ["Melee", "Bullet", "Explosion", "Swarm", "Domain"] as const;

/** Ease styles accepted by VISUAL EASING STYLE (game schema EASING_STYLES). */
export const EASING_STYLES = ["Linear", "Sine", "Quad", "Cubic", "Quart", "Quint", "Exponential", "Circular", "Back", "Bounce", "Elastic"] as const;

/** Ease directions accepted by VISUAL EASING DIRECTION (game schema EASING_DIRECTIONS). */
export const EASING_DIRECTIONS = ["In", "Out", "InOut"] as const;

/** All 47 native VISUAL effect names — the complete in-game picker list.
 *  Cross-verified: pythonshenanigans' `Effects` literal (47) × tuke10's
 *  picker transcription. EFFECT is case-sensitive; a misspelled name
 *  silently spawns nothing. There is NO "Explosion"/"Spark"/"Aura" —
 *  use Burst/Sparks/Circle Glow instead. */
export const VISUAL_EFFECTS: string[] = [
  "Cancel",
  "Overlay",
  "Shake Light",
  "Clash",
  "Melee Trail",
  "Beams",
  "Wind Streak",
  "Star",
  "Mesh",
  "Light",
  "Billboard",
  "Wind Expand",
  "360 Wind",
  "Whirl Slash",
  "Camera",
  "Beam",
  "Circle Glow",
  "Flames",
  "Distortion",
  "Star Outline",
  "Afterimage2",
  "Field of View",
  "Cleave",
  "Cylinder",
  "Black Flash",
  "Energy Sparks",
  "Blood",
  "Cursed Energy",
  "Block",
  "Ring",
  "Sparks",
  "Mass Hit",
  "Burst",
  "Wedge",
  "Shake Heavy",
  "Slash",
  "Dismantle",
  "Afterimage",
  "Rough Energy",
  "Screen Color",
  "Sphere",
  // Game export evidence (AuthorJJS export ships it); the outdated fandom
  // effect list predates it — kept so real codes don't warn.
  "Strong Lightning",
  "Weak Lightning",
  "Wind Ring",
  "Shine",
  "Shake Medium",
  "Visibility",
  "Glow",
];

/** Signature RGB palettes from community guides — paste straight into
 *  COLOR / ALT COLOR ("r, g, b", 0–255 each). */
export const VISUAL_RGB: { name: string; rgb: string; use: string }[] = [
  { name: "Black Flash crimson", rgb: "220, 20, 40", use: "Black Flash / impact frames" },
  { name: "Lapse Blue", rgb: "40, 160, 255", use: "Gojo / ice / pull effects" },
  { name: "Hollow Purple", rgb: "168, 85, 247", use: "cursed-energy orbs" },
  { name: "Jackpot emerald", rgb: "34, 211, 128", use: "Hakari / heal / luck" },
  { name: "Ember orange", rgb: "255, 120, 40", use: "fire / flame kits" },
  { name: "Frost cyan", rgb: "180, 230, 255", use: "ice / freeze kits" },
  { name: "Storm yellow", rgb: "255, 235, 120", use: "lightning / speed kits" },
];

/** Full STATE list from the game's Skill Builder (fandom Build Mode/Skill
 *  Builder page, State node): the first block are applied states, the last
 *  three are check-only conditions (their Value is a condition, not a
 *  duration — Character's Value is a character name, e.g. "Vessel"). */
export const STATES = [
  // applied states
  "Cancel", "Stun", "IFrame", "NoM1", "NoSprint", "NoJump", "NoDash",
  "NoBlock", "NoParkour", "NoMass", "NoDeath", "DisableChase", "Block",
  "DirectionLock", "SpeedMultiplier", "JumpMultiplier", "DamageMultiplier",
  "HealthMultiplier", "KnockbackMultiplier", "Scale",
  "CameraMaxZoomDistance", "Wakeup", "Projection", "Bleed", "LastHit",
  // check-only conditions
  "InSkill", "Ragdoll", "Character",
];



/** Texture ID pinned on letterbox Billboard/Overlay bars. Billboard and
 *  Overlay render a decal TEXTURE — with no TEXTURE they spawn nothing
 *  (community tutorial + BuilderFX), which is exactly why the first ult
 *  cutscene's bars were invisible in-game while its Screen Color wash
 *  (texture-free) worked. This is the community "Yuji Domain /
 *  Domain / Overlay" texture from jjsbuilder.com/jjs-image-ids; tinted
 *  COLOR 0,0,0 it renders as a solid black bar regardless of the art.
 *  Swap for any solid decal TEXTURE ID if it ever goes blank. */
export const LETTERBOX_TEXTURE = 82115534448774;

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
 *  ANIM_USE[0] = ordinal of the animation's origin character (oldest → newest).
 *  Impact-frame timestamps verified against tuke10.github.io's animation
 *  index (set = character order Gojo=1, Yuji=2, Hakari=3, …). For the full
 *  515-entry catalog with Roblox asset IDs, see ANIM_CATALOG below. */
export const ANIMS: { use: [number, number]; preview: [number, number]; note: string }[] = [
  // Gojo (set 1)
  { use: [1, 5], preview: [1.49, 5.04], note: "Rapid Punches barrage window (spin kick precedes at 0–1.14)" },
  { use: [1, 5], preview: [6, 6.69], note: "Rapid Punches finisher punch" },
  { use: [1, 10], preview: [0, 1.33], note: "Twofold Kick — full duration" },
  { use: [1, 13], preview: [0, 0.33], note: "Default M1 melee swing (sets 1,13–16 all ≈0.33s)" },
  { use: [1, 17], preview: [0, 0.33], note: "Default melee up (launcher)" },
  { use: [1, 18], preview: [0, 0.5], note: "Default melee down (axe kick)" },
  { use: [1, 19], preview: [0, 1.5], note: "Default chase / front dash" },
  // Yuji (set 2)
  { use: [2, 1], preview: [0, 1.14], note: "Cursed Strikes dash opener (barrage 1.8–4.01)" },
  { use: [2, 3], preview: [0, 0.8], note: "Crushing Blow initial slam (suplex finisher 2.88–4.73)" },
  { use: [2, 8], preview: [0, 0.99], note: "Manji Kick counter stance (kick starts 1.09)" },
  { use: [2, 20], preview: [0, 0.33], note: "Yuji M1 melee (sets 2,20–23)" },
  // Hakari (set 3)
  { use: [3, 2], preview: [0, 0.88], note: "Energy Surge leaping right hook" },
  { use: [3, 3], preview: [3.95, 5.36], note: "Fever Breaker axe kick window" },
  { use: [3, 10], preview: [0, 1.16], note: "Rough Energy wind-up uppercut" },
  // Later sets (Brute Force / Dreams)
  { use: [8, 2], preview: [0, 1.13], note: "Brute Force big right hook" },
  { use: [8, 5], preview: [0, 1.04], note: "Dreams 3-punch combo" },
  // Generic fallbacks
  { use: [1, 0], preview: [0, 0.4], note: "Generic windup" },
  { use: [1, 1], preview: [0, 0.6], note: "Gojo.HollowPurple — big purple blast cast (game ANIM_SETS truth; NOT a generic follow-through)" },
];

/** Full animation catalog (515 native IDs, searchable, with ANIM_USE
 *  coordinates + Roblox asset IDs). Not bundled — fetch when you need a
 *  specific character's moves. */
export const ANIM_CATALOG = {
  url: "https://jjsskillbuilder.com/animation-ids",
  count: 515,
  timestamps: "https://tuke10.github.io/",
};
