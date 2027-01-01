# DraftLens — Devpost submission copy (paste-ready)

> Internal note (delete before pasting): fill the two bracketed links after
> the repo is pushed and the video is uploaded. Everything below the line
> is written to paste directly into the Devpost form fields.

- **Project name:** DraftLens
- **Tagline:** A coach's draft room for Fearless Draft — board, series locks, opponent tendencies, and recommendations that show their work.
- **Category:** Category 2 — League of Legends
- **Repository:** [PASTE PUBLIC GITHUB URL]
- **Working project:** [PASTE LIVE URL OR "open index.html from the repo — static, no build step"]
- **Video:** [PASTE VIDEO URL, ≤ 3 minutes]

---

## Inspiration

Fearless Draft changed how League of Legends series are won. A champion
picked in game 1 is gone for both teams for the rest of the series, so a
draft is no longer one board — it's a shrinking pool across five games.
Coaches now track three things at once, on a 30-second pick clock: the
board itself, which comfort picks are already burned, and what the
opponent actually wants to play. Spreadsheets and memory don't survive
that clock. DraftLens is the draft room that does: one screen, the exact
pick/ban order, automatic Fearless locks, opponent tendency charts, and
recommendations whose reasoning is printed next to the score.

## What it does

- **Interactive 5v5 draft board** with the real 20-action order
  (Ban1 B R B R B R · Pick1 B R R B B R · Ban2 R B R B · Pick2 R B B R),
  click-to-assign from a searchable, role-filterable champion pool, undo,
  and a progress stepper that always shows who is on the clock.
- **Fearless series lock:** finish a game and all 10 picked champions lock
  for both teams for the rest of the series (bans never lock). Locked
  champions stay visible-but-marked in the pool, so pool shrinkage is
  something you see, not something you remember.
- **Opponent tendency analytics:** most-picked, most-banned-against,
  first-pick role lean and presence, charted as bars with counts and
  denominators (7/12 · 58%), never bare percentages.
- **Explainable recommendation engine:** top bans/picks for the side on
  the clock, scored from named parts — synergy (named pairs + tag
  combos), counter matchups, role/coverage gaps (engage, frontline,
  peel, pick threat, scaling, siege, damage profile), denial of opponent
  comfort picks, and sample presence. Every point carries a
  plain-language reason. Click a recommendation to play it.
- **Composition check + insight cards:** live coverage matrix, structural
  warnings (all-AD/AP, no engage, no frontline), early-vs-scaling curves
  with the resulting win condition, and data-backed cards (comfort pick
  still open, where they draft first, what the field bans against them).
- **Export draft plan:** one click produces a Markdown plan — board,
  action log, insights, series history — to copy or download.

It is deliberately not a chatbot. The insight is drawn as boards, bars
and score breakdowns a coach can read in three seconds.

## How we built it (methodology)

1. **Model the domain first.** Draft order, Fearless lock semantics and
   pick legality were written as a pure state machine in `src/logic.js`
   (no DOM) and unit-tested before any UI existed. If the rules are
   wrong, pretty bars don't matter.
2. **Real data shape, honestly sampled data.** Tendency math (pick rate,
   ban-against rate, first-pick lean, presence) is computed from match
   records. The bundled dataset is a clearly labelled **sample dataset**
   — 48 illustrative matches (4 sample opponents × 12 games) generated
   deterministically to mimic professional draft records. It is not real
   pro-match data, the app says so on screen and in every export, and
   every rate shows its sample size. Dropping a real scouting export
   into the same shape in `src/data.js` recomputes everything.
3. **Scores must explain themselves.** Each recommendation is a sum of
   named parts with reason strings. A coach who disagrees with a weight
   can see exactly which part to distrust. Scores are decision-support
   heuristics, not win-rate predictions — and the UI says that too.
4. **Design for the pick clock.** Flat broadcast-desk panels, hard
   blue/red side colours that never move, amber for Fearless and
   on-the-clock, tabular numbers, denominators everywhere.
5. **Verify from a second side.** The browser and the Node test suite
   import the exact same `logic.js`. 10 tests cover draft order,
   legality, Fearless semantics, dataset shape, tendency math,
   recommendation legality/explainability, coverage, warnings, and the
   export's honesty labels.

Zero build step, zero dependencies, no account, no tracking — it runs
offline from a local file or any static host.

## JetBrains tooling

- The repo is a first-class **JetBrains IDE project** (`.idea/` —
  WebStorm/IntelliJ module, ES2022 language level, Git VCS mapping).
  Clone, open, run.
- **`.junie/guidelines.md`** commits the standing instructions for
  **JetBrains Junie**: project shape, hard rules (never fabricate data;
  every score explains itself; Fearless semantics are exact;
  offline-first; test every rule), and the design language. An agent
  opening this repo inherits the constraints instead of rediscovering
  them.

## Best AI Story — the honest version

This project was built with an AI-agent workflow, and instead of hiding
that, we made the workflow itself part of the deliverable. The rules the
agent worked under — including the honesty rules about the sample
dataset and the "every score explains itself" rule — are committed as
`.junie/guidelines.md`, so anyone can open the repo in a JetBrains IDE,
point Junie at it, and reproduce the workflow with the same constraints.
We are not claiming a human sat in WebStorm typing every line; we are
claiming the repo is genuinely Junie-ready, the committed guidelines are
the rules the code actually follows, and the test suite proves the
important ones. The AI didn't just write code here — it was held to a
written standard, and that standard ships with the product. For a
coaching tool whose entire pitch is "show your work," holding our own
build process to the same standard felt like the point.

## Challenges we ran into

- **Fearless semantics are easy to get subtly wrong** (bans must not
  lock; locks bind both teams; legality must compose with draft order).
  The pure state machine + tests caught this class of bug by design.
- **Honesty vs. demo polish.** Real pro data wasn't ours to bundle, so
  instead of faking it we built the real analytics pipeline over a
  labelled sample and made sample size a permanent UI element. The
  constraint made the product better: denominators are good coaching UI.
- **Explainability budget.** A single "AI score" is easy; a score whose
  every point has a named part and a sentence is the actual product.

## Accomplishments we're proud of

- A complete Fearless series flow — draft, finish, locks, next game —
  in a dependency-free static app that runs from a file.
- Recommendations a coach can argue with, because the reasoning is
  printed next to the number.
- The same logic module powering the browser UI and the Node tests.

## What we learned

Constraints are features when you surface them: labelled sample data,
visible denominators, and committed agent guidelines all started as
limitations and ended up as the trust story of the product.

## What's next

- Import real scouting exports (CSV/JSON) in the existing data shape.
- Best-of-5 planner: project per-role pool exhaustion across games 3–5.
- Side selection and red-side counter-pick planning.
- Patch-aware pools and per-player (not just per-team) tendencies.

## Built with

JavaScript (ES2022, no framework), HTML, CSS, Node's built-in test
runner, JetBrains IDE project format (`.idea/`), JetBrains Junie
guidelines (`.junie/guidelines.md`). MIT licensed.
