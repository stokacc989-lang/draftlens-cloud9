# DraftLens

**A coach's draft room for League of Legends Fearless Draft series.**
Interactive 5v5 pick/ban board, automatic Fearless locks across a series,
opponent pick/ban tendency analytics, and a recommendation engine that
shows its work — every score breaks down into synergy, counter, role
coverage, denial and sample tendency, with a plain-language reason for
each point.

Built for the **Cloud9 × JetBrains "Sky's The Limit"** hackathon,
**Category 2 — League of Legends**.

**Live demo:** https://stokacc989-lang.github.io/draftlens-cloud9/ · **Repo:** https://github.com/stokacc989-lang/draftlens-cloud9

![DraftLens draft room: opponent tendencies (left), 5v5 board with Fearless locks (centre), explainable ban recommendations (right).](docs/screenshot.png)

## Why this exists

Fearless Draft changed how series are won. Champions picked in game 1 are
gone for both teams in game 2, 3, 4, 5 — so a draft is no longer one
board, it's a shrinking pool across a whole series. Coaches have to track
three things at once, on a 30-second pick clock:

1. **The board** — exact pick/ban order, who is on the clock, what is legal.
2. **The series** — which comfort picks are already burned, and whose pool
   runs dry first.
3. **The opponent** — what they actually pick, what they first-pick, and
   what the rest of the field bans against them.

DraftLens puts all three on one screen, with the reasoning visible.
It is deliberately **not a chatbot**: the insight is drawn as bars, boards
and score breakdowns a coach can read at a glance, not paragraphs to parse
while the clock runs.

## What it does

- **Interactive draft board** — the real 20-action order
  (Ban1 B R B R B R · Pick1 B R R B B R · Ban2 R B R B · Pick2 R B B R),
  click-to-assign from a searchable, role-filterable champion pool,
  undo, and a progress stepper.
- **Fearless series lock** — finish a game and all 10 picked champions
  lock for both teams for the rest of the series (bans never lock).
  Locked champions stay visible in the pool, marked, so pool shrinkage is
  something you *see*, not something you remember.
- **Opponent tendency analytics** — most-picked, most-banned-against,
  first-pick role lean and presence, charted as bars with counts and
  denominators (`7/12 · 58%`), never bare percentages.
- **Explainable recommendations** — for the side on the clock, the top
  bans/picks ranked by transparent parts:
  - *Bans:* opponent pick rate + first-pick threat + presence +
    protecting your locked-in lane from its counter.
  - *Picks:* synergy (named pairs + tag combos), counter (named matchups
    + comp answers), role/coverage gaps (engage, frontline, peel, pick
    threat, scaling, siege, damage profile), denial of opponent comfort
    picks, and sample presence.
  - Every recommendation lists its reasons. Click one to play it.
- **Composition check** — live coverage matrix for your team plus
  structural warnings (all-AD/AP, no engage, no frontline) and
  early-vs-scaling curves for both teams.
- **Data-backed insight cards** — comfort pick still open, where the
  opponent drafts first, what the field bans against them, curve
  comparisons with the resulting win condition, Fearless pool shrinkage.
- **Export draft plan** — one click produces a Markdown plan (board,
  action log, insights, series history) to copy or download for the
  coaching staff.

## About the dataset — read this

The bundled dataset is a **sample dataset**: 48 illustrative matches
(4 sample opponents × 12 games), generated deterministically with a seeded
PRNG to mimic the shape of professional draft records. **It is not real
pro-match data**, and the app says so on screen, in the export, and here.
Every rate is shown with its sample size (`n=12`).

That honesty is a feature, not a caveat: the data layer is one file
(`src/data.js`) with a documented shape — opponent, picks by role and
pick order, bans against, bans by, result. Drop in a real scouting export
in the same shape and every chart, recommendation and insight recomputes
from it. Scores are heuristics for decision support, **not win-rate
predictions**, and the UI says that too.

## Run it

No build step, no dependencies, no account, works offline.

