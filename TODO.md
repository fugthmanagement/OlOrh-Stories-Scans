# Patch list B (2027-01-02, second owner request). One push each. [x] = pushed.
- [x] 10. Persistent identity: unique face/body per character, no twins in crowds, scars/lost arms/outfits/eyes remembered across chapters (`cheonmah-identity.js`)
- [x] 11. Bigger bodies, true side view (torso and arms in profile), front-facing feet, several footwear designs, proper kneel/bend
- [ ] 12. Death system: varied dead poses, dead eyes, pale skin, wounds, blood pools, decapitation, heads on pikes (adults only)
- [ ] 13. Procedural persistent world: locations with seed and layers, continuity across panels/pages, remains stay, scene tags for GOAP
- [ ] 14. Combat impact: speed lines, debris, blood spray, dust, inner thoughts and friction
- [ ] 15. Rewrite the whole story with a strong cold open (webtoon pacing) and regenerate

Story tags from patch 10: `Mok gains scar cheek` (brow, cheek, eye, lip, nose, chest), `elder loses arm left|right|both`, `Jin wears demon` (village, travel, train, demon), `mother closes eyes` / `opens eyes`.

# Patch list (2027-01-02) — owner request. Each number is its own push. [x] = pushed.
- [x] 0. Rounder female skull, softer hero jaw (e75dad2)
- [x] 1. Feet follow the legs (kicks, jumps, kneeling, front stance)
- [x] 2. True lotus (cross-legged) sitting pose
- [x] 3. Beautiful faces: soft face outline, expressive eyes, neck (men, women, kids)
- [x] 4. Flowing hair and softer line blending
- [x] 5. Murim power scale JSON, third rate to Demon God, usable from story tags
- [x] 6. Demon master spirit: purple human silhouette, only red eyes, looking up
- [x] 7. Import any novel JSON/text and auto-tag speakers, actions, posture, bubbles
- [x] 8. New story: three orphans and the Heavenly Demon (story/cheonmah.txt + story JSON)
- [x] 9. Rendered checks, tests, notes for the next AI

## Notes for the next AI
- Push one patch at a time. Before each push: `node tools/content-manifest.mjs && node tools/workspace-manifest.mjs && npm test`, or CI fails and the app gets no update.
- Check art by rendering it: `renderScene()` to SVG, then `rsvg-convert`. Browser test: `CHROMIUM_PATH=/usr/bin/google-chrome node tests/cheonmah-browser.cjs`.
- Story: edit story/cheonmah.txt, then `node tools/build-cheonmah.mjs`.
- Tags: `@rank name = Rank`, `name rank Rank`, `name (mood) to other: words`, `name (mood) thinks: words`, `shadow` = demon master, page flag `[armless name]` (built-in story only).

## Still to improve (owner's goal: as close to Nano Machine as possible)
- [ ] Art is still flat vector, not Nano Machine quality: cloth folds, hands, muscle shading, hair texture.
- [ ] Three-quarter head turns and look-up/look-down angles from the owner's sketches (only front, side, back exist).
- [ ] Side-view posture: spine curve and neck angle.
- [ ] Auto-tagger: English rules only; names with no he/she clue default to "man" (fix in "Check or fix the tags"). Uploads show the first 60 pages.
- [ ] Distinct adult Sheonma design once he grows up.

# Pose and composition patch — 1.9 (2027-01-01)
- [x] Reusable handoff/contact choreography: baby, key, small and large objects; paired roles, rich pose and camera formations; grip, forearm support/occlusion, directional departure. Generic source compiler recognizes explicit recipients without inventing cast.
- [x] Source-directed rescue/combat blocking, layered inverted-city and harbor environments, queen anatomy, readable effect placement, physical screen scenes and crowd variation.
- [x] Mobile reader focus mode keeps the artwork unobstructed while preserving the fractional reading anchor.
- [ ] Continue individual shot review, improve character linework, expressions, hair, natural hands and cinematic backgrounds. This remains editable procedural vector art; do not claim finished hand-painted manhwa.
- [ ] Device-native testing with a real Android handset; retain draft backups and content-only GitHub update model.

# OlOrh Studio — creator brief and to-do (read this first, next AI)

## What the creator is going for
- Korean **manhwa** (webtoon), not Japanese manga. Target feel: Nano Machine — long vertical, illustrative, long read.
- Human proportions, long legs, clean faces, modern Korean hair; turnarounds and looks matter.
- Preset characters work **without color** (mono / line art). Every body part tagged so GOAP can use it.
- Staging: several characters facing each other, talking, combat, sect/faction gatherings.
- Sets must be **overlayable pieces** (not one baked background) to build factions and hideouts.
- Art is made **with the studio's own tools** (presets, formations, set pieces). If a tool is missing, add it to the studio — don't hardcode art for one story.
- Next novel chapter imported → whole chapter renders into art automatically.
- Scroll reader like Asura Scans: pick story + chapter, scroll down. Chapter list per story.
- At least 200 LONG pages (never pad with short ones).
- Ship as separate small pushes.

## Style categories
See `styles.js`. Each story names one; compiler and GOAP read it.

## To-do (Studio 2.0)
- [ ] Style categories per story
- [ ] Manhwa head + color/mono/line modes
- [ ] Korean hair system
- [ ] Tagged body rig + hands
- [ ] Character presets + part-aware GOAP
- [ ] Overlay set pieces + faction kits
- [ ] Formations
- [ ] Chapter compiler
- [ ] Scroll reader + chapter import
- [ ] Tests and docs

## Do not
- Alter manuscript text or delete the 1.2 storyboard data / local saves.

## 1.3 handoff — current status
- [x] Ten incremental update sequence: art direction, hair, portraits, anatomy, GOAP, staging, taxonomy, compiler, reader/guide, source-backed release.
- [x] Real source-backed long-page adaptation (first 3 chapters, 366 pages combined); retain prior 1.2 edition and local saves.
- [ ] Creator review of source continuity from Chapter 2 onward and intentional page-by-page finish pass.
- [ ] Additional anatomy angles, fingers/foot study sheet polish, perspective, environment and action art; do not claim a production-quality manhwa until artist review.
- [ ] Compare the same characters, silhouettes and staging across chapters manually; iterate on reader/guide feedback.
- [ ] Optional future offline raster model/provider integration only after licensing, author consent and clear generation provenance.

## Source scene pass 1.8
- [x] Source-anchor clinic/patient/status, guild meeting, travel report and historical Haiti environments.
- [x] Source-anchor Busan harbor/drowned city, supernatural creature and civilian rescue order, distinct council.
- [x] Keep original 366 long pages, exact source spans and existing local drafts; editable cast and source-scene selector.
- [ ] Creator review and hand-polish individual shots, facial expressions and action staging. Source-guided vector draft is not painted sequential art.
- [ ] Add an optional reusable location/cast continuity director to new manuscript imports; current curated corrections apply to the explicitly source-anchored original first-three-chapter edition only.

## Reader 2.0
- [x] Reader-first illustrated shell on the same web and APK assets; Discover, story details, search, favorites, recent, downloads, and account settings.
- [x] Keep the original authoring engine separately accessible from Account / Interface mode, preserve local manuscript and draft identities.
- [x] Secure official GitHub APK release checking, explicit download handoff and signer/backup warnings.
- [ ] Confirm real phone install and in-place upgrade with owner-provisioned persistent signing key.
- [ ] Replace editorial cover illustrations with owner-approved cover art when available; don't invent novel chapters.
