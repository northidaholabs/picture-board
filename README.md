# Picture board

A picture board for young kids, built with autistic children in mind: first and then, or up to ten steps in order. Static files, no build step, no accounts, nothing collected. Live at https://board.northidaholabs.com. Pushing to `main` publishes it (GitHub Pages).

Two looks: **Fun**, the default (an animal rides along the steps, makes its noise, and smiles with stars at the end) and **Quiet**.

## Run and test

```bash
python3 -m http.server 5194
```

```bash
node --test
```

With the server running, the full browser test (needs Google Chrome on a Mac):

```bash
node tools/e2e.mjs
```

## Files

- `board.js`: boards, links, backups and the run through a board. No page code. Tested in `test/`.
- `art.js`, `pictures.js`: 87 drawn pictures (64 new, 23 from the quiet timer), the picker's shelves, and the family's own photos (kept in this device's IndexedDB)
- `app.js`, `index.html`, `styles.css`: child screen, press-and-hold gate, grown-ups screen, editor, picker, print
- `clock.js`: copied from the quiet timer
- `sound.js`: every sound. All are made on the device except the frog, cat and penguin, which are real recordings (`sounds/`, made by `tools/prepare-animals.py`; sources and licences in `sounds/SOURCES.md`), with the made-up voices as a fallback. `node tools/measure.mjs --check` renders and measures them (even loudness, no sudden starts, nothing over the ceiling).
- `sw.js`: offline copy. On each release bump `CACHE` and every `?v=` (in `sw.js`, `index.html`, `app.js`, `board.js` and `pictures.js`) together.
- `guide.html`, `privacy.html`
- `native/`: the Android app (Capacitor), its store draft and graphics

## Choices worth knowing

- A step is finished with the tick, never by touching a picture. A double tap finishes one step. The arrow goes back one.
- A change of plan is for today only, and the child sees the old picture crossed out beside the new one.
- Timers never start by themselves and never move the board on.
- A board starts fresh the next day, if it has been left alone for six hours.
- Links carry built-in pictures and timers only. Typed words, names and photos stay on the device.
- No rewards, streaks or records.

## Android app

`native/` wraps these same files. In the app only: printing and saving a file go through a small native piece (`PaperPlugin.java`), the screen stays on while a step's timer runs, the back button can't leave a board that has been started, links point at the website, and there is no internet permission and no cloud backup. `native/scripts/build-www.mjs` swaps the few sentences that are only true of the website and stops if one has changed.

```bash
cd native && npm install && npm run sync
cd android && JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ./gradlew assembleDebug bundleRelease
```

The bundle is signed only when `~/.android-keys/picture-board.properties` exists; keys and passwords stay outside the repo. Bump `versionCode` in `native/android/app/build.gradle` for each upload. App id: `com.northidaholabs.board` (permanent once published).

Ghost pictures: on the emulator, Android's GPU drawing left old pictures behind when part of the screen changed. The `.native` rule in `styles.css` gives each part that is remade at every step its own layer, which cured it there (compared pixel by pixel with a build that has GPU drawing off). Keep new child-screen parts on that list, and look at a real phone.

## Not done yet

- Not tried with children, or on a real phone, iPad or Chromebook. Sounds not heard. Printing checked as PDF, not on paper.
- "Picture board" is a working name; no trademark search has been done. The Android app has run only on an emulator (Android 16, WebView 133). Newer WebViews draw to the screen edges; check there.
- The pictures and ready-made boards have not been checked by a therapist or teacher.
