# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

GymForge — a personal self-improvement PWA (gym, looks, mind, football, padel, money, uni) that the owner
uses daily. Deployed at https://huffman010101.github.io/gym/ via GitHub Pages.

**FINdr (the `huffman010101/website` repo) is a completely separate, unrelated app and must stay
unlinked from GymForge.** No shared routes, no cross-links, no shared deploy. These two previously
shared a Pages site and one deploy wiped the other — do not reintroduce any coupling.

## Commands

```bash
npm run dev          # vite dev server
npm run build        # tsc && vite build && node scripts/inject-sw-precache.mjs
npm run preview      # preview the built output
```

There is **no test script and no linter**. `npm run build` runs `tsc` first, so it is the type-check
gate — a build that passes means types are clean. Always build before committing.

### Verifying changes (no test framework)

Playwright is installed **globally**, not in `node_modules`, and it is CommonJS:

```js
import pkg from '/opt/node22/lib/node_modules/playwright/index.js';
const { chromium } = pkg;
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
```

Serve the build and drive it:

```bash
cd dist && python3 -m http.server 8800 &
```

Two gotchas that have each cost real time:

- **Pre-seed the API key** or an `ApiKeySetup` modal covers the whole viewport and every click times out
  with "intercepts pointer events":
  ```js
  await page.addInitScript(() => localStorage.setItem('gymforge_api_key', 'test-key'));
  ```
- **Navigating to `#/page?tab=x` directly is unreliable** for tab assertions (HashRouter + the
  `useSearchParams` initialiser). Load the page, then click the tab button:
  `await page.click('button:has-text("Tab Label")')`.
- Several headings are CSS-uppercased. **Use case-insensitive regex** when asserting text, or you will
  report present content as missing.

## Deploy

`.github/workflows/deploy.yml` triggers **only on push to `main`** (plus `workflow_dispatch`). It
deliberately does not trigger on other branches: the `github-pages` environment rejects them, and
because `concurrency.cancel-in-progress` is true those doomed runs used to cancel the real deploy.

The push webhook sometimes does not create a run. When that happens, trigger it manually rather than
assuming it will appear:

```bash
gh api -X POST repos/huffman010101/gym/actions/workflows/deploy.yml/dispatches -f ref=main
# check it: gh api 'repos/huffman010101/gym/actions/workflows/deploy.yml/runs?per_page=1' --jq '.workflow_runs[0] | {head_sha, status, conclusion}'
```
(The GitHub MCP tools are retired; `gh` GraphQL porcelain is refused — use `gh api` REST only.)

**Start every session with `git checkout -B main origin/main`** and commit there. A fresh session checks
out its own `claude/*` branch, whose history is unrelated to `main`; pushing "main" from it once silently
deployed nothing. Never push the session branch to `main` — merge `main` into it instead if a hook needs it pushed.

Runs regularly sit in `queued` for several minutes before `in_progress` — that is a slow runner, not a
failure. Confirm `conclusion: success` before telling the user it is live.

The `actions_list` MCP response is far too large for one tool result. Read the saved file with python
and print only the fields you need.

## Architecture

Vite + React 18 + TypeScript SPA, **HashRouter** (required for GitHub Pages), Tailwind, lucide-react.
`base: './'` in `vite.config.ts` so the app works from a subpath.

- `src/App.tsx` — every route is registered here; one page component per top-level section. Home is in the main bundle, every other
  page is lazy (`page()`), preloaded 1.5s after open, precached for offline; a missing file after a release reloads once. `gymforge_chunk_reload` is in sessionStorage.
- `src/pages/*.tsx` — the sections. Each is self-contained and follows a consistent shape:
  a `type Tab` union, a `TABS` array, a `useSearchParams`-seeded `useState<Tab>`, then one
  `{tab === 'x' && ( … )}` block per tab.
- **Cards, not folds (v120).** Every tab is a `<Deck>` (`src/components/Deck.tsx`) of short cards; a tap opens a full-screen
  `Sheet` with previous / next. A page's own `Fold` / `Block` / `GFold` / `Card` / `Technique` helper is a card because it has a static
  `asTopic(props) => TopicProps`; put it directly in a `<Deck>` (maps and fragments are fine), and anything that is not a card takes
  the full width. "Title — rest" splits into title and line; "Step 3 — …" and "1. …" put the number on the card. Icons and lit-muscle
  figures come from the title in `topicLook.ts` (first match wins). Never nest a Deck in a card's children (a sheet holds one history
  entry so the back gesture closes it). Do not bring back long intro paragraphs: `OneThing`, then cards. The page *frame* is
  shared: `SectionHeader`, `TabBar` and `OneThing` (the "If you only read one thing" box that opens
  every tab) live in `src/components/Hud.tsx`.
- **One J.A.R.V.I.S. palette, switchable.** `tailwind.config.js` remaps cyan/pink/purple/sky/indigo/blue/
  teal/fuchsia/violet to an ACCENT palette and orange/yellow to a SECOND palette. Both are CSS variables
  (`--a-50…950`, `--g-50…950`) generated per theme under `html[data-theme]`; `src/lib/themes.ts` names the
  themes, `ThemePicker` (Home) switches them, and the choice is `gymforge_theme` (synced). Keep theme ids
  in step between the two files. **Never hardcode cyan/gold hex or `rgba(34,211,238,…)`** — use
  `rgb(var(--a-400) / 0.5)` (in SVG put it in `style`, not a presentation attribute). Red, rose, emerald,
  green and amber are left alone because they carry meaning (warning, good, caution, status).
- Content is hardcoded arrays of `[title, description]` tuples passed to those helpers. Adding content
  means adding tuples, not new components.
- `src/components/` — cross-section pieces (`BottomNav`, `SearchBar`, `ApiKeySetup`, `Hud`, `Jarvis`,
  `LockIn`, `WhoopPanel`, `FocusMap`) plus a few large interactive components rendered as a tab
  (`KnowYourself`, `FaceDossier`, `MealPlanner`, `BookNotes`). `DailyPlan` sits on Home under J.A.R.V.I.S.:
  today's priorities, week goals (`gymforge_week_<Monday>`; on Sunday they target the coming week) and a
  7-day strip. Every day uses `gymforge_plan_<YYYY-MM-DD>` in LOCAL dates, so a planned day becomes
  that day's plan automatically. Housekeeping deletes only past days — never future ones.
  `MindFocus` sits above it: one Mind focus at a time (`gymforge_mindfocus`), a daily rep and trigger, and a
  one-tap evening answer (`gymforge_mindfocus_log`) that also feeds the J.A.R.V.I.S. check-in prompt.
  `DailyAffirmation` sits above that: one line a day from `DAILY_AFFIRMATIONS` (myNotes.ts), logged in
  `gymforge_affirm_log`.

### Gym is one section — condensed (2026-12-04, at the owner's request: "too much info")

