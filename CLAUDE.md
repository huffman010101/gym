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

- `src/App.tsx` — every route is registered here; one page component per top-level section.
- `src/pages/*.tsx` — the sections. Each is self-contained and follows a consistent shape:
  a `type Tab` union, a `TABS` array, a `useSearchParams`-seeded `useState<Tab>`, then one
  `{tab === 'x' && ( … )}` block per tab.
- **Each page defines its own local `Block` / `Fold` / `Card` helpers.** These are intentionally
  duplicated per file rather than shared — match the host file's existing helpers. The page *frame* is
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

**Kickboxing days** are a setting: `gymforge_kickboxing_days` (getDay numbers, default [2]; an EMPTY list is allowed and means
"on a break" — the owner took a month off on 2026-12-14), picked in `KickboxingDays.tsx` (Gym cycle card and Combat → Every
strike). `kickboxingDays()`/`isKickboxingDay()` in cycle.ts drive the leg-session rule, `todaysSession()` and the +500 kcal in
intake.ts — never hard-code Tuesday.

**The plan — the owner's own four sessions (restored 2026-12-19).** A 5-day Upper/Lower/Push/Pull/Legs version ran
2026-12-14 → 12-19; he asked for his old routine back: "I only want to train legs once a week, I do shoulders and push
separately because I like to go heavy on both — keep the old routine." Do not re-propose an upper/lower split. The one
change from his 12-11 plan is the ORDER — Legs moved between Pull and Shoulders & Arms — because the old order put Pull's
curls and Shoulders' preacher curls on back-to-back days (his own complaint, 12-14). Checked against his pasted "Training
Programming Reference" (ACSM 2026; fractional sets, helper muscle = 0.5): triceps ~14, biceps ~17, side delts ~12, rear delts
~11, chest 10, back 10, hamstrings 9, quads 8, abs 6, glutes ~6, calves 3; chest, back and legs are 1×/week (the reference
says 2× — fine for size at equal volume, a compromise for strength). Legs under 10 is the cost of legs once a week — say so.

**The cycle** (`src/lib/cycle.ts`): Push → Pull → Legs → Shoulders & Arms → repeat. `nextSession()` reads finished workouts
(`gymforge_workouts`, they name their session) and `gymforge_lifts` (lift-majority per day via `LIFT_SESSION`; LEGACY maps
removed and 5-day-trial ids). Only history from `PLAN_START` (2026-12-19) places the round; older days count for yesterday's
clash and the last Legs day. A **round** = sessions done since all four were last done; its order starts where the round
started (default-week session of the first logged day, then after the session that completed the round), so a skipped
session stays first in line. Next = the first not done this round that passes, judged for the day you'd train (tomorrow once
today is logged): not the same session as yesterday, no `CLASH` with yesterday (shoulders ↔ push and pull; side delts and abs
exempt), Legs ≥ `LEGS_GAP` (6) days after the last Legs and never ON or the day before a kickboxing day. None passes → `rest`,
except when only Legs is left: then an `extra` upper session. `Next.left` = sessions left this round (4 = fresh). Simulated:
375 random-attendance runs × 12 weeks, 0 clashes/repeats/kickboxing or legs-gap violations. Nothing logged → default week
Mon Push · Tue Pull · Wed Legs · Thu Shoulders & Arms · Fri catch-up or rest · Sat bag rounds at home + ankle routine · Sun rest.
`todaysSession()` (whoop.ts): kickboxing day → Sunday rest → done today → Saturday (bag rounds when the round is fresh or
it's a rest) → `rest` → the session. `sessName()` takes any string (old `upper`/`lower` history keeps its name). The meal
plan's `WEEK` labels follow the default week. The owner has NO weekend football (said 2026-11-30).

**Sessions** live in `src/data/gymPlan.ts` (`SESSIONS` in cycle order, `ANKLE_ROUTINE`, `RULES`) — his 12-11 plan, unchanged
exercises. Still out: weighted dips, barbell bench and push press (wrists). Push: med ball shot-put (`mb_shotput`) → incline DB
press (heavy 4 × 6-8) → machine chest press (`chestpress`) → high-to-low fly → **A** lateral (`lateral_push`) + pushdown →
overhead extension → cable crunch. Pull: explosive pull-up → weighted pull-up (heavy 4 × 3-5) → row → pulldown → face pull →
**A** incline curl + single-arm cable lateral → incline hammer curl (`incline_hammer`; old `hammer` history is LEGACY) → neck. Legs: warm-up → sprints → box jump → trap bar (heavy,
`emptyBar`) → leg press → seated leg curl (`feeder`) → **A** leg extension + calves → Nordic → Copenhagen. Shoulders & Arms:
scoop toss (`mb_scoop`) → seated DB press (heavy) → lateral 4 × 12-20 → rear delt → shrug → farmer carry → **A** preacher
(`feeder`) + single-arm pushdown → **B** Bayesian cable curl (`bayesian`) + hanging leg raise (2026-12-20: four curls, three angles). The 5-day trial's ids (`incline_machine`, `fly_low`, `cable_row`,
`warmup_upper`, `warmup_legs`) are gone from the plan but stay in LEGACY and in history.
**Home extras** (`EXTRAS`, `isExtra()`): **`ANKLE_ROUTINE`** (id `ankle`, drills `ankle_evert/_tib/_balance/_hop`) and
**`HOME_BAG`** (id `bag`, "Home: bag + weights", 2026-12-19 — he has a heavy bag, kettlebells and light dumbbells at home and is on
a kickboxing break): warm-up → 4 × 1 min power rounds → 3 × 3 min technique rounds (round 1 = the solo drill of his Combat →
★ This Session focus) → 3 × 2 min conditioning (kept short: bulking) → KB swing (`ballistic`, "keep the bell") → **A** wrist curl
+ reverse wrist curl (his hook wrist pain; strikeManual's fix) → KB halo → cool-down. No weighted punching, push press or
leg plyos (wrists, leg day). Not the day before Legs. Extras are NOT in `SESSIONS` or `Sess`: `SessId = Sess | 'ankle' | 'bag'`
is used only by workouts (`sessionById`, `sessName`), and everything that reads "a gym workout was finished" ignores them —
`loggedSessions()` (CYCLE filter), `finishedToday`, `workoutsThisWeek()`. Intake's eat-now ignores only the ankle routine; a bag
session active or finished today adds +300 kcal in `dailyTarget()` (not on top of a kickboxing day). Saturday's
`todaysSession()` points at it. The old "Muay Thai home session" note in docNotes (push press, weighted uppercuts, split squats)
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
derived from `SESSIONS`. Keep the Track sets-per-muscle line and `TRAINING`'s numbers in step (fractional: triceps ~14, biceps
~17, side delts ~12, rear delts ~11, chest 10, back 10, hamstrings 9, quads 8, abs 6, glutes ~6, calves 3).

