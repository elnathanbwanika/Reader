# Project notes

## Build & CI

- The project is built **only** on GitHub Actions (`.github/workflows/ci.yml`); the author works from a low-RAM Android phone, so never assume a local Gradle/Android SDK/JDK.
- CI runs on every push to any branch and uploads `docxion-example-debug` (APK) + `office-viewer-dist`. Editor/app pushes may use a GitHub automation token that suppresses push-triggered workflows; CI also checks `main` every five minutes and builds its current commit if no successful run exists.
- On `main`, the APK is also published to the rolling release tag `latest-debug` for a direct phone download. The release notes include the file's SHA-256 for verifying the download isn't corrupted.
- If installing the release APK fails with "problem parsing the package": it is almost always a **truncated/corrupted download** on the phone (the APK is large). Re-download and compare SHA-256 from the release notes. The `publish-debug-apk` job verifies the APK is a valid ZIP before publishing.
- Release flow: push to `main` with commit message exactly `Final release to <version>` → `prepare-release.yml` commits generated assets, tags, creates a GitHub Release. `[skip ci]` in those commits prevents loops.

## Toolchain constraints

- `Docxion/gradle/gradle-daemon-jvm.properties` pins **Java toolchain 21** — CI must provide JDK 21 (not 17) or Gradle downloads a JDK mid-build.
- Gradle wrapper is pinned (9.4.1) with `distributionSha256Sum`; don't change the wrapper without updating the checksum.
- SDK packages needed: `platforms;android-37.0`, `platforms;android-37.1` (`Example` uses `release(37) { minorApiLevel = 1 }`), `build-tools;37.0.0`.

## Assets pipeline

- `office-viewer` builds to `office-viewer/dist/` (emits `index.umd.js`, `vendor/`, `flyfish-viewer-assets.json`).
- CI copies `dist/` into `Docxion/Docxion/src/main/assets/docxion/`. The committed `index.html`, `index.js`, `styles.css` are the WebView shell and must not be replaced.
- `index.html` loads `./index.umd.js` then `./index.js`.
- Generated viewer files are git-ignored; the release job force-adds them with `git add -f`.
- The viewer mounts once (empty) and documents are opened later via `openFile`. In `office-viewer/src/index.tsx`, `openFile` MUST call `controller.load({ file })` (NOT `controller.update({ file })`) — `update` only changes options/theme and does not load a document, which caused a white screen on document selection. Verified against `@file-viewer/web@2.4.0`'s `ViewerController` type.

## Local verification (no network/JDK in sandbox)

- `python3 .polydev/check-lock.py` — verifies `office-viewer/package-lock.json` matches `package.json` (keeps `npm ci` working in CI).
- `python3 .polydev/check-workflows.py` — parses workflow YAML and checks every `uses:` is pinned to a real major tag.