`/programs` (titled **Gym**) has FOUR tabs (`GROUPS` in Programs.tsx; page + session data ≈ a third of the old ~1,000 lines):
**★ Plan** (the cycle + four session cards + "How to run it"), **Track** (`bulk`: LiftTracker, BulkCheck, "the bulk in
short", sets-per-muscle line · `history` WorkoutHistory · `physique`), **Food** (`meals` BulkMealPlan · `food` FoodLog · `ai` Plan, all
`embedded`) and **Daily routine** (`posture`). Old ids `push/pull/legs/core/rules/recovery` alias to `plan`, `mobility` to
`posture` (`ALIAS` in resolveTab). Old routes `/plan`, `/food`, `/physique` are `<Navigate>` redirects to `?tab=ai|food|physique`.
Embedded in Gym, the AI page (Food → Calories (AI)) shows only the calorie/macro targets and AI meals — its own AI
workout, the Training customise block and workout generation are hidden, because the fixed plan is the training. The AI
meals are cached in `gymforge_ai_meals` and only regenerate on Rebuild or a retaken quiz — do not reintroduce generate-on-mount. **Keep it condensed: every rule stated once, each
session exists once (no separate detail pages), new detail goes behind a tap — not a new section.**

**Kickboxing days** are a setting (`gymforge_kickboxing_days`, getDay numbers; an EMPTY list means "on a break"). He is on a break
until **2027-01-20**, then Tuesdays, technique (said 2026-12-22): `kickboxingDays(date)` gives [] before `KB_RETURN` and [2] after, by
itself, until the picker is touched — that stamps `gymforge_kickboxing_set` and his stored choice then applies on every date. Always
pass the date (`isKickboxingDay(d)`). It is picked in `KickboxingDays.tsx` (Gym cycle card and Combat → Every
strike). `kickboxingDays()`/`isKickboxingDay()` in cycle.ts drive the leg-session rule, `todaysSession()` and the +300 kcal in
intake.ts — never hard-code Tuesday. Each picked day also has a type, technique or sparring (`gymforge_kickboxing_types`,
`kickboxingType(dow)`, default technique): it shows in `todaysSession()`'s title ("Kickboxing · sparring"), Home's day
strip ("KB sparring", red) and the cycle card's usual week. If the next session would put Legs on or the day before a
kickboxing day, `nextSession()` already skips to the next one that fits (that is the "swap with the next upper day").

