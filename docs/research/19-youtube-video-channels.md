# 19 — YouTube & video channels: where JJS moveset codes actually live

A research pass over the video side of the JJS moveset ecosystem (user-directed,
2026-12-15): showcase videos, tutorial channels, and how creators distribute
`KLUv/…` codes *outside* the jjsbuilder.com hub. The hub (docs 18, 267 kits)
is one channel; video platforms are at least as big, but their codes are
gated, hosted elsewhere, or simply unfetchable — this doc records the
patterns, the fetch recipe and its limits, the inventory examined, and the
leads that fell out.

## 1. Fetch recipe & limits (what `fetch_page` can do on YouTube)

- **Works:** `https://www.youtube.com/watch?v=…` returns title, channel
  (`@handle`), upload date, length, views/likes, the full description block,
  and — when YouTube exposes it — a text transcript. Enough to read
  "Code at 100 likes or 1,000 views", Google-Doc links, Discord invites and
  Workshop names.
- **Not returned:** comments and pinned comments — *exactly where gated
  codes usually land*. A goal-gated code is therefore unreachable by fetch
  even after the goal is met.
- **`docs.google.com` → HTTP 500** for both `/export?format=txt` and
  `/edit` (tested on Dot's Ryu doc `1RXUfwmRtHHj…`): Google-Doc-hosted codes
  are unreadable from this sandbox. One author was seen offering an
  Evernote mirror as fallback (`share.evernote.com/note/…`) — mirrors like
  that are the workaround.
- **Terminated videos → HTTP 401** ("account associated with this video has
  been terminated"); only the search-engine snippet survives, and it
  truncates a `KLUv/` string to ~40 chars — never decodable.
- **Transcripts, when returned at all, can be polluted** —
  `hFw-Lve2SbQ` came back as 187 chunks starting with raw
  `window.WIZ_global_data` page JS before any speech; the
  description's own timecodes were the usable roster instead.
- **`web_search` indexes description text** — useful to confirm a code
  exists and recover its prefix (recipe: search the video id or the code
  fragment), but snippets truncate long strings; treat them as lead
  evidence, not payloads.
- **Adjacent, also unfetchable in practice:** `discord.gg` invites
  (several creators funnel codes through Discord), TikTok
  (`pastebin.com/raw/…` and Google-Doc links appear in descriptions —
  pastebin raw *is* plain text and would fetch if linked directly).

## 2. Six code-distribution patterns seen on video

1. **Like/view-gated release** — "Code at 100 likes or 1,000 views"
   (Skeptical's Meguna, goal met: 131 likes / 8,030 views) and
   "Code: 1k like or 10k views" (Megumi Fushiguro, goal *not* met:
   311 / 6,981). The code then appears in a comment or an updated
   description — comments being unfetchable, these stay lead-only.
   Fizzify's Freestyle Kashimo (`hFw-Lve2SbQ`) adds a third gate —
   "4000 likes Import Code" — at 1,428 likes at fetch (unmet).
2. **Google-Doc-hosted code** — the dominant pattern for longer kits:
   imjustadothehe publishes *both* his kits this way (Dot's Ryu
   `1RXUfwmRtHHj…`, Dot's Sukuna `1EYC6jaLCUe2…`), plus a Shibuya-Sukuna
   Short (`1pDne5WIdshSC…`) and an `m1 preset` Short (`2PACX-1vTaIT…`).
   0sugars' "CODE IN DESC" titles belong here too: the one fetched (`IwjcGKGIBWs`) links the particle code
   as Google Doc `12zNYVZHjJUw-Uds6uS26_vZQddzGKYUUkHpLKWFgH_E` (particles credited *zlayx*, @ZlayxJJS).
   Docs are HTTP 500 here — see §1.
3. **Discord-gated** — "Join my Discord server for free codes, moveset
   templates, and leaks" (imjustadothehe's `discord.gg/G6usjn5rpR`,
   several TikToks). Out of scope for page fetch.
4. **Inline `KLUv/` in the description** — rare and the only
   directly-decodable pattern; the one example found
   (`Pm-pOrD-vqY`, "How to Import Custom Characters in JJS") has since been
   **terminated**, leaving only a 40-char indexed prefix
   (`KLUv/WA5RB1CADpMSA4q4GqqPE6vb0N90yTchRVse…`).
5. **Workshop name instead of a code** — the Megumi showcase gives
   `Workshop Name: Megumi Base Only (Gabfr JJk Parody)`; Workshop
   distribution is in-game, not `KLUv` (docs 10).
6. **The hub re-hosts what videos gate** — jjsbuilder detail pages carry
   `Credit @… / Source 📺 YouTube` and publish the **full code on-page**
   (see §3). Where a video gates a code, check whether the hub already
   mirrors it: the site's own `/builds/` page embeds tutorial videos
   (Popzzyy `lCo8f4_yEjs`, `wCRl6Ekn7mk`, `1WbNk-lLyXw`, `oP2chO50b6U`)
   and defers codes to its IDs/codes pages.

## 3. YouTube-sourced kits already on the hub (new leads)

Discovered by searching for `Source: YouTube` kit pages — full pages exist
on jjsbuilder.com and are hub-capture candidates (docs 18's recipe):

| Hub slug | Theme / base | Credit | Updated | Notes |
|---|---|---|---|---|
| `spider-man-jjs-moveset-code` | Spider-Man / Vessel | @Will The Conqueror | 2026-09-29 | custom M1s, Web Swing, Spider Sense, Web Shooters, Web Trap, "No Holding Back" awakening; video demonstration credited — **decoded as docs 18 §22 (Kit U)** |
| `particle-vfx-library` | Vessel (library) | @Omori | 2026-09-13 | reusable particle/VFX building blocks — same merge-in library pattern as Kenjaku (§2) / CorvusYT (§8) — **decoded as docs 18 §23 (Kit V)**; source video resolves the author as *fervente aka omori* |
| `high-quality-yuta-okkotsu-moveset` | Yuka (page-titled) / Vessel | (YouTube source) | 2026-05-05 | "high quality version" kit — **decoded as docs 18 §24 (Kit W)**; code's `inYukaUlt` VAR settles the Yuta/Yuka comment dispute |

Plus one adjacent non-video lead found in the same searches:
`meguna-ten-shadows-moveset` (Source 📌 Discord, 2026-03-23, full KLUv on
the page) — **decoded as docs 18 §25 (Kit X)**; its More-Meguna strip
re-confirms lead state (`community-2378f3d0-…` nunyaboi,
`meguna-heian-sukuna` and `devstrike-meguna` since **decoded as docs 18 §27 / §26 / §28**,
`izseals-heian-sukuna-jjs-moveset-code` as **§29**, `pre-shinjuku-sukuna` as **§30**)
beyond docs 18 §32's list.

## 4. Video inventory examined

| Video | Channel | Uploaded | Views/likes | Code status |
|---|---|---|---|---|
| [Meguna Moveset + Code](https://www.youtube.com/watch?v=LU_jStNJ6oM) (`LU_jStNJ6oM`) | @SkepticalSB | 2026-05-13 | 8,030 / 131 | gated "100 likes or 1,000 views" — **met**, code not in description (comments); transcript maps the whole kit: 8 Shrine + 8 Ten Shadows moves, custom M1s, R-switch special, planned Heian-Sukuna ult (24 moves total) |
| [(+CODE) Dessert… Dot's Ryu](https://www.youtube.com/watch?v=ywiXLFKMbic) (`ywiXLFKMbic`) | @imjustadothehe | 2026-11-23 | 18,085 / 489 | Google Doc `1RXUfwmRtHHj3m8LJgadhtOr8NQXLhElw7rWrk5WIPbI` (HTTP 500) + Discord — same kit as docs 18 §5, so the doc may hold the author's *current* (pre-repair-source) code |
| [(+CODE) The strongest in History (Dot's Sukuna)](https://www.youtube.com/watch?v=zaNBdgUOtt4) (`zaNBdgUOtt4`) | @imjustadothehe | 2026-09-03 | 30,946 / 794 | Google Doc `1EYC6jaLCUe2VGwyuU32ZgpeycJjN1C4vTh1tVo8peCY` (HTTP 500) + Discord — **a kit the hub has no page for** ("Freestyle Boss-like Sukuna") |
| [(HIGH QUALITY) Megumi Fushiguro](https://www.youtube.com/watch?v=cYCD3BGmvew) (`cYCD3BGmvew`) | @ServerSauce-u5s | 2026-06-11 | 6,981 / 311 | gated "1k like or 10k views" — **not met**; fallback = Workshop `Megumi Base Only (Gabfr JJk Parody)` |
| [Spider-Man Moveset + Code!](https://www.youtube.com/watch?v=F4lxjuSs6NM) (`F4lxjuSs6NM`) | @Willtheconqueror3 | 2026-09-27 | 15,481 / 308 | Google Doc `1UFleMoWV3trGLYSYzT9AARnctHDgBsYi-uu58f4MLPU` (HTTP 500) — but the hub page `spider-man-jjs-moveset-code` mirrors the full code: **decoded as docs 18 §22**, the pattern-6 proof case |
| [AMAZING PARTICLE EMITTER CODE … PART 2](https://www.youtube.com/watch?v=yjqClqtTp_c) (`yjqClqtTp_c`) | @dbslavras (0sugars) | 2026-09-06 | 8,907 / 196 | Google Doc `1WaxmDkbMbdoIuUcIWP5pZx0WqXOKiwx_t7EwsBgKN-Q` (HTTP 500) — hub mirrors again (**decoded as docs 18 §23**); description also names *fervente aka omori* as the particle author and links two follow-up videos (`PoZJX_1M7eM`, `r4HGMrVJiNQ`) and playlist `PLeOrLRVl7o_c` (ID valid, not truncated) |
| [How to Import Custom Characters in JJS](https://www.youtube.com/watch?v=Pm-pOrD-vqY) (`Pm-pOrD-vqY`) | terminated | 2026-03-07 | — | **inline KLUv in description** (only 40 chars survive in the search index); video 401 |
| [This JJS Moveset Is INSANE](https://www.youtube.com/watch?v=U9KA1t90Mtw) (`U9KA1t90Mtw`) | @Ananaspeople | 2026-07-30 | 1,238 / 16 | title promises code; description is hashtags only (comments?) |
| [Best Custom MOVESETS You NEED To Use](https://www.youtube.com/watch?v=k3UXr_-oBEQ) (`k3UXr_-oBEQ`) | — | 2026-03-05 | — | "best import codes" listicle — candidate for a follow-up pass |
| [I Tried Invincible Custom Movesets](https://www.youtube.com/watch?v=C6MLwCzp2TM) (`C6MLwCzp2TM`) | — | 2026-05-08 | — | showcases 5 themed kits — candidate for a follow-up pass |
| [SKILL BUILDER Movesets playlist](https://www.youtube.com/playlist?list=PLRF4CbGalX_anZMTR1-QQ_DdMVYZ_pL2g) | — | — | — | multi-video "movesets you can use" series — candidate for a follow-up pass |
| [Builder UPD3 \| Gmod in JJS](https://www.youtube.com/watch?v=GbZDcrasuhA) (`GbZDcrasuhA`) | — | 2026-07-09 | — | "Gmod-like Q-menu" custom-weapon moveset, Discord in description |
| [High Quality Kashimo moveset in jjs with Code](https://www.youtube.com/watch?v=PoZJX_1M7eM) (`PoZJX_1M7eM`) | @dbslavras (0sugars) | 2026-07-26 | 11,793 / 220 | description carries **no code** (shown in-video); moveset credited *@FizzifyOfficial*, whose own Kashimo video gates its code at 4,000 likes (pattern 1); playlist entry 72 |
| [High Quality Moveset import Codes YOU NEED in jjs](https://www.youtube.com/watch?v=r4HGMrVJiNQ) (`r4HGMrVJiNQ`) | @dbslavras (0sugars) | 2026-08-01 | 7,882 / 180 | 13:15 compilation, no inline `KLUv`; credits Spiderman maker *@ECKS0B* (same-kit link to §22's Will The Conqueror video unconfirmed), Gojo *@Joelisfr*, Naoya *Tofu*; playlist entry 69 |
| [FREESTYLE KASHIMO MOVESET + CODE](https://www.youtube.com/watch?v=hFw-Lve2SbQ) (`hFw-Lve2SbQ`) | @FizzifyOfficial | 2026-07-11 | 26,346 / 1,428 | **like-gated — "4000 likes Import Code", unmet** (1,428 at fetch); full move roster in the description's timecodes (Combat Style special; Fascinating Blitz / Static Rush / Thunderous Sweep / Roaring Discharge; awakening Sonic Boom Pulse / Soundwave Emission / Lightning Overdive / Electromagnetic Crater) |
| [THE BEST PARTICLE EMITTER MOVESET CODE IN JJS \[ CODE IN DESC \]](https://www.youtube.com/watch?v=IwjcGKGIBWs) (`IwjcGKGIBWs`) | @dbslavras (0sugars) | 2026-09-11 | 7,096 / 196 | "CODE IN DESC" is a **Google-Doc link, not an inline `KLUv`** (pattern 2 behind a pattern-4 title): doc `12zNYVZHjJUw-Uds6uS26_vZQddzGKYUUkHpLKWFgH_E` (HTTP 500); particles credited *zlayx* (@ZlayxJJS); playlist entry 30 |
| [JJS Movesets codes](https://www.youtube.com/playlist?list=PLT2SnoQziL3c) (`PLT2SnoQziL3c`) | @dbslavras (0sugars) | — | — | **84-video** playlist: JJK kits (Itadori, Toji ×2, Megumi ×3, Sukuna ×2, Heian Sukuna, Gojo ×5, Naoya ×5, Kashimo, Higuruma ×3, Ryu Ishigori ×3, Yuta ×2, Spider-Man ×2), Dragon Ball kits (Goku ×5, UI Goku ×2, SSJ4, Namek, Freeza Saga, Gogeta), ~30 particle-emitter showcases, 4 VFX-mesh videos; two "CODE IN DESC" entries (30, 52) |
| [Make Better movesets with this playlist!](https://www.youtube.com/playlist?list=PLeOrLRVl7o_c) (`PLeOrLRVl7o_c`) | @dbslavras (0sugars) | — | — | **28-video** particle/mesh playlist — emitter parts 1–9, auras, VFX Meshes parts 1–3, Meshes & Decals part 1; docs 18 §23's source video (`yjqClqtTp_c`) sits at entry 19 |

**Tutorial transcripts** (the four videos embedded on
`jjsbuilder.com/builds/` — transcripts fetched and distilled into
docs 17 §12; SOURCES rows 61–64):

| Video | Channel | Uploaded | Views | Transcript takeaway |
|---|---|---|---|---|
| [How to make CUSTOM MOVESETS](https://www.youtube.com/watch?v=oP2chO50b6U) (`oP2chO50b6U`) | @cesarsalad | 2024-12-07 | 440,084 | pre-builder block-graph recipe: pressure plate → moveset block → erase-over-spawn → teleport |
| [CREATE YOUR OWN MOVESET!!!](https://www.youtube.com/watch?v=lCo8f4_yEjs) (`lCo8f4_yEjs`) | @popzzyy | 2025-06-02 | 133,299 | Skill Builder launch; cross-move animation swap as a headline feature |
| [ULTIMATE SKILL BUILDER TUTORIAL](https://www.youtube.com/watch?v=wCRl6Ekn7mk) (`wCRl6Ekn7mk`) | @Stovvee | 2025-07-02 | 25,511 | full walkthrough — every UI control mapped to our JSON keys |
| [HOW TO MAKE a custom ultimate …](https://www.youtube.com/watch?v=1WbNk-lLyXw) (`1WbNk-lLyXw`) | @TheRealYermy | 2025-08-13 | 19,312 | **Skill Builder V2** named; awakening-layer checkbox recipe |

Also reviewed (site-side): `jjsbuilder.com/builds/` (video embeds, no codes
on page) and the search results for jjsskillbuilder.com — a competitor
running **28 "Zstd-verified" kits**, a browser editor and an AI Moveset
Generator, explicitly marketing "paste a community code from YouTube or
Reddit" (more docs-4 competitive detail warranted on a later pass).

## 5. Where this leaves the lead list

- **Next captures (hub pages, docs-18 recipe):** §3's list is now
  fully decoded (`high-quality-yuta-okkotsu-moveset` — docs 18 §24,
  `spider-man-jjs-moveset-code` — §22, `particle-vfx-library` — §23;
  the adjacent Discord kit `meguna-ten-shadows-moveset` — §25). The
  open hub leads now live in docs 18 §32: the
  16F-strip pair is now fully decoded
  (`izseals-heian-sukuna-jjs-moveset-code` §29, `pre-shinjuku-sukuna` §30).
- **Video-only follow-ups:** 0sugars' two watch pages, both of his
  playlists, the Fizzify sibling and the "CODE IN DESC" probe are
  now fetched (§4): `PLT2SnoQziL3c` inventories **84 videos** (JJK
  + Dragon Ball kits, ~30 emitter showcases, 4 VFX-mesh videos) and
  `PLeOrLRVl7o_c` **28 more** (emitters + meshes — §23's home video
  at entry 19). No `KLUv` in any description: codes are in-video,
  like-gated (Fizzify's 4,000-goal, at 1,428) or behind Google Docs
  (zlayx `12zNYVZHjJUw-…`, HTTP 500) — the playlist titles are an
  inventory of leads, not payloads.
- **Video-only kits, blocked from here:** Dot's Sukuna + Dot's Ryu current
  code (Google Docs → HTTP 500), Skeptical's Meguna and the terminated
  inline-code video (comments/401). Revisit only if an alternate mirror
  (Evernote, pastebin raw, hub re-post) shows up in search.
- **Channel to keep watching:** @imjustadothehe (2 kits, both Doc-hosted,
  18k/31k views) is the highest-traffic creator outside the hub;
  jjsbuilder's `Source: YouTube` pages are the fetchable proxy for the
  gated-video economy.