Plan order: Eat today → **The whole game** (`THE_GAME`) → the cycle → folds **Sets, reps and how to do them**
(`SETS_BY_GOAL` + `HOW_REPS`), **Warm-up sets** (`WARMUP_SETS`), **Before you train** (`BEFORE_TRAINING`, pre-workout food;
caffeine 200-250mg — a double espresso is only ~130-150mg) → the four session cards → the Ankle routine card → **How your
weights go up** (`PROGRESSION_EXAMPLE`, a worked incline example at his real weights — best 40kg × 5 per hand unassisted,
42.5 with a spot (2026-12-06), so 4 × 6-8 starts at 37.5 — that must match `advise()`) → How to run it (`RULES`; deload when
2+ lifts go backwards twice or joints ache, else every 6-8 weeks) → **Adjusting food** (`ADJUSTING_FOOD`) → **How to train
for muscle** (`TRAINING`). His gym's dumbbells go up in 2.5kg, so every `kg per hand` exercise has `step: 2.5`. Every
heavy-lift workout shows ramp sets from `warmupSets()` (≈50/70/85%, rounded down to the step; pull-ups: bodyweight then half
the added weight).

**Eat today** (top of ★ Plan, `src/lib/intake.ts`): the ONE daily target — 3,400 kcal / 180g protein (the meal plan),
+500 on kickboxing day, ±150 from the weigh-in trend (same 0.125-0.25 kg/week window as BulkCheck — `LOW`/`HIGH`
exported from BulkCheck.tsx; it matches the plan's "under 0.25kg in 2 weeks → +150, over 0.5kg → −150", aligned 2026-12-11). The Fuel log and the
embedded AI page use the same `targetMacros()`. Shows eaten-so-far vs a 7am→10pm pace only when today has a fuel log
(`gymforge_food_<UTC date>`), and one "eat now" line keyed to what the app knows: time, kickboxing day, workout in progress,
workout finished in the last 2 hours. It cannot know when he trains, so pre-workout is "1-2 hours before". Recomputed on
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
update its `since`. Each entry logs every set (`sets`, optional; kg/reps stay as the best set). `advise()` turns the last
session's working sets into a "next session" verdict: set 1 at the top + every set in range → add weight (old higher-rep
sets convert from e1RM, at the BOTTOM of the range, never below last+step) — UNLESS the jump is too big to land in range
(Epley on the LOGGED reps, no reserve assumed — the conservative version is the one that simulated clean): then same weight,
aim set 1 for one rep past the top, and the message says how many reps make the jump fit ("rep out, then jump"); otherwise
same weight +1 rep. It drops 10% only after two sessions under the range at one weight where the second added no rep on
set 1 — after a jump you land low and climb, which is not a stall. (Before this, most dumbbell lifts went up and straight
back down; a 125-run simulation of 25 exercises × 5 growth rates now shows no oscillation.) `PROGRESSION_EXAMPLE` follows it. Rows default to the plan's sets (`planSets`: 4 heavy, else 3 unless `sets`). Lift ids
are permanent — history is keyed on them.