**The plan — v111 (2026-12-21): a 7-day rotation, not tied to weekdays.** History: his own four-session plan (12-11) → a 5-day
Upper/Lower trial (12-14 → 12-19, rejected: do not re-propose an upper/lower split) → his four sessions in an 8-day rotation (v105/v106)
→ v107 fixed 5-day week, after he said "put whatever plan you think will maximise my gains but make sure there's that routine of incline
reps and that legs is only once a week" (answers: heavy incline DB press stays 4 × 4-6, rep out to 7 then +2.5; 5 lifting days; ~60 min;
heavy incline and heavy seated press on SEPARATE days) → v109 rest after Legs, leg press dropped → v110 Bayesian curl on Pull, a second
row on Chest & Back → v111: "make sure it's not tied to specific days a make it push pull shoulders legs rest then whatever u want in
that specific order". His answers: after the rest "whatever would make the most sense" (→ Chest, Back & Arms, rest); "Pull shud have
biceps shoulders shud j be shoulders" (arms' second hit moved to Chest, Back & Arms); T-bar "whatever's most optimal for strength and
aesthetics" (→ chest-supported T-bar row, wide grip, replaced the wide-grip cable row). Checked against his "Training Programming
Reference" (`docs/training-reference.md`, see **Plan check**). v112 (2026-12-22, "look at my gym workout… optimise my program ask me
questions"): his answers — width is the priority, extra side-delt sets on Push AND Shoulders (12 → 14); rear-delt fly stays on Shoulders;
leave calves and glutes; session time doesn't matter; keep the machine chest press (a second incline day was offered and declined — superseded by v114); neck
at home on rest days; trains in the AFTERNOON; bag class rarely; nothing hurts; his gym has a chest-supported T-bar machine. v114 (2026-12-22, "I like having machine press and incline press in the same
session"): machine chest press moved from Day 6 to Push, straight after the heavy incline, replacing the high-to-low fly; Day 6 opens with
a LIGHTER incline (`incline_light` 3 × 6-8) so chest is still hit twice a round. Owner's
choices (do not override): the order Push → Pull → Shoulders →
Legs → rest; legs ONCE a round (no second leg day, no leg work on upper days); chest pressing and the heavy shoulder press on different
days; goal = very strong, powerful upper body, fast strong lower body, visible abs; fat loss by RECOMP, not a cut.

**The rotation** (`src/lib/cycle.ts`, v111): `CYCLE` = push, pull, shoulders, legs, chestback; `SPLIT` = push, pull, shoulders, legs,
rest, chestback, rest (Day 1-7, NOT weekdays). Only sessions logged on or after `ROTATION_START` ('2026-12-21') count (`rotationHist`,
oldest first); `PLAN_START` stays exported for deload.ts. `walk()` replays them: each logged session is found forward from the current
position; sessions passed over become owed (with their round number) and are done first next; leading rest slots are skipped and
wrapping past Day 7 starts a new round. `decide()` picks today: a rest slot is only taken if he trained yesterday (else it is skipped —
a day off already happened), and the day after Legs is always rest (`afterLegs`). A missed day just waits — nothing is skipped. Legs is
blocked on or the day before a kickboxing day and within `LEGS_GAP` (6) days of the last Legs: the next candidate goes first (`extra`);
if only Legs is left it is rest with `owedLegs`. `slot`/`doneSlots`/`todaySlot` are SPLIT indices (Day 1 = 0) — the cycle card's "Your
rotation" tiles. `upcoming(days)` simulates forward with `decide` (the "next 7 days" strip and `todaysSession()` for future dates).
Simulated from 2026-12-21: follow it → Pu Pl Sh Lg – CBA – repeating; miss a day → everything waits a day; KB Tue → Pu KB Pl Sh Lg – CBA;
KB Fri → Pu Pl Sh CBA KB Lg – (rest after the owed Legs). Weekly things (`workoutsThisWeek`, This week's weights, the meal plan's
weekday labels) stay calendar-week. `sessName()` takes any string. NO weekend football (said 2026-11-30).

**Sessions** live in `src/data/gymPlan.ts` (`SESSIONS` in rotation order, `ANKLE_ROUTINE`, `RULES`). Still out: weighted dips, barbell
bench and push press (wrists). Session times are estimates from sets, rests, ramp sets and ~1 min setup an exercise. **Push** (Day 1,
~60): warm-up → med ball shot-put (`mb_shotput`) → incline DB press (heavy 4 × 4-6, `since: STRENGTH`) → machine chest press 3 × 8-10 (`chestpress`, v114, `since: MOVED` + `moved`) → **A** lateral 4 × 12-15
(`lateral_push`: priority) + overhead extension (`ohtri`, before pushdowns while fresh) →
**B** pushdown + machine crunch (`machine_crunch`, v113, his request; replaced `cablecrunch`, now LEGACY; the same id is on Day 6 so both share one progression). **Pull** (Day 2, ~60): warm-up → explosive pull-up → weighted pull-up (heavy 4 × 3-5) → row → pulldown →
Bayesian curl (`bayesian`, v110 — replaced the incline curl `curl`, now LEGACY) → incline hammer curl (`incline_hammer`; old `hammer` is
LEGACY). **Shoulders** (Day 3, ~60, shoulders only, his words): warm-up (`warmup_sh`) → landmine punch press 3 × 5 each side
(`landmine_press`, allowed) → seated DB press (heavy 4 × 4-6) → **A** lateral 4 × 12-20 + rear delt → single-arm cable lateral 4 × 12-15
(`cable_lateral`) → ab wheel 3 × 6-12 (`ab_wheel`, here so abs are never on consecutive days). **Legs** (Day 4, ~85, no leg press — `legpress` is LEGACY; cut the
Copenhagen, then the 4th leg-extension set): warm-up → box jump 3 × 3 (`jump`, back in v113) → sprints 4 × 20m → trap bar (heavy, `emptyBar`) → Bulgarian split squat 4 × 6-10
(`bss`, one leg then straight into the other) → seated leg curl (`feeder`) → **A** leg extension 4 × 12-15 + calves → Nordic 3 × 3-5 →
Copenhagen → farmer carry (moved from Chest & Back in v111). Box jump was dropped in v107 because the bag class had jumps; he rarely does that class, so it left a power gap. **Chest, Back & Arms** (Day 6, ~75, no
heavy lift, a rest day either side): warm-up (`warmup_cb`) → scoop toss (`mb_scoop`) → lighter incline DB press 3 × 6-8 (`incline_light`, v114, untracked) → chest-supported
T-bar row, wide grip 3 × 8-12 (`tbar_row`, tracked, v111; `wide_row` is LEGACY → chestback) → seated cable row 2 × 10-12 (`cable_row`)
→ **A** pec deck (`pecdeck`) + straight-arm pulldown (`straight_pd`) → face pull (moved from Push in v112) → **B** preacher (`feeder`) + single-arm pushdown (the
second arm hit of the round) → hanging leg raise → machine crunch. Abs 3 days a round (Push, Shoulders, C·B·A). Rest days: neck, steps, and 20-30 min easy cardio on Day 7 (v113, `RULES`). Ids out of the plan
but kept in history: `fly` (v114), `cablecrunch`, `fly_low`, `incline_machine`, `warmup_upper`, `warmup_legs`, `shrug`, `curl`, `hammer`, `legpress`, `wide_row`, `neck_pull`, `neck_sh`.
**Home extras** (`EXTRAS`, `isExtra()`): **`NECK_ROUTINE`** (id `neck`, v112, ~8 min of band work on both rest days: `neck_flex/_ext/_side`,
ticks only; it replaced both gym neck slots), **`ANKLE_ROUTINE`** (id `ankle`, drills `ankle_evert/_tib/_balance/_hop`) and
**`HOME_BAG`** (id `bag`, "Home: bag class", v102 2026-12-20: "say the specific things I do… simulate as if I went to the gym";
he is SOUTHPAW, wants full Muay Thai at home incl. knees/teeps/elbows, has ONE 12kg weight; his bag is FREESTANDING (base + bag, said 2026-12-20): `BAG_SETUP` in homeClass.ts
(a fold on the class card) — sand in the base, on a mat, tallest setting, low kicks to the lowest part of the bag and never the base,
light clinch grip (it tips), use the rebound): rope 2 × 2 min → `bag_mobility` dynamic stretches (no holds over
~60s before power — Chaabene/Behm 2019) → `bag_jumps` primer (broad jump + skater bound, stick; pogo hops if the ankle is sore) →
`kb_swing` speed swings 12kg 3 × 10 → `shadow` 2 × 2 min → `bag_tech`/`bag_power`/`bag_cond` 6 × 3 min → **A** band face pull +
external rotation → `neck_band` → `bag_ankle` (no hops) → `bag_cooldown` static 30-45s. ~55 min. **Four classes** in
`src/data/homeClass.ts` (`HOME_CLASSES`: left cross + left kick · hooks, rolls, clinch knees · teeps, kicks, elbows · counters +
switch kicks), each with a brief, "watch all session", and a script for 2 shadow + 6 bag rounds (combos, cue, fault), written
southpaw (`SOUTHPAW_KEY`). `gymforge_bag_class` = the next class; a bag workout stores `cls` at Start and finishing it moves the
class on by one (v104: the Finish summary asks Sharp / OK / Sloppy — `rateClass()` logs `gymforge_bag_log` and Sloppy puts the same class back up); `HomeClassCard` (bag card on the Plan, with 1-4 picker; locked at the top of the workout) shows it, each round
exercise lists its rounds' scripts, and the round timer shows the running round's combos + cue (`roundScript`). `strikesIn()` reads each round's combos; the strikes it finds show as picture cards ("Learn the moves first", "Show me" per round) that open the 3D sheet over the workout, with one-line keys on the running timer. Max 2 a week, skipped in deload
weeks, never the day before Legs if done hard (all in its note). The wrist curls dropped out — strikeManual still prescribes them.
Extras are NOT in `SESSIONS` or `Sess`: `SessId = Sess | 'ankle' | 'bag' | 'neck'`
is used only by workouts (`sessionById`, `sessName`), and everything that reads "a gym workout was finished" ignores them —
`loggedSessions()` (CYCLE filter), `finishedToday`, `workoutsThisWeek()`. Intake's eat-now ignores the ankle and neck routines (`isMini()`); a bag
session active or finished today adds +300 kcal in `dailyTarget()` (not on top of a kickboxing day). A rest day's
`todaysSession()` mentions it. The old "Muay Thai home session" note in docNotes (push press, weighted uppercuts, split squats)
is now a two-line pointer here.

**Round timer** (bag work): an exercise with `round` (seconds) shows ▶ instead of ✓; tapping it sets `phase: 'work'`,
`workEx`/`workSet` and reuses `restEnd`/`restFor` as the round clock (red bar, "End round"). One beep at 10 s left, the bell at 0,
then `endRound()` ticks that set and starts the exercise's `rest`. It ends itself even if the round finished while the app
was hidden (the bell only sounds if it ends on screen).

**Every exercise is defined once there** — log type, rest, `step`, `load`, `bw`, `track`, `since`, `heavy`, plus (2026-12-11):
- `mode` — the tag: explode / throw / heavy / squeeze / prehab (`focusOf()`; untagged exercises — farmer, leg raise — show
  only their cue, never the Squeeze "to failure" text).
- `progression` — `double` (the tracker's `advise()`, unchanged; every weighted lift), `ballistic` (throws, sprints, jumps:
  no auto increases, no failure prompts; the ball weight is kept), `hold` (Copenhagen: +5s to the top, then
  "harder variant"), `bodyweight` (Nordic, leg raise: +1 rep to the top, then "add load or a harder variant"), `none` (warm-up and
  routine ticks). The farmer carry is `double` with reps in metres (`unit: 'm'`) and its own rule in `suggest()` (all sets at
  40m → +step) — it never goes through `advise()`. `guide()` in workouts.ts turns any progression into the workout's pre-fill and
  "This time:" line. Epley bests, trophies, the Finish "next weights" and `volume()` count only double lifts in reps.
- `superset` — a group letter; the first listed is A1, the second A2. **Each member's own `rest` runs after its set**: A1 with
  rest 0 goes straight into A2 (no timer), A2 starts the rest (a pair with rest on both alternates). The Plan numbers a
  superset as one item (`itemNumbers`, `supersetOf`) and its head line reads the rests.
- `feeder` (leg curl, preacher: 1 feeder set ~50% × 8) and `emptyBar` (trap bar: empty bar × 5 before the ramp).
`plannedSets("2-3 × 3-5")` = 2. The tracker's `LIFTS` (`track: true`) and `LIFT_SESSION` (plus the LEGACY map for old ids) are
derived from `SESSIONS`. Keep the Track sets-per-muscle line and `TRAINING`'s numbers in step with the build's printout (v114, per 7-day round: biceps 16.5,
lats 15, triceps 16, mid back 14.5, rear delts 13.5, chest 13, side delts 14, abs 13.5, hamstrings 10, quads 10, glutes 8, front
delts 9, calves 3; traps 8, forearms 7.5). Every counted exercise also needs a `WORK` entry and an RIR (`rirOf()`,
from the mode tag; untagged farmer and leg raise carry `rir`).

**Plan check** (2026-12-20, owner's rule: "after any plan change, run the section 10 checks and print failures"):
`docs/training-reference.md` is his reference; `src/lib/planCheck.ts` runs its §10 checks against `SESSIONS` using `WORK`
(primary 1.0 / helper 0.5; throws, jumps, sprints, landmine press, warm-ups and extras not counted), and `scripts/check-plan.mjs`
prints them — it runs inside `npm run build` (never fails it) and as `npm run check:plan`. Legs are exempt from "≥ 2× a week"
(his choice) but quads and hamstrings must stay ≥ 10. Weekly sets = each session's sets × its count in `SPLIT` × 7/7 (`PER_WEEK`; SPLIT is 7 days); consecutive-day pairs come from SPLIT, cyclic, skipping rest.
Known failures in v114 (reported to him): front delts 9 (both heavy presses hit them hard), glutes 8 and calves 3 under 10 (legs
once a round); rear delts on back-to-back days, Pull → Shoulders (rows, then the rear-delt fly — his choice to keep it there).
Every other back-to-back clash is gone (v112 moved the face pull to Chest, Back & Arms).
Checks 1 (every upper muscle 2×) and 3 (nothing over 25) pass since v107. "~10 per session" passes up to 11.
When you change the plan, read the printed result and tell him any new failure.

**Plan look (v100, 2026-12-20, "make the layout look cool"):** Eat today is a ring (eaten share, or the 7am→10pm pace when
nothing is logged) + the big kcal number + Protein/Carbs/Fat tiles (`targetMacros()`). `CycleCard` ("Your rotation", v111) draws Day 1-7 as 7 tiles (SPLIT)
(emerald ✓ = `Next.doneSlots`, filled = today/next, rest dashed) and the next 7 days from `upcoming()` (kickboxing days red); the kickboxing picker folds under "Kickboxing days". Session cards have a big cycle
number, an "N exercises · N sets · heavy lift" line, mode chips and rest on each row, and supersets boxed as one group.
The next card and Eat today use their own gradient classes, not `bg-[#111]` — the modern look's `!important` border on
`bg-[#111]` would hide the highlight.
**This week's weights** (`WeekPlan.tsx`, v101, owner: "make sure it's updated every week from the past session"): under the cycle
card, folded. Last week's summary (gym sessions of 5, home, bests, weights going up) and, per session, every weighted
exercise's best set last time → this week's target (`suggest()`, the workout pre-fill). Computed on every open, so it updates
after each session; the week turns over on Monday (on Sunday it shows the coming week). "Copy this week's full plan"
(`weekPlanText()`) gives every session as text with the targets. The claude.ai plan page is a static snapshot — a cloud
session cannot read his synced gist (sessions are bound to repos), so the live weekly plan lives here.
Plan order (v116): the next workout's card with Start → Eat today → the cycle → This week's weights → **All workouts** (the other session cards, then the home extras) → **Guides**: The whole game (`THE_GAME`) → folds **Abs, fat loss, muscle and strength —
the playbook** (`PLAYBOOK`: abs routine and why ab work doesn't burn belly fat, recomp how/judge/abs-first, muscle, strength drivers,
fight speed-strength, strength killers, realistic targets) → **Sets, reps and how to do them**
(`SETS_BY_GOAL` + `HOW_REPS`), **Warm-up sets** (`WARMUP_SETS`), **Before you train** (`BEFORE_TRAINING`, pre-workout food;
caffeine 200-250mg — a double espresso is only ~130-150mg) → **How your
weights go up** (`PROGRESSION_EXAMPLE`, a worked incline example at his real weights — best 40kg × 5 per hand unassisted,
42.5 with a spot (2026-12-06), so 4 × 4-6 starts at 40 and rep-outs to 7s before 42.5 — that must match `advise()`) → How to run it (`RULES`; deload when
2+ lifts go backwards twice or joints ache, else every 6-8 weeks) → **Adjusting food** (`ADJUSTING_FOOD`) → **How to train
for muscle** (`TRAINING`). His gym's dumbbells go up in 2.5kg, so every `kg per hand` exercise has `step: 2.5`. Every
heavy-lift workout shows ramp sets from `warmupSets()` (≈50/70/85%, rounded down to the step; pull-ups: bodyweight then half
the added weight).

**v104 additions (2026-12-20, "think of what else you can add" → he picked all four training ideas + body scans):**
- **Strength targets** (`STRENGTH_TARGETS` in gymPlan.ts = PLAYBOOK's "realistic targets"; `StrengthTargets.tsx` on Track → Lifts &
  weight, under the tracker): bars of best Epley max vs the target's, from `exerciseHistory`. Pull-up compares the ADDED part (bodyweight
  in the total made 20kg read as 81%); farmer = kg per hand on a 40m set (shorter scales down); bodyweight targets use
  `latestBodyweight()`. LiftTracker's `GOALS` dropped incline/ohp/pullup/trap so each lift has one target.
- **Deload week** (`src/lib/deload.ts`, `gymforge_deload` {start, skip}): `deloadDue()` = 2+ tracked lifts whose best e1RM fell two
  sessions running (current range, only sessions after the last deload) or 6+ weeks since the last deload / `PLAN_START`, and only
  with a gym workout in the last 14 days. `DeloadCard` tops the Plan: Start (7 days) / Not now (asks again in 14). In the week, Start
  halves the sets (`deloadSets`, ticks stay whole, extras untouched) and stamps `deload: true`; the workout pre-fills last time's
  weight at the bottom of the range ("4+ reps left"), shows no trophies, and `finishWorkout` writes no lift-tracker entry — and
  `exerciseHistory`/`previousSets` skip deload workouts, so a light week never reads as a stall. The cycle still counts them.
- **Body scan** (`src/lib/bodyscan.ts`, `BodyScan.tsx` at the top of Track → Physique, `gymforge_bodyscan` one per date): imports the
  Boditrax account export (multi-section CSV; reads ONLY the "User Scan Details" section, never name/email/DOB/logins). Two layouts:
  `ScanTimeUtc,Measurement,Value` (2026-12, has `FatPercentage`) and `BodyMetricTypeId,Value,CreatedDate` (US dates) — columns by
  name; no % row → FatMass ÷ BodyWeight. Manual Add too. Shows fat %, fat kg, muscle, visceral, a bar to the abs range (10-12%,
  `ABS_PCT`), and a trend only for scans 21+ days apart. **Never hardcode his scan numbers in the repo.** The honesty note
  (BIA swings 1-3% with water) stays.

**Eat today** (top of ★ Plan, `src/lib/intake.ts`): the ONE daily target — RECOMP since 2026-12-20: 3,100 kcal / 180g protein
(180-200), fat 80, carbs the rest; +300 on a kickboxing day or a home bag day (not both). The base moves in stored ±150 steps
(`gymforge_recomp_steps`, synced; `recompVerdict()`): 14-day trend losing faster than 0.35 kg/week → +150 (14+ days after the last
step); 28-day trend ≥ −0.1 AND waist (Physique) not down over 21+ days → −150 (28+ days after the last step); floor 2,800. "Lifts
going backwards 2 weeks running → +150" is a manual button on Track's **Recomp check** (BulkCheck.tsx, which also lists and undoes
steps). With no waist logged the app never takes calories off. The card notes "estimated ~250-350 under maintenance; the 14-day
weight trend decides". The Fuel log and the
embedded AI page use the same `targetMacros()`. Shows eaten-so-far vs a 7am→10pm pace only when today has a fuel log
(`gymforge_food_<UTC date>`), and one "eat now" line keyed to what the app knows: time, kickboxing day, workout in progress,
workout finished in the last 2 hours. He trains in the afternoon, so lunch is the pre-workout meal; a rest day in the rotation (`nextSession().rest`) skips it. Recomputed on
every open and when the app returns to the foreground.

