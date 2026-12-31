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