Cut in the condense (do not re-add as sections; the owner can ask for any back): the fight-power and strength cards, the
weekday day cards, the separate Push/Pull/Legs/Core/Recovery/Rules pages and their notes and folds (back definition,
weighted pull-up progression, back protection, weak-ankle ramp, Copenhagen guide, Pallof progression, lower-ab pooch,
visible abs, recovery blocks), Lean Bulk's long blocks (timeline, lock-in, stalled list, rock-hard explainer, weekly-sets
table, day-calories table, clubbing, lean-bulk setup, jawline — each now one line in Track), and the posture folds
(hands-behind-back, wall test, chin-tuck progression, leaning forward, posture and the face). The theory behind fight
power lives in Combat → Strength & Power (`/combat?tab=gym`).

### Look, measures and the meal plan

- **Look:** `html[data-look]` is `modern` (default: Space Grotesk + Inter via `@fontsource`, frosted cards, pill
  tabs, floating dock) or `hud` (the original grid). Set from `gymforge_look` in `startTheme()`; switch in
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
- **Meal plan:** Gym → Lean Bulk → Meal plan (`?tab=meals`, `BulkMealPlan.tsx`, data in `bulkPlan.ts`):
  the 3,400 kcal lean bulk with macros calculated from UK label values per 100g. Default section is **The week**
  (`WEEK`: 7 days built around the prep — chilli batch Mon–Wed, peri chicken Thu–Sat — totals summed by the page),
  then **Meal prep** (`PREP`, raw→cooked `COOKED`, FSA `STORAGE`: cooked rice ≤24h, leftovers ≤2 days) and the
  week's **Shopping**. Rice is a 250g microwave pouch (Tesco label 134 kcal/100g) — never batch-cooked; rump
  steak uses the label 171 kcal/100g. Re-solve the week if any recipe changes: every day must stay within
  3,300–3,500 kcal, 170–190g protein, 70–90g fat.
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

Thirteen pages in six tabs (same `GROUPS` pattern as Gym). Striking opens on **Every strike** (`?tab=manual`, data in
`src/data/strikeManual.ts`): power leaks, the guard, every punch and kick (sequence/power/speed/fault/drill), the
knee-raise answer per kick, hook wrist pain, speed, cited research, a 6-week plan — plus (2026-12-05) the kickboxing-days picker,
"1-to-1 + group" (`TWO_SESSIONS`), step-by-step hip rotation + drills (`HIP_ROTATION`, `HIP_DRILLS` — Hips & power links here
instead of repeating it), footwork (`MOVEMENT`) and power/speed drills (`POWER_SPEED_DRILLS`). Stance & basics links there instead of
repeating the punches and kicks. The default tab is **★ This Session**
(`FightFocus.tsx`): a 17-step kickboxing progression, one focus per class. Rating "nailed it" advances,
anything else repeats; the log is `gymforge_fight_log`. Tuesday's session on Command links to it.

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

`src/lib/generators.ts` holds every AI call. All follow the same shape: `makeClient()` (throws if no
key) → `client.messages.create({ model, … })` → `parse()` to strip code fences and extract JSON.
Models in use: `claude-haiku-4-5-20251001` and `claude-sonnet-5`. The key is user-supplied and stored
in `localStorage` under `gymforge_api_key`; `dangerouslyAllowBrowser` is intentional for this
personal client-side app.

`src/lib/extractText.ts` parses uploaded study material — JSZip for `.pptx`/`.docx`, dynamically
imported `pdfjs-dist` for PDFs (dynamic so it stays out of the main bundle). It parses actual `<a:t>` /
`<w:t>` text-run elements. **Do not "simplify" this to stripping XML tags with a regex** — that
silently destroys any content containing a stray `<`, e.g. "PED < 1".

### Offline / service worker

`public/sw.js` (cache `gymforge-v98`) precaches the app shell. **Bump `CACHE` on any release the user must actually receive** — devices pinned to an old build otherwise keep serving stale hashed JS, which has already caused one "you didn't fix it" round trip. Vite content-hashes filenames, so the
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
