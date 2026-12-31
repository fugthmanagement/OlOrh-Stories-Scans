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
