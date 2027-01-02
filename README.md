# The OlOrh Story & Scans — Panel Studio 1.0

An original, mobile-friendly webtoon/novel authoring workspace. No build service, API key, paid model or signup is required. This is an editable vector-art and compositing tool, not a text-to-image AI or a 3D rig.

## Open the web studio

Start a local HTTP server: `npm run serve` (Python 3 required), then open http://localhost:8080/. On GitHub Pages the root index is the same app.

- Choose **Library**, select one of the three original universes, then choose chapter and arc in **Panel Studio**.
- Add pages and stacked, individually sized panels. **Insert scene preset** offers a conversation, portrait, hand insert, establishing shot or blank panel.
- Select any object on the canvas or in Layers. Drag it, or edit position, scale, rotation, mirror and opacity. Reorder, duplicate or remove layers, panels and pages.
- Character objects have four initial original characters, seven hairstyles, seven expressions, seven poses, four shot framings, skin/hair/eye/clothing colors, and optional facial hair. Save custom character presets within a project; use Project JSON to carry them to another browser.
- Add hand close-ups (five gestures), speech/thought/shout/caption bubbles, sound-effect lettering, scenery and your own imported PNG/JPEG/WebP art. The reference comic screenshots are not distributed with this project.
- Store your novel text alongside the page art. The **Reader** can switch between Novel and Manhwa at any time while editing the same arc.
- Undo/redo, auto-save and manual save are local to the browser (IndexedDB, localStorage fallback). Export backups: **Project JSON** (editable layers and text), **Page SVG**, **Page PNG**, and **Chapter ZIP** (all pages in the current arc, manuscript JSON, image manifest and editable project). To publish outside the browser, extract the package and update the repo's matching manuscript and manwah chapter manifest. Export is intentional; private drafts are not automatically published or synced.

## Recovered story structure

The previous main commit removed the archive, leaving no source files. The original blank template is now unpacked as actual source, preserving three original titles, three chapters per story and seven arc JSON files per chapter. Blank manuscript entries remain blank. No plot text was invented for these templates; the first-open sample art is a demonstration, editable or removable. The app reads the original arc JSON if no local draft exists.

## Tests

`npm test` validates preset rendering, dimensions, import normalization and untrusted-content handling.

`NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node tests/browser.cjs` runs the desktop/mobile end-to-end browser test (Playwright and Chromium required), covering actual character adjustments, dialogue, saved draft, reading modes, exports, import and per-arc isolation.

Exports are client-side and large pages are downscaled to respect browser canvas limits. The studio supports original stylized vector illustrations; users can import their own finished artwork for more detailed manhwa pages. System/browser fonts are used and no external requests are made to image or voice providers.

## Blueprint Library 1.1

The **Blueprints** tab contains 130 original, tagged, searchable entries:

- **16 head orientations** (front, back, left/right quarter/profile, and upward/downward combinations), plus fully editable signed yaw, pitch and roll; five face shapes.
- **23 hairstyle blueprints** across ancient, medieval, Renaissance, Victorian, modern, future and fantasy tags. These are historically inspired visual silhouettes, not a historical reconstruction.
- **12 eye** and **12 mouth** options, including expression-driven defaults, independently editable eyes/lips, seven expressions, five colors and beard toggle.
- **12 costume designs**, **18 illustrative body poses**, **13 cosmetic prop options**, and **19 settings**, including a school classroom, library, castle courtyard, village, tavern, ancient temple, city street, fictional barracks, spaceship, garden, hospital and office.
- Every card has tags, notes, an actual vector preview and its model-property effects. Apply cards to the selected character or panel. Existing character properties remain editable under the layer inspector.
- Goal-oriented composition recognizes supported vocabulary for era, role, hair/eye colors, direction, facial features, costume, pose, props and settings. It searches a bounded graph of tagged candidate actions using explicit prerequisite facts and costs, then displays the resolved blueprint identities and plan before insertion. Try **Medieval blonde knight with a sword**, which produces a blond historically inspired pageboy, knight armor, guard posture, decorative sheathed sword and castle courtyard. Existing panels are preserved. No external AI or image-generation provider is required. The planner assembles one character at a time; arbitrary prose is not understood. For unsupported concepts use existing components and your own imported artwork.
- Version 1 project files remain importable: missing new fields receive safe defaults, and existing hair, colors, shapes, poses, positioning and manuscript values are preserved.

Run the extended tests using `npm test` and `NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node tests/blueprint-browser.cjs`. The latter checks the exact knight prompt, independent blueprint filtering/application, local save/reload, mobile composition, undo/redo, PNG/JSON and editing controls.

## Studio 1.2 — Proportion and original story adaptation

The new adult illustration rig replaces the compact chibi-like body with approximately seven skull-head proportions, connected tapered limbs, directional body and face controls, more convincing gait silhouettes, shaped shoes, garment folds and suit/armor seams. Age silhouettes and build controls support adult, teen and child; older project fields are preserved. These are stylized beginner-artist vector drawings, not 3D anatomy or generative raster paintings. The goal form has explicit **Era** and **Story genre** selections; a selected genre defaults to a matching background, while explicitly named settings may deliberately override it. Eight new blueprint entries bring the catalog to 138, including realistic relaxed/side-walking/dancing poses, tearful/determined eyes and a small stylized bleeding lip.

