# SetRack · Offline gym log and workout tracker for Android

Log sets, reps and weights on your phone, check your last workout and track strength over time. SetRack works offline without an account. You can back up your training history or export it to CSV.

This repository contains the public website and privacy policy. Install the Android app from Google Play.

- Google Play: https://play.google.com/store/apps/details?id=com.setrack.app
- Website: https://iggykimi.github.io/setrack-web/

<p>
  <img src="docs/session.webp" alt="A session in progress: barbell bench press, three sets logged, with weight and rep controls." width="32%">
  <img src="docs/add-exercise.webp" alt="Add exercise: suggestions ordered by the sets each muscle is still short of this week." width="32%">
  <img src="docs/exercise.webp" alt="Exercise page: estimated 1RM of 93 kg and its chart since October." width="32%">
</p>

## What makes it different

The app does not declare the `INTERNET` permission. Its Android permissions are `VIBRATE`, for the tick when you log a set, and `POST_NOTIFICATIONS`, requested only if you turn on the session in the notification. A script in the app repo checks this against the merged release manifest.

Your data lives in the phone's local storage. You can save a backup file to Downloads, restore it from there, and export everything to CSV. The backup is a documented JSON file, so another tool can read it; the app does not import CSV from other apps.

It is free. There are no ads, no subscription and no analytics.

It suggests exercises by the sets each muscle still needs this week. A primary muscle counts a full set and a secondary one counts half. Estimated 1RM works continuously up to 25 reps (Brzycki 1–10 reps, O'Conner continuation 11–25 reps).

It ships with 145 built-in exercises, three starter programs, optional body tracking (smoothed weight trend, waist and measurements), and an optional smartwatch start/stop reminder, and you can add your own exercises. The app is in 22 languages (the website in 11), in kilos or pounds. You can also try the full PWA in your browser at `/setrack-web/demo/`.

## How it is built

The app is an offline-first PWA wrapped as a native Android app with Capacitor 8. It uses React 19, TypeScript, Vite and Dexie on IndexedDB. Its code is in a private repository.

Release 1.0.27 (December 2026) ships with 452 Vitest unit and database tests and 240+ Playwright end-to-end tests, covering adaptive layouts for phones, foldables and tablets as well as overflow, clipping, accent-clipping, orphan and figure-shift guards. A self-hosted 22-second walkthrough of the live app is embedded on the website (`#como`), alongside an interactive browser demo (`/demo/`).

ESLint rejects any `.ts` function with cyclomatic complexity above 6, more than 40 lines or more than 3 parameters (and caps `.tsx` components at 10 and 75). Before every release, a local gate runs `oxlint`, ESLint, the type check, both test suites and an unused-code check (knip). The layout detectors run the app across all 22 languages at 360 and 300 px wide; 300 px stands in for a large system font.

SetRack is developed with AI coding agents. They work under a written `CLAUDE.md` that I maintain, with the architecture, the formulas, the data schema and the quality rules above.

## This repository

This is the source of the website. All content is static HTML with no external requests. A local script plays the muted demo as it scrolls into view unless reduced motion or data saving is enabled. Native controls work without JavaScript.

- `index.html` and `en/`, `pt/`, `de/`, `fr/`, `it/`, `pl/`, `nl/`, `ja/`, `ko/`, `zh-tw/` hold the home page in 11 languages. Spanish is at the root.
- Each language has a privacy policy page, for example `privacidad/` and `en/privacy/`. The home page also carries the full policy, because `/` is the URL registered in Google Play.
- `build/texts.mjs` holds all the text, `build/build.mjs` writes the 22 pages and `sitemap.xml`, `build/webp.mjs` reads the real WebP sizes, and `build/check.mjs` validates them (JSON-LD with 3 nodes, screenshot dimensions, lazy exercise picker, direct demo link, section nav, trust chips, robots and social metas). Run `node build/build.mjs` and `node build/check.mjs` from the repo root and commit the output. Do not edit the generated `index.html` files by hand.
- `assets/` has the stylesheet, the icon, the app screenshots per language (`assets/img/`) and the Open Graph images.
- `fonts/` has Archivo, self-hosted, with its OFL license.
- `DESIGN.md` records the design direction and the claims the site may make.
- `docs/` has the screenshots used in this README.

GitHub Pages serves the `main` branch from the root. There is no build step on GitHub: a push to `main` publishes the committed files.

Bugs and questions: https://github.com/iggykimi/setrack-web/issues
