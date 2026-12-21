# 05 — Starter Recipes

Four beginner builds compiled from community guides. They ship as **presets** in JJS Skill Studio (`GET /api/presets`) so humans and agents can load, preview, test, and remix them. Cooldowns/damage are balanced suggestions, not game constants.

## 1. Custom M1 4-Hit & Downslam (1.5–6 s CD)

Snappy 4-hit melee chain with pitch-varied swings and an aerial downslam ender.

1. **Skill 1**: `SFX` (M1 swing `4571259077`) → `WAIT 0.12` → `HITBOX` (size `5, 5, 5`, damage `3.5`, stun `0.45`) → `SFX` (M1 hit `8595975878`).
2. **Hits 2 & 3**: vary SFX `SPEED` to `0.9` / `1.2` (pitch illusion) and add a light forward `VELO (0, 0, 20)` lunge.
3. **Downslam slot**: `AIR` requirement (`FLIP: false`), downward `VELO (0, -30, 12)`, break SFX `3778609188`.

## 2. Black Flash (16 s CD)

Iconic delayed impact snap: deliberate windup, then crimson slash + heavy hit.

1. Gap-closer: `STATE` (SpeedMultiplier `1.75` for `0.7 s`) + dash SFX `4909206080`.
2. Black Flash slot: `WAIT 0.28` windup → `HITBOX` size `7, 7, 8`, damage `16`, stun `1.4`.
3. On the hit frame: impact SFX `91186117342` + `VISUAL` (Slash, RGB `220, 20, 40`), `LAST HIT` for confirmation.

## 3. Counter Riposte (14 s CD)

Native `COUNTER` negates enemy melee and triggers a punishing follow-up.

1. Stance audio: block SFX `4306994267`.
2. `COUNTER`: `ATTACK TYPE2 = Melee`, `TIME = 0.85`, `STUN = 1.3`, `CANCEL ENEMY = true`, branch → `Riposte`.
3. Branch `Riposte`: `WAIT 0.2` → wide `8, 6, 8` riposte HITBOX (12 dmg) + metal hit SFX `9125669515`.

## 4. Air Variant Launcher → Sky Spike (9–11 s CD)

Grounded launcher into an air-only conditional slam.

1. **Skill 1 (Uppercut)**: `VELO (0, 32, 8)` → `WAIT 0.14` → tall `6, 8, 6` HITBOX.
2. **Skill 2 (Sky Spike)**: `AIR` requirement (`FLIP = false`) so it only fires airborne.
3. Sky Spike: steep `VELO (0, -40, 14)` → `HITBOX` (explosion, `9, 9, 9`) + break SFX `3778609188`.

## Universal tips woven into the recipes

- Timing bands: quick moves 0.1–0.25 s waits, heavy moves 0.3–0.5 s.
- Stun ≥ time until your next hitbox.
- Verify branch labels character-for-character.
- Build one working move first; polish (sounds, visuals) after the hit lands.
- If the move fails in-game: strip visuals → confirm hitbox → re-add layers.