**Workout mode** (gym-log style, in GymForge's own look — no copied branding): each session card has **Start**, which
opens `WorkoutSession.tsx` in place of the Plan: per exercise a SET · PREVIOUS · KG · REPS · ✓ table (`log` in gymPlan.ts:
`kg` / `reps` / `tick`; `+kg` header on dips and pull-ups), pre-filled grey with `suggest()` — the tracker's `advise()` double progression applied to EVERY
weighted exercise from one history (`exerciseHistory`: tracker entries + finished workouts) — else last time. Ticking an empty row uses the grey numbers; a kg row with nothing to fill is
flagged red, not saved. Ticking starts the rest timer (`rest` per exercise: 3:00 on heavy lifts), with ±15s/Skip and a
vibration at zero; a screen wake lock is requested. The in-progress workout is `gymforge_workout_active`, saved on every
change (survives refresh; Hide → a Resume banner). Finish (`finishWorkout` in `src/lib/workouts.ts`) saves done sets only to
`gymforge_workouts` (newest first, cap 200) with new bests (Epley, bodyweight added on dips/pull-ups), writes tracked lifts
into `gymforge_lifts` as that day's entry, and shows a summary with next session's weights for every weighted
exercise. Each exercise in a workout shows "This time:" (the `advise()` message — why the weight went up or stayed, or a
first-time instruction) and a focus chip from `focusOf()` in gymPlan.ts — Explode (speed work), Heavy (the strength lift:
no squeeze, stop 1-2 short) or Squeeze (size work) — with the one form cue from `CUES`. An in-progress workout is lined up with the current plan on load (removed exercises dropped, new ones added). Track → **History** lists finished workouts.
The workout screen (2026-12-10, "million pound app"): a sets-done progress bar under the sticky header, finished
exercises fold to one line (tap to reopen), a trophy on any set that beats that exercise's best estimated max
(`priorBest`/`epley` exported from workouts.ts) plus a count in the header, a light haptic per tick, and at rest end
vibration PLUS a two-tone WebAudio beep — iPhone Safari has no `navigator.vibrate`; the AudioContext is unlocked on each
set tick (a tap) and the iPhone silent switch still mutes it. The Finish summary sits at the top of the Plan with stat
tiles (time, kg lifted, sets, bests) and "Workout N this week" (`workoutsThisWeek`). The Plan's session-card rows show
`suggest()`'s next weight under the set count (and its message under "Next time" when tapped), so the weight is visible
before Start. Finished
workouts name their session in `loggedSessions()`, so they drive the cycle; once one is finished today the Plan points at
the next session. No notifications — vibration and an in-page beep only. Exercise ids in gymPlan.ts are permanent (history is keyed on them);
the tracked ones match LiftTracker ids, Push's lateral raise is `lateral_push` so it stays out of the tracker.

**LiftTracker** (`gymforge_lifts`): double progression + stall detection. A lift whose range changed carries `since`
(2026-11-30); sets before it are "old range" (`oldRange`) and excluded from best/stall/gain. When you change a lift's range,
update its `since`; if the lift only moved to a later slot in the session, add `moved: true` so `advise()` says "expect fewer reps" at the
same weight instead of "new range, start one step up". Each entry logs every set (`sets`, optional; kg/reps stay as the best set). `advise()` turns the last
session's working sets into a "next session" verdict. Since 2026-12-20 (owner's rule, reference §7): EVERY set at the top (and all
planned sets logged) → add weight, judged on the weakest set (old higher-rep
sets convert from e1RM, at the BOTTOM of the range, never below last+step) — UNLESS the jump is too big to land in range
(Epley on the LOGGED reps, no reserve assumed — the conservative version is the one that simulated clean): then same weight,
aim the lowest set one rep past the top, and the message says how many reps make the jump fit ("rep out, then jump"); otherwise
same weight, +1 rep on the LOWEST set. `Advice.perSet` carries per-set targets (last reps, lowest +1) for the workout pre-fill,
its "target" line and the tracker. It drops 10% only after two sessions under the range at one weight where the second added no
rep in total — after a jump you land low and climb, which is not a stall. Simulated 2026-12-20 (700 runs, 28 exercises × 5
growth rates): vs the old set-1 rule, ~30% fewer weight increases, drops after the first sessions 39 vs 55, add-then-drop bounces
1 vs 10. `PROGRESSION_EXAMPLE` follows it. Rows default to the plan's sets (`planSets`: 4 heavy, else 3 unless `sets`). Lift ids
are permanent — history is keyed on them.

