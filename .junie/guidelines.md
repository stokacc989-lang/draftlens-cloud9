# DraftLens — Junie / AI-agent guidelines

These guidelines are the standing instructions for JetBrains Junie (and any
AI coding agent) working in this repository. They are committed to the repo
so the AI workflow is reproducible: open the project in a JetBrains IDE
(WebStorm / IntelliJ IDEA), and Junie picks this file up as project context.

## Project shape

- Static web app, zero build step, zero dependencies. `index.html` +
  `styles.css` + `src/data.js` + `src/logic.js` + `src/app.js`.
- `src/logic.js` is pure (no DOM) and dual-loads in browser and Node.
  All draft rules, scoring and analytics live there — never in `app.js`.
- `src/app.js` only renders state and forwards clicks.
- Tests: `node --test` (Node's built-in runner, `test/logic.test.js`).

## Hard rules for agents

1. **Never fabricate data.** The bundled dataset in `src/data.js` is a
   labelled sample. Keep the "Sample dataset" labelling and the visible
   sample size (n=…) in every UI surface, export and doc that shows a rate.
   Do not present sample numbers as real professional-match statistics.
2. **Every score explains itself.** Any new recommendation signal must add
   a human-readable reason string and a named part in the breakdown.
   No black-box totals, no win-rate claims — these are heuristics.
3. **Fearless rule is exact:** champions *picked* by either team in a
   finished game lock for both teams for the rest of the series.
   Bans never lock. Cover changes with a test before merging.
4. **Draft order is exact:** Ban1 B R B R B R · Pick1 B R R B B R ·
   Ban2 R B R B · Pick2 R B B R (20 actions).
5. **Offline-first:** no CDNs, no web fonts, no external images, no
   analytics. The app must work opened as a local file (`file://`).
6. **Accessibility:** keep focus-visible outlines, real `<button>`s,
   labelled controls, and colour never as the only signal (side is also
   named in text).
7. Run `node --test` after every logic change; add a test for every new
   rule or scoring signal.

## Style

- Plain ES2022 JavaScript, `'use strict'`, no frameworks.
- Design language: flat broadcast-desk panels, hard blue/red side colours,
  amber for Fearless/on-the-clock, tabular numbers. No gradient blobs,
  no glassmorphism, no generic AI-template hero sections.
- Copy is coach language: short, concrete, numbers with denominators.
