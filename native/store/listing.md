# Google Play listing: Picture Board for Kids

Draft, 29 November 2026. Paste each block into Play Console.

## Store text

**App name** (limit 30)

```
Picture Board for Kids
```

**Short description** (limit 80)

```
First-then and picture schedules. Own photos, printing, nothing collected.
```

**Full description** (limit 4,000)

```
A first-then and picture schedule board for kids, built with autistic children in mind.

One big picture shows what to do now. Beside it is what comes next. Press the tick when a step is finished, and an animal hops along to the next one. At the end the animal smiles. No points, no streaks, nothing to unlock.

FOR KIDS
• Two pictures, or up to ten steps in order
• Six animals to ride along: frog, cat, puffer fish, penguin, bunny and a one-eyed monster
• Nothing to read
• If the plan changes, the new picture appears with the old one crossed out

FOR GROWN-UPS
• Ready-made boards: morning, bedtime, toilet, washing hands, going out, school, dentist, haircut and more
• 87 pictures, and your own photos, on up to 40 boards
• Add a timer to any step
• Swap, take out or add a step for today without changing the board
• Print any board on one page
• Save everything to a file you keep
• A quiet look: no animal, soft bells or no sound
• Settings open with a 3-second hold

PRIVATE BY DESIGN
No accounts, no ads, no tracking, no in-app purchases. The app has no internet permission at all. Boards, words and photos stay on the phone.

GOOD TO KNOW
Boards live only on this phone, so save a file now and then. A step's timer may not ring while the phone is locked or another app is open.

Made by North Idaho Labs in Moscow, Idaho.
```

**Release notes for 1.0**

```
First release.
```

## Graphics (all in this folder)

| Asset | File | Size |
|---|---|---|
| App icon | `icon-512.png` | 512 x 512 |
| Feature graphic | `feature-graphic.png` | 1024 x 500 |
| Phone screenshots, in this order | `screenshots/1-morning.png` to `6-edit.png` | 1080 x 2400 |

Taken in a browser at phone size from the website's files, so there's no Android status bar.

## Store settings and policy forms

- **App or game:** App. **Free or paid:** Jim decides (Google Play never lets a free app become paid later).
- **Category:** Parenting or Education. **Website:** https://board.northidaholabs.com/
- **Contact email:** required and shown publicly. Use a project address, not a personal one.
- **Privacy policy:** `https://board.northidaholabs.com/privacy.html` (covers the website and the app). The app's own copy is `native/privacy-app.html`.
- **App access:** everything works without signing in. **Ads:** none. **Content rating:** "All other app types", no to everything. **Target audience:** 5 and under, 6 to 8, 9 to 12 (Families policy). **Data safety:** no data collected or shared. **Health apps:** not a health app.

## Before production

- The name hasn't had a trademark search, and no therapist or teacher has looked at the pictures.
- The app id `com.northidaholabs.board` is permanent once uploaded.
- A new personal developer account must run a closed test with at least 12 testers for 14 days in a row first. An organization account skips this.
- Upload `native/android/app/build/outputs/bundle/release/app-release.aab` once it is signed.