Cut in the condense (do not re-add as sections; the owner can ask for any back): the fight-power and strength cards, the
weekday day cards, the separate Push/Pull/Legs/Core/Recovery/Rules pages and their notes and folds (back definition,
weighted pull-up progression, back protection, weak-ankle ramp, Copenhagen guide, Pallof progression, lower-ab pooch,
visible abs, recovery blocks), Lean Bulk's long blocks (timeline, lock-in, stalled list, rock-hard explainer, weekly-sets
table, day-calories table, clubbing, lean-bulk setup, jawline — each now one line in Track), and the posture folds
(hands-behind-back, wall test, chin-tuck progression, leaning forward, posture and the face). The theory behind fight
power lives in Combat → Strength & Power (`/combat?tab=gym`).

**v115 (2026-12-22, "takes in my weights and reps then every new session… recommends a new weight and suggested rep range… done really well"):**
- `advise()` works from `workingWeight()` (heaviest weight used for ≥ half the planned sets, else the most-used), never the day's max: one
  heavy test set used to set every set next time. 21+ days off → same weight, bottom of the range; 42+ (or already under range) → ~10%
  lighter. First set under 75% of the range at a weight never held in range → straight to a weight that fits. Jumps count in steps from
  the logged weight, so odd stacks stay on real weights; nothing drops to 0kg except added weight on pull-ups.