The new **Story** view includes the user's recovered twelve manuscript chapter entries, including 6.5. Chapter 1 uses the current published FUGTH version; Chapters 2 onward are earlier recovered reader-ready drafts whose continuity still needs review. Private conversation URLs were excluded. Manuscripts are not generated replacements; chapter content is retained verbatim.

The first three chapters have **341, 389 and 352** original source-linked editable storyboard page specs (1,082 total). They are real distinct rendered illustrations/storyboard compositions, not finished hand-painted manhwa pages. Chapter 3 includes source-linked silent visual cutaways, clearly labeled. Stories 4 onward are manuscript-only. A reader lazily renders one page at a time, preserves source passage references, switches between novel and visual mode, downloads the current PNG or complete chapter archive JSON, and can load any 30-page batch as its own local editable draft. Large complete archives are explicitly rejected by ordinary import rather than silently truncated; edit through Story's batch selector. User's prior original worlds and saves remain intact.

Tests: `npm test` validates all chapter sources and 1,082 actual SVG renders, unique visuals, privacy scrub, genre defaults and previous behavior. `NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node tests/story-browser.cjs` verifies the mobile reader and editing flow.

## Studio 1.3 — ten-part creator update
The 1.3 edition provides grayscale/line and full-color original vector artwork, 194 searchable tagged blueprints, anatomy studies, directional heads, hairstyle presets, stage formations and modular faction interiors. GOAP is a local tag/constraint planner, not generative AI. Import novel compiles original text into editable scene/panel drafts locally. The first three chapters of Mael Story provide 366 continuous multi-panel pages (117 / 131 / 118), 1,099 panels and 777,770 logical vertical pixels. All 12 recovered manuscript entries remain available as prose; only the first three are illustrated. Chapter 1 is current repository text, subsequent manuscripts need continuity review. No padding or invention to force arbitrary counts. These are editable beginner-level vector storyboard drafts, not professional finished painted chapters. The 1.2 edition data and revision-qualified local draft keys remain separate. Story Guide lists source-anchored names, places and events with chapter spoiler gating, plus local characters for the selected story.

Open `?view=story`, `?view=guide`, `?view=blueprints` or `?view=compiler`. For development: `npm test`; `NODE_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node tests/story-reader-scroll-browser.cjs`. Continue in TODO.md and use the compiler, original art and reader contracts rather than rewriting authored prose.

### 1.6 — Lettering and ink release
The lettering/ink branch is integrated: source-aware speech, darker cel-style shadows, action accents, and deterministic background extras. Where attribution is unclear the balloon has no tail; automatic attribution is still a draft and can be corrected in Panel Studio. Narrative captions retain a short excerpt where space is limited; the full original passages remain under the page and in Novel mode. The published art is editable vector storyboard art, not hand-drawn final pages. New published lettering is applied before a page is opened for editing or exported, while existing locally edited batches are preserved. The 366 long pages, 1,099 panels, 12 novel chapters and 194-tag blueprint catalog are unchanged.

### Android offline preview (1.7)

The Android package `com.olorh.studio.preview` is a separate, bundled app, not a remote website shortcut. The APK ships the full local studio, all bundled stories including 12 novel entries and 366 illustrated pages, and the blueprint/GOAP and novel compiler tools. The editor loads from AndroidX WebViewAssetLoader's stable local HTTPS origin; IndexedDB drafts and scroll state belong to this app, not a browser session. No account is required. Android's document picker handles image/project import and ZIP, JSON, PNG or SVG export without shared-storage permissions. Optional content downloads use verified JSON from this repository's GitHub Pages edition; they do not download executable code. Browser/PWA usage and Android usage store separate drafts; export/import a project to move it.

Build with Java 17, Android SDK 34 and Gradle 8.7: `cd android && gradle assembleDebug`. GitHub workflow publishes a separate signed preview after checking the package, signature and every bundled file hash; the preview is debug-signed with a runner test key (not Play Store production signing), so back up important drafts using Export Project JSON before a later installation.

## 1.8 manuscript scene direction

The original Mael Story first-three-chapter long edition uses source-anchor scene direction for the clinic and fake black-red status window, the actual white rectangular guild table vs. the underground black circular council, travel report, 2014 Haiti aircraft/shelter/camp/reconstruction, Busan upward rain and drowned city, the faceless puppet, four-armed queen, ownership-thread release and civilian rescue before battle. Actual local actors are staged as editable character layers, with remote speakers on a separate feed, the 2014 child Mael with his book, and three new tagged modern-coat / drawn fantasy blade / swaddled rescue prop blueprints. Use the Panel Studio **Source scene layout** option to select another layout, or choose an ordinary background to clear the specialized stage. Existing local edited drafts and original manuscript/data are not modified. The automatic original-source direction is intentionally rule-based, not a hand-painted redraw or a full continuity proof; facial expression, acting and cinematography still need creator review. Source scene changes are part of the renderer, so existing APKs need a new build; the existing JSON-only content updater intentionally does not download executable code.

