# Data Flow: Foster Match (`app/`)

This document follows the data through Foster Match step by step, naming the file and function
at each step. It builds on [code-base-analysis.md](code-base-analysis.md).

Paths are relative to `app/src/`. Line numbers are as of this commit.

## Key terms

- **`localStorage`:** a small storage area built into each browser, one per website. It holds text
  under named keys and stays after you close the tab, but only in that one browser on that one device.
- **Render:** React running a component function to work out what should be on screen.
- **Hydrate:** the browser attaching JavaScript to the HTML the server sent, so the page can
  react to clicks.

## 1. When a user first loads the app

A brand-new visitor opens the home page (`/`) on the deployed site.

1. **Browser → Vercel: `GET /`.** The browser asks Vercel's server for the home page.

2. **Server: the page frame is built.** Next.js runs the server components:
   - `app/layout.tsx` → `RootLayout`: the `<html>`, the page title "Foster Match", the phone-width
     column, and a spot for the Staff mode switch (`StaffToggle`).
   - `app/page.tsx` → `HomePage`: wraps `DogListScreen` in `<Suspense>` with the fallback
     "Loading dogs…".

   `DogListScreen` calls `use(browser(...))` (`components/DogListScreen.tsx:24`), which tells Next.js
   that this part can only run in the browser, because the dogs are in `localStorage`. So the server
   sends the **frame plus "Loading dogs…"**, not the dog list. **No dog data comes from the server.**

3. **Vercel → browser: HTML, CSS, and JavaScript files.** The browser shows "Loading dogs…", then
   downloads the JavaScript bundles and hydrates the page.

4. **Browser: `DogListScreen` renders** (`components/DogListScreen.tsx:21`). It reads three things,
   each through `useStoredText(key)` in `lib/storage.ts:38`, which calls `readStored(key)` →
   `localStorage.getItem(key)` (`storage.ts:15`):
   - `fosterMatch.dogs` (`DOGS_KEY`, line 27): the dogs.
   - `fosterMatch.home` (`HOME_KEY`, line 28): the foster's home answers, turned into an object by
     `parseAnswers` (`lib/homeStore.ts:18`).
   - `fosterMatch.staffMode` (via `useStaffMode`, `lib/staffMode.ts:12`, line 29): whether Staff mode is on.

5. **Browser: first visit, so nothing is saved yet.** All three keys return `null`:
   - `dogsLoadFrom` (`lib/listState.ts:21`) calls `parseDogs` (`lib/dogStore.ts:39`). With nothing
     saved, it returns the **8 sample dogs** from `lib/sampleDogs.ts` (`dogStore.ts:42`). It does not
     save them yet.
   - `parseAnswers(null)` returns `null`: no answers.
   - Staff mode is off, so there is no "+ Add a dog" button.

6. **Browser: choose what to show.** `pickListState` (`lib/listState.ts:37`) checks, in order:
   did the dogs load? → are there any dogs? → **are answers saved?** No (line 46), so it returns
   `{ kind: "questions" }`.

7. **Browser: the questions appear.** `DogListScreen` shows `<HomeQuestions initial={null}
   onDone={saveAnswers} />` (line 82).

**On a later visit** steps 1–4 are the same. Answers are now found in `localStorage`, so
`pickListState` skips the questions and goes straight to the matching dogs (section 2, steps 6–8).

## 2. The main user action: answering the home questions and seeing matching dogs

This is the core of Foster Match (story S3): the foster answers questions about their home and
sees which dogs fit.

1. **Browser: the foster taps an answer** (or "Skip this question") in `HomeQuestions`
   (`components/HomeQuestions.tsx`). Each tap calls `answer(value)` (line 26). It updates the
   `draft` answers kept in React state (line 21) and moves to the next question with `setStep`.
   Nothing is saved yet.

2. **Browser: the last answer is given.** On the last question, `answer` calls
   `onDone(next)` (line 29). `onDone` is `saveAnswers`, passed in by `DogListScreen`.