- `nextSet()` (workouts.ts) = live, between sets: carries a changed weight down to the empty rows (a blank tick used to log the OLD
  target), and moves the next set when one was 2+ reps past the top and the next weight fits, or under 75% of the bottom. Follow-only in a deload.
- `gymforge_steps` {id: kg}: his gym's real weight jump per exercise, picked under ⓘ in a workout (`stepOf()`; `liftOf().step` is a getter — never spread it).
- `seed` on an exercise: with no history, start from the same movement's other slot (`incline_light` ← `incline`, the two laterals).
- Every screen words targets with `targetText()` ("40kg × 4-6", aims "5 / 5 / 4 / 4") and past sets with `setsText()`. The workout shows a Last time → Today card.
- `looksWrong()` asks once before saving a slip (400 for 40). History → "Fix a number" (`editWorkout()`) also rewrites that day's tracker
  entry and its bests; deleting a workout removes the tracker entries it wrote.
- Checked with 33 rule cases and a 50-week simulation: a heavy test set every 4th week, sets in range 12% → 77%; starting 35% too heavy,
  first 8 weeks at or above the range bottom 37% → 80%; normal training unchanged.

### Strikes in 3D (v120, 2027-01-02)

Owner: "for all the striking things I want the same idea with the cards and maybe generate videos showing how… I like the whole idea the gym section had with the
body and cards". `src/data/strikes.ts` is the ONE source for all 35 strikes and defences (name, number, steps with times, cue, power, fault, when, drill, `lit`
muscles) and the 10 `COMBOS`; `STRIKE_TECH` in homeClass.ts is derived from it. `Strikes.tsx` draws the cards and the sheet; `FightView.tsx` is the moving 3D view
(drag to turn, scrub, slow / half / full, steps in time with the move; a still picture without WebGL).
- **He is SOUTHPAW: right side leads, left is power. Against a right-hander the liver is on HIS LEFT** (left hook, left kick, left knee); circle right; right foot
  outside theirs. Everything is written that way. Older text had the liver on the wrong side: check any new striking text against this.
- Code: `src/lib/fighter/` — `rig.ts` (skeleton, IK), `moves.ts` (key poses and camera per strike), `play.ts` (one strike or a combo), `gl.ts` (a small WebGL
  renderer, no library), `muscles.ts`. Model: `src/assets/fighter.bin`, baked by `scripts/fighter/bake.py` from the MakeHuman base mesh and rig, which are CC0.
- Card pictures (`src/assets/strikes/<id>.webp` + `-m.webp`, the muscle mask tinted by the theme) come from `node scripts/fighter/cards.mjs [ids]`. **Re-run it after
  changing moves.ts or a `lit` list.** A new strike needs: strikes.ts, moves.ts, a picture, a `STRIKE_VIDEOS` set and a line in SearchBar's `STRIKE_INDEX`.
- `/combat?tab=manual&s=<id>` opens a strike, `&kind=defence|combo|kick|close` a group; both are used once, then taken off the address.
- It teaches the shape and order of a move; it is an animation, not motion capture. The coach video next to it is the reference.

### Videos on every move (v117, 2026-12-26)

Owner: "with this home thing it wasn't easy to know how to do some of the things you were saying… a video on how to do this". `src/data/videos.ts` holds a
`VidSet` (picked videos + a search phrase) per strike (`STRIKE_VIDEOS`, keys = ids in `data/strikes.ts`), for four technique cards (`MANUAL_VIDEOS`), per exercise id (`EX_VIDEOS`; a new exercise needs an entry), shins, power and ski. `components/Video.tsx`
plays them in place on a tap (youtube-nocookie iframe; nothing loads before the tap; "needs signal" offline; Open in YouTube / Find another). They are real
coaches, not generated video, because a generated clip can show wrong form. **Every id must come from a search result with that title; never invent one.**
YouTube is blocked from cloud sessions, so none has been watched here: if he reports a dead or poor one, swap it. Shown in: every strike's sheet, the ▶ How button on each workout exercise, Plan rows, the Hit harder lessons.
`src/data/hitHarder.ts`: `HIT_COURSE` (eight lessons in order, Combat → Hit harder) and `SHIN_WEEKS`/`SHIN_RULES` (12-week shin plan, Combat → Toughness).
The shin plan is gradual bag kicks only; no rolling, sticks or hard objects (the old "mild rolling" item was removed). `STRIKE_PLAN` lost its week blocks to the course.

### Skiing — TEMPORARY (v117)

v118 (same day): he is an INTERMEDIATE: "more parallel skiing… harder to lean shins in boots… don't need a plan… general tips… suggested exercises which are
optional". So no day plan, no first-day basics, no kit list; drills are optional. Do not add those back.
`/ski` (Form · Shins & boots · Drills · Fix it; v117's tab ids alias in `OLD`): `pages/Ski.tsx`, `data/ski.ts`, `lib/ski.ts`, `SKI_VIDEOS`. The button at the bottom takes the tile off Home (`gymforge_ski` =
'off'; search still finds it). To remove it for good: delete those three files and `SKI_VIDEOS`, the `Ski` import and route in App.tsx, the tile in Home.tsx, the two
SearchBar entries and the `ski` goal in FocusMap. Online tests / HireVue / assessment-centre practice was built for his Base44 app, NOT here (his words); Uni keeps its short notes.

### Look, measures and the meal plan

- **Look — v119 Summit (2027-01-02, he sent a video of a dashboard and said "I like this design"):** the default is now **`summit`**, key `gymforge_look3`.
  Home opens on a mountain with the day name standing behind the peak (`SummitHero`, `DAY_EM` = measured width per day), greeting and a glass "Up next" row with Start;
  extra-wide heavy titles (Archivo, loaded in main.tsx as 'Archivo Wide'); charcoal cards with a thin edge; underlined tabs; a tinted picture per section on its header and
  Home tile (`ART` in `Summit.tsx`; a new route needs an entry); `YearStrip` on Home (a square lights from logged workouts or lock-ins, never a checklist). Gym: `Rotation.tsx` shows Day 1-7 as
  cards with the trained muscles lit, then a front-and-back figure with sets per muscle for the day, the round, or the last 7 days really done.
  `Body.tsx` = flat SVG shapes (`data/bodyMap.ts`, generated, MIT notice must stay) under one shading picture, so lit muscles follow the accent; **no blend modes** (iPhone Safari).
  Summit is built ON clean: it sets `data-look="clean"` + `data-summit`, so it inherits all clean rules; in code use `plain()` (summit or clean) and `summit()`, never `currentLook() === 'clean'`.
  All pictures are original Blender renders in `src/assets/summit` (webp, precached); no stock photos, no copied branding (how to remake or add one: `scripts/art/README.md`). Put Home tile art in the `--art` variable, as the card rules use !important.