```bash
# Option A — just open the file
open index.html            # or double-click it; file:// works

# Option B — local server
python3 -m http.server 4173
# then visit http://localhost:4173

# Tests (Node >= 18, built-in runner, zero installs)
node --test
```

## How it's built

| File | Role |
| --- | --- |
| `index.html` | Semantic layout: analytics · board · recommendations |
| `styles.css` | Broadcast-desk design system — flat panels, hard blue/red side colours, amber for Fearless/on-the-clock, tabular numbers. No gradient blobs, no glassmorphism, no template hero. |
| `src/data.js` | Champion pool (roles, flex, tags, power curve, damage), synergy pairs, counters, sample opponents + sample matches |
| `src/logic.js` | **Pure logic, no DOM** — draft state machine, Fearless locks, tendency aggregation, comp profiling, scoring, insights, export. Dual-loads in browser and Node. |
| `src/app.js` | Thin rendering layer: renders state, forwards clicks |
| `test/logic.test.js` | 10 tests: draft order, legality, Fearless semantics, dataset shape, tendency math, recommendation legality/explainability, coverage, warnings, export honesty labels |
| `.idea/` | JetBrains IDE project (WebStorm/IntelliJ) — open the folder and run |
| `.junie/guidelines.md` | Standing instructions for JetBrains Junie / AI agents in this repo |

The split matters: because all rules live in one pure module, the exact
code the browser runs is the code the tests verify. There is no second
implementation to drift.

## JetBrains tooling & the AI workflow story (honest version)

This project was built with an AI-agent workflow, and the repo is set up
so that workflow runs inside JetBrains tooling:

- **`.idea/`** makes the repo a first-class JetBrains IDE project
  (WebStorm / IntelliJ IDEA): module definition, ES2022 language level,
  Git VCS mapping. Clone, open, run — no setup archaeology.
- **`.junie/guidelines.md`** is the committed instruction file for
  **JetBrains Junie**: project shape, the hard rules (never fabricate
  data, every score explains itself, Fearless semantics are exact,
  offline-first, test every rule), and the design language. An agent
  opening this repo inherits the constraints instead of rediscovering
  them — including the honesty rules about the sample dataset.

To be precise about what happened: the code was authored in an
AI-assisted session following those same guidelines, and the guidelines
were then committed as `.junie/guidelines.md` so the workflow is
reproducible in Junie. We are not claiming a human sat in WebStorm
typing this; we are claiming the repo is genuinely Junie-ready, the
rules in that file are the rules the code actually follows, and the test
suite proves the important ones. That reproducibility — *the AI workflow
is part of the deliverable, versioned next to the code* — is the story.

## Methodology

1. **Model the domain first.** Draft order, Fearless lock semantics and
   legality were written as a pure state machine and unit-tested before
   any UI existed. If the rules are wrong, pretty bars don't matter.
2. **Make the data shape real, the data itself honestly sampled.**
   Tendency math (pick rate, ban-against rate, first-pick lean, presence)
   is computed from match records, so swapping in real scouting data is
   a file replacement, not a rewrite. Sample size travels with every rate.
3. **Scores must explain themselves.** Each recommendation is a sum of
   named parts with reason strings. A coach who disagrees with a weight
   can see exactly which part to distrust.
4. **Design for the pick clock.** One screen, side colours that never
   move, the on-the-clock slot outlined in amber, numbers with
   denominators, locked champions visible-but-marked. Readable in
   three seconds, detailed in thirty.
5. **Verify from a second side.** The browser runs `logic.js`; Node
   tests import the same file. UI claims (sample size, locks, order)
   are asserted in tests, not just rendered.

## Roadmap

- Import real scouting exports (CSV/JSON) in the `data.js` shape.
- Best-of-5 planner: project pool exhaustion per role across games 3–5.
- Side selection + red-side counter-pick planning.
- Patch-aware champion pool and per-player (not just per-team) tendencies.

## License

MIT — see [LICENSE](LICENSE). DraftLens is a fan-made coaching tool and
is not affiliated with Riot Games, Cloud9, or JetBrains. Champion names
are used nominatively for draft planning; no game assets are included.
