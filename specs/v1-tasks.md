# Foster Match v1, build tasks

How v1 ([v1-spec.md](v1-spec.md)) will be built as a Next.js + TypeScript + Tailwind app in
`app/`. Each task takes 10 to 30 minutes, names the story and acceptance criteria it satisfies,
and ends with a commit. The acceptance criteria themselves are in
[user-stories.md](user-stories.md), which is the source of truth.

**AC numbering:** S1-AC1 to AC4 and S2-AC1 to AC3 follow the order in user-stories.md. S3-AC1 to
AC14 follow the numbers in [design/flow.md](../design/flow.md).

## Decisions

- **No "supplied by" line on profiles (NFR-3).** v1 shows "Last updated" only, as S2 requires.
- **Skipping all three questions counts as answering.** The next visit goes straight to the list,
  with an empty "My home" bar the foster can tap to answer later. This closes the open item in
  flow.md.
- **Error state (S3-AC12)** is checked by automated tests and can be shown on purpose in the
  running app by adding `?fail=1` to the URL.
- **Versions:** Next.js 16.4, Tailwind 4, and Vitest 5. `@types/node` was upgraded from 20 to 24
  because Vitest 5 needs 22 or newer.
- **Screen tests:** React Testing Library and jsdom (a simulated browser) render each screen in
  Vitest and click through it the way a foster would. Each screen's acceptance criteria are
  therefore checked automatically, not only by hand. Next.js's router is replaced with a fake in
  tests (`app/src/test/`).

## Approach

- **Rules in `app/src/lib/`, screens in `app/src/app/`.** The filtering rules and the "which
  screen to show" rules are plain TypeScript functions with Vitest tests. Screens only show what
  those functions return, so most acceptance criteria can be tested without a browser.
- **Pages:**
  - `/`: dog list (main screen, mockup 3)
  - `/questions`: the home questions (mockup 2), using `?step=1..3` or `?only=cats|apartment|exercise`
  - `/dogs/[id]`: dog profile
  - `/staff/dogs/new` and `/staff/dogs/[id]/edit`: add and edit a dog
- **Phone-first layout:** a single centred column about 400px wide, so it still works on a laptop.
- **No database in v1.** Data lives in `localStorage`, so `architecture/schema.sql` isn't
  touched. The `Dog` type becomes the starting point for the Lab 6 schema.

## Tasks

