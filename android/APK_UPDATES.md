# Android app updates vs. story downloads

In the reader settings, **Check for APK update** uses an origin-scoped native Android message channel to request a check. The Android checker only contacts the public release list belonging to `fugthmanagement/OlOrh-Stories-Scans` on GitHub. It compares the installed Android version code to a published, immutable release's `apk-update.json` metadata. The repository, release tag, commit, app package, asset name, file size, SHA-256 metadata and signing certificate digest must match the expected format. It follows only HTTPS GitHub release-asset redirects. The currently installed package's certificate is compared against the verified build's certificate metadata.

This APK checker never downloads or installs an APK in the background and never sends project data to GitHub. The separate Live workspace updater described below downloads only web workspace files from the official project after user confirmation. An available update requires a separate user confirmation before the system browser opens the official download (or the official release page if signer compatibility is unconfirmed). The pipeline verifies the actual APK and generates its hash/certificate metadata; Android's package installer independently enforces signature compatibility. The update checker itself reads metadata, not the entire APK binary.

If the browser or app is offline, GitHub rate-limits the public request, or release metadata cannot be validated, installed content and drafts remain unchanged. Regular web browsers can open the official GitHub releases from the same Settings button; they cannot inspect which Android APK is installed. Optional **story/content downloads** remain separate, SHA-256-verified JSON only.

The package `com.olorh.studio.preview` stays the same across previews; however, hosted CI's default disposable preview signing key may differ between builds. Therefore, **export project backups before replacing a preview** and never uninstall a populated installation just to force an update. A newer preview may require explicit backup and restore. Android cannot update in place using a different signature.

For future builds the owner may configure a persistent *private* preview keystore through repository Actions secrets:

- `OLORH_PREVIEW_KEYSTORE_B64` — base64 of the private Android keystore
- `OLORH_PREVIEW_KEYSTORE_PASSWORD`
- `OLORH_PREVIEW_KEY_ALIAS`
- `OLORH_PREVIEW_KEY_PASSWORD`

The workflow writes the key to restricted temporary storage, never commits it, and removes it on exit. Only installs made with the same private signing key can be upgraded in place. This does **not** retroactively make older disposable-signed APKs compatible. No owner signing secret has been created or accessed automatically.


## Live workspace (new in 2.2)

The reader Account screen or console Downloads screen offers **Update workspace from GitHub** and **Restore offline workspace**. This requires the first APK containing the new native update bridge. After that one-time upgrade, future web editor tools, stories, page layouts and asset packs can be downloaded without replacing the Android APK.

The native bridge contacts only the fixed HTTPS GitHub Pages project URL. It accepts a sorted allowlist of static web files (no APKs, native libraries, shell scripts, arbitrary external URLs or path traversal), enforces file/count/size limits and checks each file against the manifest SHA-256 and exact length. HTTPS authenticates GitHub Pages; the hashes establish consistency of the edition, not an independent code-signing signature. A workspace update is therefore expressly trusting the project's publisher, and an Android dialog requires confirmation before installing it. No local draft data is uploaded.

Files are first staged into private app storage. The active edition is untouched until all files pass; an incomplete update is discarded. Each edition is served through the existing secure local asset origin with a restrictive Content Security Policy, so IndexedDB and localStorage remain on the same device. Previous or built-in workspace recovery is available even offline. If the updated workspace cannot open, use Android Back at its root to reach native recovery. Keep important draft exports: rolling back web code is not a rollback of changes a newer editor made to your private draft format.

The GitHub publication step must run `node tools/content-manifest.mjs` after story data changes and then `node tools/workspace-manifest.mjs` after all web workspace changes; commit both manifests together with the actual files. CI checks that the snapshot matches the publisher's tree. The native update mechanism rejects older releases and keeps the existing workspace on network, hash or storage failure. Updating Android permissions, WebView settings, native bridges or package signing still requires a signed APK.

## Native Reader 3.0

OlOrh now opens the native Android reader, not the compatibility web workspace. Native story pages are WebP raster images of the existing original illustrations; each logical page keeps its number even if a tall illustration is split into smaller images. Original novel text is bundled with each chapter. The sole launcher is `NativeReaderActivity`; the original studio remains available through **Advanced Create** using the same local draft storage. Device data is not migrated to a different package.

CI generates `android/app/build/generated/native-reader-assets/native-reader/` and `dist/native-content/` once per revision before Gradle, verifies the complete native catalog, text and page hashes against both the chapter ZIP archives and APK bytes, then verifies the APK launcher and signer. For a local build from the repository root, install Playwright and Chromium, run:

```sh
node android/tools/build-native-content.mjs --out android/app/build/generated/native-reader-assets/native-reader --release-dir dist/native-content --revision "$(git rev-parse HEAD)" --jobs 2
python3 android/tools/verify-native-content.py android/app/build/generated/native-reader-assets/native-reader dist/native-content
(cd android && gradle --no-daemon testDebugUnitTest assembleDebug)
python3 android/tools/verify-native-content.py android/app/build/outputs/apk/debug/app-debug.apk dist/native-content
```

The APK and native content feed are published together on the same immutable `android-preview-<7-character SHA>` prerelease. The feed `native-catalog.json` identifies the full commit and the expected archive sizes and SHA-256 hashes. The old web workspace updater remains isolated to Advanced Create. Native app updates still require an APK installation and compatible signer; export important drafts before replacing any preview.
