# Android app updates vs. story downloads

In the reader settings, **Check for APK update** uses an origin-scoped native Android message channel to request a check. The Android checker only contacts the public release list belonging to `fugthmanagement/OlOrh-Stories-Scans` on GitHub. It compares the installed Android version code to a published, immutable release's `apk-update.json` metadata. The repository, release tag, commit, app package, asset name, file size, SHA-256 metadata and signing certificate digest must match the expected format. It follows only HTTPS GitHub release-asset redirects. The currently installed package's certificate is compared against the verified build's certificate metadata.

The app never downloads executable web code, installs an APK in the background, or sends project data to GitHub. An available update requires a separate user confirmation before the system browser opens the official download (or the official release page if signer compatibility is unconfirmed). The pipeline verifies the actual APK and generates its hash/certificate metadata; Android's package installer independently enforces signature compatibility. The update checker itself reads metadata, not the entire APK binary.

If the browser or app is offline, GitHub rate-limits the public request, or release metadata cannot be validated, installed content and drafts remain unchanged. Regular web browsers can open the official GitHub releases from the same Settings button; they cannot inspect which Android APK is installed. Optional **story/content downloads** remain separate, SHA-256-verified JSON only.

The package `com.olorh.studio.preview` stays the same across previews; however, hosted CI's default disposable preview signing key may differ between builds. Therefore, **export project backups before replacing a preview** and never uninstall a populated installation just to force an update. A newer preview may require explicit backup and restore. Android cannot update in place using a different signature.

For future builds the owner may configure a persistent *private* preview keystore through repository Actions secrets:

- `OLORH_PREVIEW_KEYSTORE_B64` — base64 of the private Android keystore
- `OLORH_PREVIEW_KEYSTORE_PASSWORD`
- `OLORH_PREVIEW_KEY_ALIAS`
- `OLORH_PREVIEW_KEY_PASSWORD`

The workflow writes the key to restricted temporary storage, never commits it, and removes it on exit. Only installs made with the same private signing key can be upgraded in place. This does **not** retroactively make older disposable-signed APKs compatible. No owner signing secret has been created or accessed automatically.
