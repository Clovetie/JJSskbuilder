# Sources

All sources retrieved **2026-12-15** unless noted. Web content is untrusted data; claims were cross-checked where possible.

## Primary — game & format

1. Skill Builder | Jujutsu Shenanigans Wiki — https://jujutsu-shenanigans.fandom.com/wiki/Build_Mode/Skill_Builder — **fully read (chunks 0–8/9)**; codified in `03-block-reference.md`, `08-blocks-complete.md`, `09-mechanics-timings.md`
1b. Controls & Mechanics | Jujutsu Shenanigans Wiki — https://jujutsu-shenanigans.fandom.com/wiki/Controls_%26_Mechanics — **fully read (chunks 0–5/6)**; codified in `09-mechanics-timings.md` (M1 numbers, counter matrix, damage types, ragdoll/evasive, awakenings)
2. JJS Skill-Builder Tutorial (Feb 2026) — https://www.scribd.com/document/1060818687/JJS-Skill-Builder-Tutorial
3. pythonshenanigans — PyPI (code generation, decoded JSON example, node semantics) — https://pypi.org/project/pythonshenanigans/
4. tuke10.github.io — JJS skillbuilding notes (template code, ANIM_USE, LAST HIT, stun rules) — https://tuke10.github.io/

## Competitor / ecosystem tools

5. JJS Skill Builder hub — https://jjsbuilder.com/
6. JJS Build Mode Guide — https://jjsbuilder.com/guides/jjs-build-mode/
7. How to Use JJS Skill Builder — https://jjsbuilder.com/guides/how-to-use-jjs-skill-builder/
8. Build Planner / 3D Editor — https://jjsbuilder.com/editor/
9. Moveset code detail page (fixture: Kenjaku VFX pack) — https://jjsbuilder.com/moveset-codes/kenjaku-vfx-mesh-pack-visuals-only-joedajester/
10. JJS Skill Builder online moveset maker/editor — https://jjsskillbuilder.com/
11. Verified KLUv moveset kits — https://jjsskillbuilder.com/moveset-codes
12. Arayashiki — third-party Skill Builder desktop app (lossless codes, simulator, MCP) — https://github.com/woogi999/arayashiki — its `docs/jjs-library/` (fetched 2026-12-15) documents full node-level timelines from real exports: source of the m1-preset dash attack (`accurate-m1s-gon-freeccs.txt` → `chase-base-game-with-blink.md`) and the owner-confirmed Prop keys `AWK`=Hide in Awakening, `AWK2`=Hide in Base, `KEEP`/`REP`/`REP2`/`INV`/`USE`/`USEONDEATH`/`NOSTUN`/`NOCANCEL`/`VAR`/`DMG`/`KNOCK`.
13. JJS Custom Moveset Codes guide — https://jjsbuilder.com/guides/how-to-get-custom-movesets-in-jjs/

## Recipes & guides