- **Clean look — v116 (2026-12-22, "make the whole interface very good and as if it's from strong"), still selectable; its layout rules below also apply to Summit:** black page, flat
  `#1c1c1e` cards, one accent, the phone's own font, sentence case, no art, glow or gradients (`html[data-look="clean"]` block at the end of
  index.css; own look, no copied branding). In clean the second palette = the
  first for every theme, the default theme is `cobalt` (Clean Blue), `skinsOn()` is false (no Bat/Cave/Aura, no Alfred or stations), `SectionHeader` is a
  large title (back link only off the tab bar), a short `TabBar` is a segmented control (`data-seg`), the boot screen is skipped, and Home opens
  with the greeting + `NextWorkout` (one-tap Start via `/programs?tab=plan&start=<id>`, used once then removed from the address). Labels are written in sentence case
  in the source: `uppercase` only applies in the other looks. ThemePicker: Summit / Clean / Skins (= `modern`) / Classic (= `hud`).
- **Workout is full screen in every look:** while one is open Programs renders no header, tabs or `BottomNav`. ⌄ hides it; `WorkoutBar` (in BottomNav, reads
  `gymforge_workout_active`) then shows time, sets and rest on every page, tap to resume. "This time" is behind ⓘ when the weight is simply unchanged.
- **`modern` look:** (was the default: Space Grotesk + Inter via `@fontsource`, frosted cards, pill
  tabs, floating dock); `hud` is the original grid. Applied in `startTheme()`; switch in
  ThemePicker. All modern styling is the `html[data-look="modern"]` block at the end of `index.css`, hooked on
  the classes `section-header`, `tabbar`, `onething` and `app-dock` — keep those classes on the shared frame.
  The modern block also strips HUD residue (hud-frame corner brackets, glows, wide-tracked caps, the
  Jarvis sub-line `jv-sub`) and lifts dim grey text; Home tiles use `home-tile`/`home-tile-title`/`home-more`.
- **Command (Home) order:** today first (Jarvis → affirmation → Mind focus → plan/week → check-in), then
  search + section tiles, then one collapsed **Settings & help** row (theme, sync, "where does everything
  live", and `OfflineStatus compact`, which shows the running build (`__APP_VERSION__`, baked from sw.js's CACHE by
  vite.config.ts) and a Check for update button). `OfflineStatus alertOnly` sits outside the fold and only renders
  when the offline copy is broken or a newer release has downloaded and needs a close-and-reopen.
- **Kitchen measures:** `src/lib/measures.ts` `withMeasure(line)` turns "250g Greek yoghurt" into
  "250g (≈ 8 heaped tbsp) Greek yoghurt". Wrap every rendered ingredient line in it (MealPlanner, Plan's
  AI meals, BulkMealPlan already do).
- **Meal plan:** Gym → Food → Meal plan (`?tab=meals`, `BulkMealPlan.tsx`, data in `bulkPlan.ts`):
  the 3,100 kcal recomp (re-solved from the 3,400 lean bulk on 2026-12-20 by changing only snacks; the bagel stays on lifting
  days) with macros calculated from UK label values per 100g. Default section is **The week**
  (`WEEK`: 7 days built around the prep — chilli batch Mon–Wed, peri chicken Thu–Sat — totals summed by the page),
  then **Meal prep** (`PREP`, raw→cooked `COOKED`, FSA `STORAGE`: cooked rice ≤24h, leftovers ≤2 days) and the
  week's **Shopping**. Rice is a 250g microwave pouch (Tesco label 134 kcal/100g) — never batch-cooked; rump
  steak uses the label 171 kcal/100g. Re-solve the week if any recipe changes: every day must stay within
  3,000–3,200 kcal, 180–200g protein, 70–90g fat, and the Shopping totals must be recomputed.
- Cut on purpose (do not re-add): The Feed page (`/feed` redirects home — it only repeated tips found
  elsewhere), Combat's The Arts page (`?tab=arts` → Strategy), and the long mobility/posture/recovery
  explainer sections now covered by the daily routine.

### Aura → Hair: Your cut & beard

`BarberCard.tsx` sits at the top of the Hair section (`/looksmax?tab=hair`). Face shape, hair type, thickness,
hairline and beard growth (prefilled from `gymforge_face_dossier` when a scan exists; saved in `gymforge_barber`)
→ haircut with fade verdict and lengths per area (UK guard numbers), beard mm per area with cheek line and neckline,
a copyable barber script, and `diyPlan()` — a Philips OneBlade fade (360 comb = 1-5mm; settings capped at 5) with
sideburn bands that get shorter going up when the sides are skin/#0.5/#1 and longer otherwise. A "Cutting your own
hair with scissors" fold sits under it (home trims only; fades stay with the barber). Neckline is "one to two fingers above the Adam's apple" everywhere — keep it consistent.

### Combat

Six tabs (`GROUPS`, as in Gym). **★ This Session** (`FightFocus.tsx`, the default): a 17-step kickboxing progression, one focus per class, shown with the strike that
fits it (`SHOW`); "nailed it" advances, anything else repeats (`gymforge_fight_log`). **Striking**: Every strike (`manual`, above), Hit harder (`striking`: `HIT_COURSE`, then
technique cards from `strikeManual.ts`: hips, power and speed drills, hip flexibility, hook wrist, Tips from the greats — paraphrased, never invented quotes), Stance &
range (`fundamentals`: stance, `VS_ORTHODOX`, `REACH`, footwork, clinch, first class). Old ids `hips` and `arts` alias (`MOVED`). Then **Grappling** (takedowns, ground,
submissions), **Drills**, **Strategy** (by opponent, being the tall one, the street) and Strength & Power / Toughness, both condensed in v120 (the lifting itself is in Gym).
The shin plan is gradual bag kicks only.

### Mind → 🔒 Game Plan

Password-locked (`gymforge_secret_unlocked`). Holds the dating content and an **In the bedroom** guide
(`src/data/bedroom.ts`, coach-style: consent, anatomy map, the make-her-finish order, fingering and oral step by step,
condom how-to, sex technique, positions in depth incl. pillow/height tips and CAT, lasting longer, aftercare,
sexual health). It is deliberately NOT in the SearchBar index. Keep the consent framing and the hard no on
choking/neck pressure — the owner once asked for that and it was declined (dangerous; no consent defence in UK law).

### Section skins