## OlOrh Reader 2.0 — Illustrated mode by default
The same responsive reading app is the first screen of the GitHub Pages site and the offline Android APK. It has Discover (For You / All / Latest), search, story detail and exact chapter availability, Favorites, Recent progress, Downloads and Account. Covers are original editorial illustrations of the four existing story universes; only existing source-linked chapters are shown as readable, and unfinished stories remain labeled drafts. The reader hides authoring controls and passage metadata, supports vertical continuous scrolling, tap-to-hide black overlays, a page scrubber, chapter selection, novel/illustrated switching, private notes, and light/dark reading backgrounds. Favorites, notes, settings and progress remain on the device. Saved imported/compiled local chapters are listed and can be read separately from the published catalog. All 12 existing manuscript chapters and 366 storyboard pages retain their source and draft keys. No invented ratings, copied reference art, or fabricated chapters.

Open Account → Interface mode to enter the complete existing Console Mode (Panel Studio, GOAP Blueprints, Import novel, Story Guide, exports). Use Illustrated Mode in the console header to return. A fresh visit starts in Illustrated Mode; explicit legacy `?view=...` links still open the named console workspace. `?mode=illustrated` forces the reader and `?story=maelstory&chapter=2` opens the story at its chapter. The APK's Back action first handles reader/detail/library navigation. Account → Check for APK update checks official GitHub version and signing metadata via the bundled native bridge; see android/APK_UPDATES.md. Story Downloads remains separate from APK updates, with offline edition verification and rollback. Account → Export reader memory backs up favorites, progress, notes and theme to a local JSON file; Restore reader memory imports that file separately from your story projects. Never uninstall a populated preview before exporting drafts and reader memory.

Regression: `node tests/reader-app-browser.cjs` verifies actual mobile browsing, chapter availability, chapter jumping, reading modes, private memory, downloads, console navigation and Android back handler plus desktop overflow. Existing console and source-scene tests still run. Physical installation requires a handset.

## OlOrh 2.2 — Cheon-Mah & Easy Create

**Cheon-Mah**, Chapter 1, *The Bell Beyond the Pass*: three original long-scroll
pages, twelve editable scene compositions (mountains, pines, gates, gate guards,
medicine transport, bridge action and the elder). The original Mael Story stays
unchanged. The new art is a deterministic ink/cel-shaded procedural style; it is
not hand-painted commercial manhwa art and can be refined through the tools.

Open Create from Discover or Account, or use `cheonmah.html#create`. Pick a
story or illustration and era. Select background, character, pose, equipment,
movement and text. Character controls support face, hair, colors, pose, camera,
position and group duplication. A group keeps its uniform and varied faces.
The drawing pad saves PNG artwork with names, kinds, era and tags. Local projects
are preserved when switching; export JSON as a portable backup. The project and
PNG exports use the same rendering tools as the published reader.

**Production workflow for future artists and agents:** use the actual browser
composer to stage pages. The reusable functions in `cheonmah-art.js` are exposed
in the controls, and `cheonmah-pilot.js` supplies scene directions only. Select
Open Cheon-Mah, inspect each panel, edit via the controls, export project JSON.
Commit that exported JSON as `cheonmah.json` to publish it. If a pose, background,
prop, costume or effect is missing, improve the reusable tool and test it in
the composer before creating the panel. Do not insert finished hard-coded
reader-only pages. Browser automation can drive the same buttons as a human
(see `tests/cheonmah-browser.cjs`). Refresh both release manifests after content
or tool changes:
```sh
node tools/content-manifest.mjs
node tools/workspace-manifest.mjs
npm test
```

On Android install the 2.2 native bridge once. Account → Workspace updates
downloads the complete official GitHub Pages web workspace, verifies every
listed file and keeps previous/bundled rollback editions. Web story and tool
changes can then be installed without replacing the APK. Future native Android
changes still require a compatible signed APK. Export private drafts and reader
memory before replacing an older preview with a different signing certificate.

### Pocket Coder engine tools
The discovery manifest is `plugins/pocket/manifest.json` and the isolated browser runner is `plugins/pocket/index.html`. `window.PocketPlugin.invoke(action,args)` is synchronous: compileNovel, saveDraft, listDrafts, readDraft, openDraft and renderPanel. CompileNovel never writes. SaveDraft compiles with the same Cheon-Mah director and renderer and saves a **private local draft** under a project-specific browser storage key; updates require the current expectedRevision from listDrafts. The Pocket Stories library can read saved novels and switch to real illustrated panels. Published series remain separate. Saving is not publishing; the browser profile / WebView storage is local and not shared across browsers, devices or APK packages. No account, GitHub connector, or new network API is used for these actions. The legacy root runner still works for older integrations.
