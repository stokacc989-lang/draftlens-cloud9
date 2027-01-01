# DraftLens — demo video script (≤ 3:00)

Format: screen recording of `index.html` (1600×1000 or larger), voice-over.
Target runtime **2:40**. Speak at a calm pace; every click below is real —
no mock screens. Record the full draft flow once, then cut dead time
between clicks, not the clicks themselves.

---

**[0:00–0:18] Hook — the problem**
*Screen: DraftLens open, Game 1, empty board.*
> "Fearless Draft means game one's picks are gone for the whole series.
> Coaches track the board, the burned comfort picks, and the opponent's
> tendencies — on a thirty-second clock. This is DraftLens, the draft
> room built for that clock."

**[0:18–0:42] Opponent tendencies (left panel)**
*Screen: point at Most Picked / Banned Against / First-Pick Role Lean.
Switch opponent in the dropdown once to show the charts recompute.*
> "On the left: what this opponent actually does. Most picked, what the
> field bans against them, and where they draft first — every rate with
> its denominator. And yes, this banner matters: the bundled data is a
> labelled sample, n equals twelve per opponent. Drop in a real
> scouting export and every number here recomputes."

**[0:42–1:12] Recommended bans (right panel) + play one**
*Screen: hover the #1 ban card, read its parts. Click it. Click two
more recommendations to move through Ban 1.*
> "Recommendations show their work. This ban isn't a tier-list guess —
> it's opponent pick rate, first-pick threat, and presence, each with a
> reason in plain language. Click to play it. The board, the stepper,
> and the next recommendations update instantly."

**[1:12–1:45] Picks, synergy, composition check**
*Screen: fast-forward through picks by clicking recommendations and
pool champions. Pause on a pick with a synergy reason. Point at
Composition Check filling in.*
> "On picks, the score adds synergy with locked allies, counters into
> revealed enemies, and the coverage gaps your comp still has — engage,
> frontline, peel, damage profile. The composition check fills in live,
> and it warns you before you draft an all-AD comp with no engage."

**[1:45–2:12] Finish game → Fearless locks → Game 2**
*Screen: complete the draft (cut to the finished board), click
"Finish game", show Game 2 with 10 locked chips and locked champions
marked in the pool. Try hovering a locked champion.*
> "Finish the game, and Fearless does its thing: all ten picked
> champions lock for both teams. Bans don't lock. In game two the pool
> itself shows the shrinkage — locked champions stay visible, marked,
> so you plan around the pool you actually have left."

**[2:12–2:32] Insights + export**
*Screen: scroll the insight cards; click Export, show the Markdown
plan, click Download.*
> "Insight cards turn the numbers into decisions — comfort pick still
> open, where they draft first, who out-scales whom. And one click
> exports the whole plan as Markdown for the coaching staff."

**[2:32–2:50] Close — how it was built**
*Screen: back to the full board; end card with repo URL.*
> "DraftLens is a dependency-free static app — it runs offline from a
> file. The draft rules live in one pure, unit-tested module, and the
> repo ships as a JetBrains IDE project with committed Junie guidelines,
> so the AI workflow that built it is reproducible, not a black box.
> Show your work — in the draft, and in the build."

---

## Recording checklist

- [ ] Browser zoom 100%, window ≥ 1600px wide, notifications off.
- [ ] Start from a fresh series (Reset series) so Game 1 is clean.
- [ ] Pre-plan the 20 clicks so the draft tells a story (one synergy
      pair, one counter, one coverage warning avoided).
- [ ] Keep the sample-dataset banner visible in at least one shot.
- [ ] End card: project name, category, public repo URL.
- [ ] Export ≤ 3:00 total; captions on (Devpost judges may watch muted).