14. Helper, RGB & Tutorial — JJS Skill Builder Guide (block table, recipes) — https://jjsskillbuilder.com/guides
15. How to Make a Custom Moveset in JJS — https://jjsbuilder.com/guides/how-to-make-custom-moves-in-jjs-skill-builder/
16. Complete JJS sound ID guide — https://jjsbuilder.com/guides/complete-sound-id-guide/
17. Build Mode (logic blocks, Character Block schema, saves, circuits) — https://jujutsu-shenanigans.fandom.com/wiki/Build_Mode — fully read (chunks 0–4/5), 2026-12-15 → docs 10.
18. Build Mode/Workshop (moveset publishing & Custom Upload import codes) — https://jujutsu-shenanigans.fandom.com/wiki/Build_Mode/Workshop — fully read, 2026-12-15 → docs 10.
19. jjsbuilder.com moveset-codes library (267 entries; detail pages carry full KLUv strings) — https://jjsbuilder.com/moveset-codes/ + decoded detail pages `meguna-move-swap-code-azurecontent` and `community-2336f395-2c62-417a-aaf1-a5446fa6a2cf` (yuji black flashes), 2026-12-15 → docs 11.
20. jjsskillbuilder.com moveset-codes hub (28 kits, structure lines, `?preset=` studio links), preset page `/?preset=custom-m1-combo-starter` (rendered block table), plus companion catalogs `/animation-ids` (515), `/sound-ids` (1717), `/guides` — https://jjsskillbuilder.com/moveset-codes, 2026-12-15 → docs 11.
21. How to import JJS moveset codes (paste flow, mobile clipboard limits, failure modes) — https://jjsbuilder.com/guides/how-to-import-jjs-moveset-codes/, 2026-12-15 → docs 11.
22. Dio Brando moveset detail page (full 8-chunk KLUv string, structure description, sound list) — https://jjsbuilder.com/moveset-codes/dio-brando-jjs-moveset-code-depozz/, 2026-12-15 → docs 12.
23. Overdrive moveset detail page (full 13-chunk KLUv string, structure description, creator credit) — https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/, 2026-12-15 → docs 13.
24. Arayashiki — game-extracted JJS data (`core/gamedata.js` NODE_DEFAULTS/STATES/EFFECTS/ANIM_SETS, `core/schema.js` REQ_KINDS/SKILL_FIELDS/EASING/LAST_HIT_NOTE) — https://github.com/ryanschwarting/Arayashiki (cloned, local `tmp/arayashiki/`), 2026-12-15 → docs 14.
25. Arayashiki handbook + library + game catalogs (`docs/jjs-skill-builder.md` runtime semantics & patterns, `docs/jjs-library/` 40 real moves, `docs/jjs-game/animations.json` 885 + `sounds.json` 1760) — https://github.com/ryanschwarting/Arayashiki (local `tmp/arayashiki/docs/`), 2026-12-15 → docs 15.
26. Take Over moveset detail page (single-chunk KLUv string, Sukuna sound/mesh catalogs on the page) — https://jjsbuilder.com/moveset-codes/community-d9983ac7-44c3-4b23-bcfd-ed5aaf7e3d75/, 2026-12-15 → docs 16.
27. Johnny Joestar moveset detail page + `?cb=` cache-busted re-renders (6-chunk KLUv string, the forensic corpus for the 2-char server-side drop analysis) — https://jjsbuilder.com/moveset-codes/community-52d09b57-08eb-4956-b2c6-4182cdbcb380/, 2026-12-15 → docs 16.
28. JJS moveset-codes hub listing (267 kits, chunk-count triage: Takeover = 1 chunk, candidates list) — https://jjsbuilder.com/moveset-codes/, 2026-12-15 → docs 16.
29. Kenjaku VFX Mesh Pack detail page (3-chunk KLUv string, Sound-ID footer, related-kit links) — https://jjsbuilder.com/moveset-codes/kenjaku-vfx-mesh-pack-visuals-only-joedajester/, 2026-12-15 → docs 18.
30. Choso Kamo [WIP] detail page (8-chunk KLUv string, 15-entry kit, Sound-ID footer) — https://jjsbuilder.com/moveset-codes/community-19034bc9-7022-482e-8acd-7baaa51acbb9/, 2026-12-15 → docs 18.
31. Meguna Move Swap Code — AzureContent detail page (single-chunk KLUv string; SWITCH skill + AWAKENING entry template) — https://jjsbuilder.com/moveset-codes/meguna-move-swap-code-azurecontent/, 2026-12-15 → docs 18.
32. Dot's Ryu Ishigori detail page (25-chunk KLUv string, "This code is not working" comment, Ryu Sound-ID footer, related-kit links) + its NPC-converted remix `community-1433a0b4-f7c4-48ea-95ad-2c233bec6014` (27-chunk KLUv string, per-site ground truth for the docs-18 §5 payload repair) — https://jjsbuilder.com/moveset-codes/code-dessert-dots-ryu-ishigori-jjs-skill-builder/ + https://jjsbuilder.com/moveset-codes/community-1433a0b4-f7c4-48ea-95ad-2c233bec6014/, 2026-12-15 → docs 18.
33. IDK Sukuna moveset detail page (10-chunk KLUv string, PT-BR author WIP/do-not-post note, Heian Sukuna Sound-ID + Sukuna Mesh-ID footers, 4 comments) — https://jjsbuilder.com/moveset-codes/community-76e0f262-dd79-4b2c-9301-6f1ec0ea1b4c/, 2026-12-15 → docs 18 §6.
34. UNLICENSED ROBOT detail page (4-chunk KLUv string, Puppet Master base, Gojo Sound-ID footer, hub listing page for lead triage) — https://jjsbuilder.com/moveset-codes/community-72234ba9-0974-473b-8d74-eef7365e9492/ + https://jjsbuilder.com/moveset-codes/, 2026-12-15 → docs 18 §7.
35. CorvusYT JJS VFX & Mesh Pack detail page (5-chunk KLUv string, Any base, Gojo Sound-ID footer, one "copied from the vfx library map" comment) — https://jjsbuilder.com/moveset-codes/corvusyt-jjs-vfx-mesh-pack-code/, 2026-12-15 → docs 18 §8.
36. Byb's Shinjuku Gojo detail page (31-chunk page / 30-chunk KLUv string — code in chunks 0–29, footer in 30, Honored One base, Gojo Sound-ID footer, one comment) — https://jjsbuilder.com/moveset-codes/community-81a9150f-ff3e-406a-a350-71b109b106f2/, 2026-12-15 → docs 18 §9.
37. Kiryu Kazuma (Dragon Style) 2.0 detail page (2-chunk KLUv string, Blood Manipulator base, "Authorized repost · Original creator: Funkeepie", Gojo Sound-ID footer) — https://jjsbuilder.com/moveset-codes/community-07df71cf-185b-471f-b531-b3a2e2d1a48c/, 2026-12-15 → docs 18 §10.
38. Byb's Yuji Itadori WIP detail page (21-chunk KLUv string — code fence ends in the final chunk, which also carries the footer: Yuji Sound IDs (51 total), Yuji Mesh IDs (13), 2 comments; Vessel base, same creator as row 36) — https://jjsbuilder.com/moveset-codes/community-fa2bc1e4-e012-4cb7-8302-7018238e0687/, 2026-12-15 → docs 18 §11.
39. M1 Killer detail page (2-chunk KLUv string — code ends in the final chunk, which also carries the footer: Yuji Sound/Mesh IDs, 0 comments; Vessel base, Jujutsu Kaisen series) + the moveset-codes hub page 1 re-fetch for full lead slugs (16F sukuna, Loki, Rose's 15F, yuji black flashes, 15-Finger Sukuna) — https://jjsbuilder.com/moveset-codes/community-233a2e55-bb84-4ace-9dc1-13754bd419d5/ + https://jjsbuilder.com/moveset-codes/, 2026-12-15 → docs 18 §12.
40. Loki detail page (2-chunk KLUv string — code ends in the final chunk, which also carries the footer: generic Recommended Sound IDs block, 0 comments, "More Meguna Movesets" strip with 4 new lead slugs; Meguna theme, same creator as row 31) — https://jjsbuilder.com/moveset-codes/community-e43bd8d8-2b0f-493d-8aea-9c7e27d1ff38/, 2026-12-15 → docs 18 §13.
41. 16F sukuna detail page (3-chunk KLUv string — code ends in the final chunk, which also carries the footer: Heian Sukuna Sound IDs (43 total), Sukuna Mesh IDs (5), 0 comments, "More Sukuna Movesets" strip with 2 new lead slugs; Ryomen Sukuna theme, first kit with a share) — https://jjsbuilder.com/moveset-codes/community-a7f5b8fd-d5d6-4400-8561-a6a654ff658c/, 2026-12-15 → docs 18 §14.
42. Rose's 15F Sukuna (W.I.P) detail page (2-chunk KLUv string — code ends in the final chunk, which also carries the footer: 2 comments — the author's "Fix / updated code" comment embeds a *second, site-truncated* KLUv string (unrecoverable), Heian Sukuna Sound/Mesh IDs) — https://jjsbuilder.com/moveset-codes/community-1c8f49e7-c587-45c8-aa35-4ee0f13d901a/, 2026-12-15 → docs 18 §15.
43. 15-Finger Sukuna detail page (SINGLE-CHUNK KLUv string — code + footer share the one chunk, `totalChunks=1`; Base Mahoraga, 0 comments, 533 copies, same Heian Sukuna Sound/Mesh IDs footer) — https://jjsbuilder.com/moveset-codes/community-74cf42f7-6429-4c32-96ff-aa9782e235b5/, 2026-12-15 → docs 18 §16.
44. yuji black flashes detail page (2-chunk KLUv string — code ends in the final chunk, which also carries the footer: Gojo Sound IDs because Theme is Unknown, "More Vessel Movesets" strip with new lead slug `community-fa2bc1e4-…`; full slug recovered from the moveset hub, `community-2336f395-2c62-417a-aaf1-a5446fa6a2cf`) — https://jjsbuilder.com/moveset-codes/community-2336f395-2c62-417a-aaf1-a5446fa6a2cf/, 2026-12-15 → docs 18 §17.
45. Honored vessel detail page (SINGLE-CHUNK KLUv string with unpadded b64 tail — code + footer share the one chunk, `totalChunks=1`; Yuji Itadori theme, Gojo-on-Yuji WIP, Yuji Sound IDs (51) + Yuji Mesh IDs (13) footer, "More Yuji Movesets" strip with 3 new lead slugs: `modulo-yuji-jjs-moveset-code`, `shinjuku-yuji-1`, `shinjuku-yuji`) — https://jjsbuilder.com/moveset-codes/community-8382426e-3d88-4a56-8dee-20e95a7082a3/, 2026-12-15 → docs 18 §18.
46. Yuji itadori detail page (SINGLE-CHUNK KLUv string — code + footer in one fetch, `totalChunks=1`; same author as row 45, dual base Vessel/Heian Sukuna, "Version v2.5" desc, 1 guest comment, same Yuji Sound/Mesh + More-Yuji footer as row 45) — https://jjsbuilder.com/moveset-codes/community-ad442f22-7c42-4953-bd03-c1f736c3f01b/, 2026-12-15 → docs 18 §19.
47. Meguna(shadow vessel) detail page (2-chunk KLUv string — code ends in the final chunk; creator slug `loki-0cf2e58f` = row 37's Loki; content deep-canonical-equal to Loki's kit, FCS 75,090 both; generic "Recommended Sound IDs" footer + More Meguna strip) — https://jjsbuilder.com/moveset-codes/community-848ddc93-e14f-4e27-97b9-bdd24db834a0/, 2026-12-15 → docs 18 §20.
48. Space's Meguna (WIP) detail page (12-chunk KLUv string — code ends in the final chunk, which also carries the footer: 4 comments ("tuff"/"like this shit man"/a brutality-vs-shred review/Bah's VFX praise), generic Recommended Sound IDs block, "More Meguna Movesets" strip; Meguna theme, bases Any/Vessel/Strongest of History, credit @Space slug `maxsarana12-03dd1c88`, "Authorized repost · Original creator: Space", 634 copies, Shared ×2, updated 2026-11-09) — https://jjsbuilder.com/moveset-codes/community-81325e11-8c07-473e-8cba-bd5bb5f6b2a3/, 2026-12-15 → docs 18 §21.

## Notes

- Search-result snippets from (3)/(4) contained **truncated** `KLUv` codes; they decode only partially and were not used as byte-exact fixtures.
- The Kenjaku fixture (9) is a real community export published by jjsbuilder.com; its full string spans multiple page chunks.
- Version numbers (V1.57, V1.84) and feature lists drift with game updates — re-verify before relying on them.
