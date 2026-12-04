# ri-da

CBZ / EPUB / PDF reader, packaged as an Android app with [Capacitor](https://capacitorjs.com).
App name `ri-da` · Package ID `com.ripsulli.rida`

The whole app is one file, `index.html`. Everything it needs (JSZip, pdf.js, fonts, PDF CMaps) is copied from npm into the app at build time, so it **works fully offline** and never touches a CDN.

```
index.html            the app (edit this)
package.json          dependencies + build commands (version lives here)
capacitor.config.json app id / name / colours
build-web.mjs         copies index.html + libraries into www/
android-setup.mjs     creates/refreshes the Android project
assets/               icon + splash artwork (placeholders - replace them)
.github/workflows/    automatic APK build
```
`www/`, `android/` and `node_modules/` are generated and git-ignored.

## 1. Get an APK with GitHub (no installs needed)

1. Create a GitHub repo and upload everything in this folder.
2. Open the **Actions** tab. The *Build Android APK* workflow runs on every push (or press **Run workflow**).
3. When it finishes, open the run and download the **ri-da-apk** artifact (a zip containing `ri-da.apk`).
4. Copy `ri-da.apk` to your phone and open it (allow "Install unknown apps" when asked).

To publish a downloadable release, push a tag: `git tag v1.0.0 && git push --tags`. The APK is attached to the release.

The APK is a *debug* build: fully working and installable, but not for the Play Store (see "Play Store" below).

## 2. Build locally

Requirements: Node 22+, JDK 21, Android SDK (Android Studio installs it; set `ANDROID_HOME`).

```bash
npm install
npm run android:apk      # -> android/app/build/outputs/apk/debug/app-debug.apk
npm run android:open     # or open the project in Android Studio
```

## 3. Updating the app

Edit `index.html`, then commit and push (GitHub builds a new APK), or run `npm run android:apk` locally.
To bump the version, change `"version"` in `package.json` (CI also sets the version code from the run number, so each build can install over the last one).
Test quickly in a desktop browser: `npm run web`, then serve `www/` (e.g. `npx serve www`).

## 4. Custom icon and splash screen

Replace the placeholder images in `assets/` with your own, keeping the file names and sizes:

| File | Size | Notes |
|---|---|---|
| `icon-only.png` | 1024×1024 | full icon |
| `icon-foreground.png` | 1024×1024 | transparent; keep artwork in the centre ~66% |
| `icon-background.png` | 1024×1024 | solid colour/pattern behind the foreground |
| `splash.png` | 2732×2732 | keep artwork in the centre ~1200px |
| `splash-dark.png` | 2732×2732 | optional dark-mode splash |

Commit and push. The build converts them into every Android size automatically (`npx capacitor-assets`). Splash/theme colour is `#670a36`; change it in `capacitor.config.json`.

## 5. Other customisation

- **Name / package ID**: `capacitor.config.json` (`appName`, `appId`). Changing the ID makes Android treat it as a different app. If you already generated `android/` locally, delete that folder and rebuild.
- **Native changes** (permissions, etc.): run `npm run android:setup` once, then remove `android/` from `.gitignore` and commit the folder.

## What changed from the original HTML

- Google Fonts and cdnjs links replaced with bundled local copies (offline).
- pdf.js now also bundles CMaps and standard fonts, so Japanese/embedded-font PDFs render offline.
- Android file picker accepts any file (Android can't filter `.cbz` by extension); the app still checks the extension.
- Android back button/gesture: follows the in-book "Back" history, then closes the book, then exits.
- "Full screen" hides the Android status bar (WebViews have no Fullscreen API).
- Everything else (reader, scroll/page mode, direction, links, controls) is unchanged.

## Play Store

Release builds must be signed. Create a keystore, add it and its passwords as GitHub secrets, and run `./gradlew bundleRelease` with signing configured. Ask if you want that wired into the workflow.