3. **Browser: the answers are saved.** `saveAnswers(answers)` (`lib/homeStore.ts:33`) turns the
   answers into text with `JSON.stringify` and calls `writeStored("fosterMatch.home", text)`
   (`lib/storage.ts:22`), which:
   - runs `localStorage.setItem(...)` (line 24). **This is where the data is saved: in this browser.**
   - fires a `"fosterMatch:storage"` event (line 25) to tell open screens that something changed.

   There is **no network request**. In DevTools → Network, nothing appears when the answers are
   saved. In DevTools → Application → Local Storage, `fosterMatch.home` appears.

4. **Browser: the screen is told to re-read.** The `subscribe` function in `storage.ts:28` was
   listening for that event. React re-runs `DogListScreen`.

5. **Browser: data is read back.** `useStoredText(HOME_KEY)` now returns the saved text, and
   `parseAnswers` (`homeStore.ts:18`) checks it and turns it back into an answers object.

6. **Browser: the matching rules run.** `pickListState` (`listState.ts:37`) now has answers, so
   it calls:
   - `newestFirst(dogs)` (`lib/match.ts:75`): sorts dogs by Last updated.
   - `matchDogs(dogs, answers)` (`lib/match.ts:19`): splits them into `fits` (with labels like
     "Cat compatibility unknown") and `hidden` (with the reasons each was hidden).

   It returns `{ kind: "list", ... }`, or `{ kind: "noMatches", ... }` if nothing fits (line 50).

7. **Browser: the result is shown.** `DogListScreen` renders (lines 83–108):
   - `MyHomeBar`: the saved answers as chips, with a Clear button.
   - "N of M dogs fit", then one `DogRow` per fitting dog.
   - `HiddenDogs`: "Why N dogs are hidden."

### The staff version of the same pattern: saving a dog

When staff save the add/edit form, `DogEditor`'s `save` (`components/DogEditor.tsx:42`) calls
`saveDog` (`lib/dogStore.ts:65`). That function:
- loads the current dogs.
- gives a new dog an id (`crypto.randomUUID()`) and sets `lastUpdated` to today.
- calls `writeDogs` → `writeStored("fosterMatch.dogs", ...)` → `localStorage.setItem`.

Then the editor moves to the list or the profile with `router.push`. The first time staff save, the
8 sample dogs plus the change are written to `localStorage` for real. Again, **no request reaches
the server**.

## 3. Where data is stored today

| What | Where | `localStorage` key | Written by |
| --- | --- | --- | --- |
| Dogs (added or edited by staff) | This browser's `localStorage` | `fosterMatch.dogs` | `saveDog` → `writeDogs` (`lib/dogStore.ts`) |
| Sample dogs (before any save) | In the JavaScript code itself | none | `lib/sampleDogs.ts` |
| Foster's home answers | This browser's `localStorage` | `fosterMatch.home` | `saveAnswers` / `clearAnswers` (`lib/homeStore.ts`) |
| Staff mode on/off | This browser's `localStorage` | `fosterMatch.staffMode` | `setStaffMode` (`lib/staffMode.ts`) |
| Question wording, matching rules | In the JavaScript code | none | `lib/questions.ts`, `lib/match.ts` |

**Nothing is stored on Vercel or in any database.** Vercel only stores and sends the code.

### What would be lost if the browser were cleared

Clearing site data (or using a different browser, a different device, or a private window) empties
`localStorage` for the site. Then:

- **Every dog staff added or edited is gone.** The list goes back to the 8 sample dogs from
  `sampleDogs.ts`, because `parseDogs` sees `null` again.
- **The foster's home answers are gone.** They are asked the questions again, as on a first visit.
- **Staff mode turns off.**

Nothing else is lost, because nothing else is saved.

### Why this matters

Because `localStorage` belongs to one browser, **staff and fosters never see each other's data.**
A dog that staff add on the shelter's laptop is not in any foster's list on their phone. That's
fine for a v1 demo, and good for privacy (`homeStore.ts:2`: answers "never leave the device").
But it means the app cannot yet do its real job of sharing a shelter's dogs with fosters.

That is why Lab 6 adds Supabase: dogs move into a shared database on a server. The plan for it
is already in the code (`dogStore.ts:2`): screens only call `loadDogs` / `saveDog` /
`parseDogs`, so only `lib/dogStore.ts` and `lib/storage.ts` need to change.