Gym wears the Bat, Mind the Cave (with Alfred, and the tabs drawn as cave "stations"), and Looks is
renamed **Aura** with an animated aura skin (route stays `/looksmax`). Art and heroes live in
`src/components/Skins.tsx`; a page opts in with `data-skin="bat|cave|aura"` on its root (an attribute,
not a class — Tailwind drops class rules it cannot see written out), which re-points the theme
variables for everything inside. `gymforge_skins` = 'off' (toggle in ThemePicker) restores the plain
SectionHeader/TabBar. All art is original SVG — no studio logos.

### Theme and the command screen

- The HUD theme is global CSS in `src/index.css`: the fixed backdrop is `body::before` (body stays
  transparent), and the ~180 `bg-[#111]` cards are recoloured there rather than edited per page. Page
  roots use `bg-transparent` so the backdrop shows. Section accent colours are unchanged on purpose.
- Fonts (Orbitron, Rajdhani) are self-hosted via `@fontsource` in `main.tsx` so they work offline.
- `src/components/Jarvis.tsx` is the Home command screen and the once-per-session boot overlay. Its
  numbers come from real activity, not checklists: `LockIn.tsx` (focus sessions, minutes logged per
  day in `gymforge_lockin_log`) and `src/lib/whoop.ts` (WHOOP data). There are no per-section daily
  checklists any more — do not add them back.
- WHOOP: there is **no live API sync** — WHOOP's OAuth needs a registered app, a client secret and a
  server-side token exchange, which a static Pages app cannot hold. Data comes from the WHOOP data
  export (zip or `physiological_cycles.csv`, parsed by column name) and a quick daily manual log.
  `todaysSession()` turns the weekday plan plus recovery zone into today's training.
- `src/components/FocusMap.tsx` maps goals to exact `?tab=` links. **When you rename, add or remove a
  tab, update FocusMap too** — it is the "where does X live" index.
- Every page syncs `tab` from `?tab=` in a `useEffect` as well as the initialiser, so links between
  tabs of the same page work. Keep that effect when adding pages.

### Adding a tab to an existing page

Four edits, all in the same file, and missing any one breaks it silently:
1. add the id to the `type Tab` union
2. add `{ id, label }` to `TABS`
3. add the id to the `as const` array in the `useState<Tab>` initialiser
4. add the `{tab === 'id' && ( … )}` render block (and add the id to the `?tab=` sync effect's array)

Then add a `SearchBar.tsx` INDEX entry with generous keywords, or the content is unfindable.

### AI features

`src/lib/generators.ts` holds every AI call. All go through `ask(tier, effort, { messages, system? })` → text →
`parse()` to strip code fences and extract JSON. `MODELS` holds the two tiers (v114): smart `claude-sonnet-5-6`, fast `claude-haiku-5-5`.
Both always think, so never send `thinking: disabled` or sampling params to them; `effort` sets the speed. Smart calls send the
server-side refusal fallback (`fallbacks: 'default'`; Haiku has no such option). A 400/403/404 retries once on `before`, the previous
model. Errors come out already worded (`AiError`, `explainFailure`). SDK is 1.x and loads on first use. Test with a mocked
api.anthropic.com route in Playwright (SSE body) — there is no key here, so live output cannot be tested. The key is user-supplied and stored
in `localStorage` under `gymforge_api_key`; `dangerouslyAllowBrowser` is intentional for this
personal client-side app.

`src/lib/extractText.ts` parses uploaded study material — JSZip for `.pptx`/`.docx`, dynamically
imported `pdfjs-dist` for PDFs (dynamic so it stays out of the main bundle). It parses actual `<a:t>` /
`<w:t>` text-run elements. **Do not "simplify" this to stripping XML tags with a regex** — that
silently destroys any content containing a stray `<`, e.g. "PED < 1".

### Offline / service worker

`public/sw.js` (cache `gymforge-v120`) precaches the app shell. **Bump `CACHE` on any release the user must actually receive** — devices pinned to an old build otherwise keep serving stale hashed JS, which has already caused one "you didn't fix it" round trip. Vite content-hashes filenames, so the
asset list can only be known post-build — `scripts/inject-sw-precache.mjs` injects it into
`dist/sw.js`. Any change to the build output pipeline needs that script to still run last.

The registration logic in `index.html` caps auto-reload at **one per tab session** via a
`gymforge_sw_reloaded` sessionStorage flag, and throttles foreground update checks to 30 minutes.
Both guards exist because OneSignal once registered a competing worker at the same scope, which caused
a production reload loop. **OneSignal and push notifications have since been removed at the owner's
request** (its floating bell and prompt were unwanted) — do not re-add a notification SDK or prompt.

Two offline rules that are easy to break: the navigation handler must **not** attempt the network when
`navigator.onLine === false` and must time-box the attempt (3.5s) otherwise, or a flaky connection looks
identical to "the app won't open"; and the 9s recovery valve in `index.html` must **never** run offline —
it deletes every cache and unregisters the worker, which offline destroys the only openable copy. Offline behaviour that depends on real network conditions is hard to reproduce in local Playwright
testing — reason about it rather than trusting a green test.

### State

No state library. Everything persists to `localStorage` under `gymforge_*` keys, read lazily in
`useState` initialisers wrapped in try/catch. Keys are listed across the pages that own them.

**Cross-device sync** (`src/lib/sync.ts`, UI `SyncPanel` on Home) mirrors every `gymforge_*` key to one
file in the user's own secret GitHub gist via a `gist`-scoped token. It wraps
`localStorage.setItem/removeItem`, stamps each key's write time in `gfsync_meta`, and merges newest-wins per
key with tombstones for deletes. Sync config lives under `gfsync_*` so it is never synced itself;
`gymforge_api_key` and values over 250KB (photos) never leave the device. Remote changes fire a
`gymforge-synced` event and `App.tsx` remounts the routes (deferred while an input has focus). So pages
need nothing special — just keep using `gymforge_*` keys read in `useState` initialisers.

## Dead code — ignore these

`app/`, `lib/` and `next.config.js` at the repo root are leftover Next.js scaffolding. The Vite build
entry is `index.html` → `src/main.tsx`; nothing under `app/` or root `lib/` is bundled or served.
Edits there have no effect. (Note `src/lib/` — which *is* live — versus root `lib/`, which is not.)

## Content conventions

- **Dated facts:** Money → Economy "Where things stand" carries `SNAPSHOT` (Money.tsx) and labels itself out of date after 60 days. When
  updating it, also update the worked examples that use the CPI figure, and the dividend/ISA lines in the Tax tab.

The owner reads this app daily, so content quality matters as much as the code:

- Concise and actionable. Where a topic is long, lead with a short "the fix" summary and keep the
  detail below it.
- **Keep each tab specific to its own title.** Content has repeatedly drifted into the wrong section
  (money advice inside the looks Blueprint, generic sleep hygiene inside the study section). When a
  topic already lives elsewhere, link to it rather than duplicating it.
- State trade-offs and caveats honestly rather than overselling — e.g. flagging that a book's specifics
  are dated, or that a training change halves a protective exercise's frequency.
- The Backtest Lab price series is **generated, not real market data** (no route to a data feed from
  this environment). Every screen using it says so, and that disclosure must stay.
