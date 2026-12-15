# 02 — The `KLUv/...` Moveset Code Format

Every custom character JJS exports is a **single text string** starting with `KLUv/`. It is the only interchange format between the game, browser editors, and agents.

## Encoding pipeline

```
JSON (Lua-table shaped)
  ── zstd compress (standard Zstandard frame, typically single-segment) ──► binary
  ── base64 encode ──► "KLUv/..." string
```

- The four characters `KLUv` are simply base64 of the Zstandard magic bytes `28 B5 2F FD` — every valid code starts with them (the 5th character `/` continues the same base64 stream; **do not strip the prefix** before decoding).
- Decoding: `base64decode(full string)` → `zstd-decompress` → JSON.
- Encoding: JSON → `zstd-compress` → `base64` → prefix comes out naturally.
- One missing/extra character anywhere breaks the import — always use a proper copy button.

## Outer JSON schema

The decompressed JSON is an **array of skill entries**:

```jsonc
[
  {
    "NAME": "Attack",          // display name of the slot
    "K_NAME": "SKILL",         // slot type: SKILL | SPECIAL | AWAKENING | MELEE | CHASE
    "KEY": 1,                  // key slot (skills 1..8); absent for some slot types
    "COOLDOWN": 5,             // seconds
    "ADD": false,              // whether the slot adds to (rather than replaces) the base move
    "DATA": "{\"Line\":[...],\"Req\":[],\"Prop\":[]}"   // ← a JSON *string*, not an object
  },
  { "NAME": "Quick Swap", "K_NAME": "SPECIAL", "DATA": "{...}" },
  { "NAME": "", "K_NAME": "AWAKENING", "DURATION": 0, "DELAY": 0, "DATA": "{...}" }
]
```

### `DATA` — the skill body (stringified JSON)

```jsonc
{
  "Line": [ /* ordered blocks, fire top-down */ ],
  "Req":  [ /* start conditions  */ ],
  "Prop": [ /* misc properties   */ ]
}
```

Each block inside `Line` carries its node kind in **`K_NAME`** plus its fields:

```jsonc
{ "K_NAME": "WAIT",   "TIME": 0.56 },
{ "K_NAME": "ANIM",   "ANIM_USE": [1, 5], "PREVIEW": [0, 0.5606122289385115] },
{ "K_NAME": "HITBOX", "SIZE": "6, 6, 4", "POSITION": "0, 0, 3", "DAMAGE": 5 },
{ "K_NAME": "VISUAL", "EFFECT": "Black Flash", "COLOR": "255, 0, 0", "ALT COLOR": "255, 0, 0", "TIME": 3, "LAST HIT": 0.5 },
{ "K_NAME": "SFX",    "ID": 138158731526545, "VOLUME": 1, "CANCEL": true },
{ "K_NAME": "VELO",   "FORCE": "0, 32, 8", "TIME": 0.2 }
```

Real-world example (abridged) decoded from a community character:

```json
{"NAME":"Attack","K_NAME":"SKILL","KEY":1,"COOLDOWN":5,"ADD":false,
 "DATA":"{\"Line\":[
   {\"K_NAME\":\"SFX\",\"ID\":138158731526545},
   {\"PREVIEW\":[0,0.5606122289385115],\"K_NAME\":\"ANIM\",\"ANIM_USE\":[1,5]},
   {\"TIME\":0.56,\"K_NAME\":\"WAIT\"},
   {\"SIZE\":\"6, 6, 4\",\"PREVIEW\":[0,15],\"POSITION\":\"0, 0, 3\",\"DAMAGE\":5,\"K_NAME\":\"HITBOX\"},
   {\"ALT COLOR\":\"255, 0, 0\",\"COLOR\":\"255, 0, 0\",\"TIME\":3,\"K_NAME\":\"VISUAL\",\"LAST HIT\":0.5,\"EFFECT\":\"Black Flash\"}
 ],\"Req\":[],\"Prop\":[]}"}
```

## Roblox Lua-table encoder quirks

The JSON is produced by Roblox's Lua-table serializer. When re-encoding you must reproduce these quirks or the game may reject the code:

| Quirk | Detail |
| --- | --- |
| **Empty tables are `[]`** | `Req`/`Prop` with nothing in them serialize as `[]` even where an object belongs. |
| **`"forever"` = `1e38`** | Fields that can mean "forever" encode as `1e38`. |
| **Float formatting** | Some floats print with **17 significant digits** (e.g. `0.5606122289385115`) — preserve original formatting for byte-stable round-trips. |
| **Key order** | Lua tables serialize in a specific order; preserve key order when you didn't change the value. |
| **`DATA` is a string** | The skill body is a *stringified* JSON document nested inside the outer JSON. Two levels of escaping. |
| **Unknown fields pass through** | New game updates add fields; editors must keep fields they don't understand. |

## Round-trip rules (for tools)

1. Decode → edit only the fields you mean to touch → re-encode.
2. Preserve unknown `K_NAME`s and unknown fields verbatim.
3. Preserve key order and number formatting where possible.
4. Verify: `base64(zstd(encode(decode(code))))` parses and — ideally — equals the original bytes when nothing changed.
5. Never "fix" a `K_NAME` spelling: `VELO`, `HITCNCL`, `SETMELEE`, `EVGIB` etc. are the true identifiers.

## In-game import

Free private server → **M** (Build Mode) → Moveset/Character block → **Import** → paste the **entire** `KLUv/...` string → confirm. Codes work only where Build Mode permissions exist (private servers / custom modes). On mobile/console, very long codes can hit clipboard limits — trim unused slots in an editor first.

## Decoding checklist for validators

1. String starts with `KLUv/` (case-sensitive).
2. base64 decodes; first bytes = `28 B5 2F FD`.
3. zstd decompresses to UTF-8 JSON (else: truncated/corrupted code — the most common paste error).
4. Top level is an array; each entry has `K_NAME` + `DATA`.
5. Each `DATA` parses; `Line` is an array of blocks with known `K_NAME`s.
6. Semantic checks: keys unique, branch targets exist, hitboxes have damage, waits ≥ 0.05 s…