| # | Task | Story / AC | Files | How to check it | Status |
|---|---|---|---|---|---|
| 0 | Set up Next.js (TypeScript, Tailwind, App Router, `src/`) in `app/`. Add Vitest, an `npm test` script, and one trivial test. | Setup | `app/package.json`, `vitest.config.ts` | `npm run dev` shows the starter page. `npm test` passes. | Done |
| 1 | `Dog` and `HomeAnswers` types. The 8 sample dogs from mockup 3, with missing details filled in so every Good / Not good / Unknown value appears. | S1, S2, S3 (data) | `src/lib/types.ts`, `src/lib/sampleDogs.ts` + test | A test checks that every allowed value appears at least once. | Done |
| 2 | Dog store: `loadDogs()` (adds the sample dogs on the first run; fails on bad data or `?fail=1`) and `saveDog()` (creates the id, sets `lastUpdated` to today). | S1-AC1, S1-AC3, S3-AC12 | `src/lib/dogStore.ts` + test | Tests pass. | Done |
| 3 | `matchDogs(dogs, answers)`: the dogs that fit, with their labels, and the hidden dogs, with their reasons. | S3-AC1, AC2, AC3, AC4, AC7, AC8, AC11 | `src/lib/match.ts` + test | Has cats + apartment + Medium gives the mockup's result: 4 fit (Daisy, Moose, Toby, Biscuit), 4 hidden, with reasons. | Done |
| 4 | Home answers store: `loadAnswers`, `saveAnswers`, `clearAnswers`. All-skipped answers still count as answered. | S3-AC6, AC10 | `src/lib/homeStore.ts` + test | Tests pass. | Done |
| 5 | `pickListState()` decides which screen to show: loading, error, no dogs, questions, no matches, or the list. Load errors and "no dogs" are checked before the questions. | S3-AC5, AC9, AC12, AC13 | `src/lib/listState.ts` + test | Tests cover each state in flow.md's state table. | Done |
| 6 | Dog profile page: energy, cats, and space, each with its own label. Unknown shows "Unknown, ask the shelter". Shows "Last updated". | S2-AC1, AC2, AC3 | `src/app/dogs/[id]/page.tsx`, `src/lib/labels.ts` + test | Open Daisy: cats shows "Unknown, ask the shelter". | Done |
| 7 | List screen, first pass: loads dogs, shows every dog as a row, the error message with Try again, and the "no dogs" message. | S3-AC12, AC13 | `src/app/page.tsx`, `src/components/DogRow.tsx` | `/?fail=1` shows the error, and Try again works. With no dogs, you see "No dogs need a foster right now. Check back soon." | Done |
| 8 | Question screens: "Question N of 3", progress bar, the reason for asking, answer buttons, Skip, and Back (on 2 and 3). Finishing saves the answers and goes to the list. | S3-AC8, AC9 | `src/app/questions/page.tsx` | Walk through all three, try Back and Skip, and end up on the list. | Done |
| 9 | First visit goes to the questions. A return visit uses the saved answers. | S3-AC9, AC10 | `src/app/page.tsx` | A private window shows the questions first. After answering, a reload goes straight to the list. | Done |
| 10 | Filtered list: "My home" bar chips, "N of M dogs fit", rows labelled "Cat compatibility unknown" or "Space needs unknown", and the no-matches message. | S3-AC1 to AC5, AC7, AC10 | `src/components/MyHomeBar.tsx`, `src/app/page.tsx` | Cats + apartment + Medium shows "4 of 8 dogs fit". Cats + apartment + Low shows the no-matches message. | Done |
| 11 | "Why N dogs are hidden": each hidden dog and the answer or answers that hid it. Also shown on the no-matches screen. | S3-AC11 | `src/components/HiddenDogs.tsx` | Pepper lists three reasons. | Done |
| 12 | Tapping a "My home" chip opens just that question with the saved answer selected (`?only=`). Tapping an empty bar starts at question 1. | S3 (Nielsen #3 fix) | `src/app/questions/page.tsx`, `MyHomeBar.tsx` | Tap "Apartment", change it, and come back with only that answer changed. | Done |
| 13 | Clear as its own button. It shows every dog and "Answers cleared. Undo" for about 5 seconds. Undo puts the answers back. | S3-AC6, AC14 | `src/components/UndoToast.tsx`, `MyHomeBar.tsx` | Clear shows all 8 dogs. Undo brings back the chips and the filter. | Done |
| 14 | Staff mode switch, saved in the browser and labelled "demo only, not secure". Add and edit controls appear only when it's on. | S1-AC4 | `src/lib/staffMode.ts`, `src/components/StaffToggle.tsx` | Switch off: no Add or Edit buttons. Switch on: they appear. | Done |
| 15 | Add / edit dog form. The three fit fields are required choices with no default. If any is blank: "Choose an option for every field. Pick Unknown if you're not sure." Saving sets Last updated. | S1-AC1, AC2, AC3 | `src/app/staff/dogs/...`, `src/components/DogForm.tsx`, `src/lib/validateDog.ts` + test | Save with cats blank: the message shows. Fill it in: the dog appears in the list with today's date. | Done |
| 16 | End-to-end check: go through every S1 to S3 acceptance criterion in the running app, at phone width and laptop width. Fix anything that fails. | All | | Every acceptance criterion is ticked off and `npm test` passes. | Done |
| 17 | Deploy to Vercel (root directory `app/`) and check the live URL. | Definition of done | | The live URL shows the questions on a first visit. | Done: https://aforsmann-systems-d11d.vercel.app/ |
| 18 | **After usability test 1:** add a children question (second of four) and a Child compatibility field for staff. Same rules as cats: "Not good" is hidden, Unknown is kept with a label. Old saved data loads with children as Unknown / Skipped. | S1, S2, S3 (new children criteria) | | Has cats + has children + apartment + Medium shows 3 of 8; Daisy is hidden "(you have children)"; Toby is labelled "Child compatibility unknown". | Done (local); redeploys on push |

Estimate: 5 to 7 hours. Tasks 0 to 5 are rules and tests, 6 to 13 are the S2 and S3 screens,
and 14 to 15 are S1. S1 comes last because the sample dogs already supply its data.

## Acceptance criteria checklist

Ticked only when an automated test for the criterion passes (`npm test` in `app/`) **and** it
has been seen working in the running app. The wording is shortened. The full criteria are in
[user-stories.md](user-stories.md).

**S1, record a dog's fit details**
- [x] S1-AC1: saving a dog with all four fit fields saves it and shows it in the dog list (Task 15)
- [x] S1-AC2: if any of the four is blank, the dog isn't saved and "Choose an option for every field. Pick Unknown if you're not sure." shows (Task 15)
- [x] S1-AC3: changing a dog's details records today's date as "Last updated" (Tasks 2, 15)
- [x] S1-AC4: with Staff mode off, no add or edit controls show (Task 14)

**S2, see whether a dog fits my home**
- [x] S2-AC1: the profile shows energy level, cat compatibility, child compatibility, and space needs, each with its own label (Task 6)
- [x] S2-AC2: an Unknown detail shows "Unknown, ask the shelter", never a blank (Task 6)
- [x] S2-AC3: the profile shows the "Last updated" date (Task 6)

**S3, show only dogs that fit my home**
- [x] AC1: "I have cats" hides dogs marked Not good with cats (Tasks 3, 10)
- [x] AC2: "I have cats" keeps dogs with Unknown cat compatibility, labelled "Cat compatibility unknown" (Tasks 3, 10)
- [x] Children (after usability test 1): "I have children" hides dogs marked Not good with children (Task 18)
- [x] Children (after usability test 1): "I have children" keeps Unknown dogs, labelled "Child compatibility unknown" (Task 18)
- [x] AC3: "I live in an apartment" hides dogs that need a house or yard (Tasks 3, 10)
- [x] AC4: an exercise level hides dogs with a higher energy level (Tasks 3, 10)
- [x] AC5: no matches shows "No dogs match your home right now. Try changing your answers.", not an empty list (Tasks 5, 10)
- [x] AC6: clearing answers shows every dog again (Task 13)
- [x] AC7: "I live in an apartment" keeps dogs with Unknown space needs, labelled "Space needs unknown" (Tasks 3, 10)
- [x] AC8: a skipped question doesn't filter anything (Tasks 3, 8)
- [x] AC9: with no saved answers, the four questions show first, one at a time, each with a reason (Tasks 8, 9)
- [x] AC10: answers are remembered on the next visit and shown in a "My home" bar above the list (Tasks 4, 9, 10)
- [x] AC11: each hidden dog is listed with the answer or answers that hid it (Tasks 3, 11)
- [x] AC12: if the dog list fails to load, an error message and a Try again button show (Tasks 2, 5, 7)
- [x] AC13: with no dogs at all, "No dogs need a foster right now. Check back soon." shows instead of the no-matches message (Tasks 5, 7)
- [x] AC14: clearing shows "Answers cleared. Undo" for a few seconds, and Undo restores the answers (Task 13)

**Design fixes (Nielsen #3, from decision.md)**
- [x] Tapping a "My home" chip opens just that question (Task 12)
- [x] Clear is its own button, separate from Edit (Task 13)

## How each task is checked

- `npm test` in `app/`, plus the "How to check it" step in the running app (`npm run dev`,
  http://localhost:3000). The student sees it working before the commit.
- **To see a first visit again:** open a private window, or clear the site's data in the
  browser's DevTools (Application tab, then Local Storage).

## Not in v1 (per the spec)

Accounts and a real database (Lab 6), FR-6 to FR-9, a desktop layout designed on purpose, and
NFR-3's "who supplied each detail".
