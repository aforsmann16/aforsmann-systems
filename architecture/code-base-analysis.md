# Code Base Analysis: Foster Match (`app/`)

Foster Match helps fosters see which shelter dogs fit their home. Staff add and edit dogs, and
fosters answer a few questions about their home to see their matches.

This document explains what is in the `app/` folder, where each part runs, and how big it is.
It is written for someone learning how web apps are built.

## Key terms

- **Browser (client):** the visitor's Chrome or Safari. Code here can react to clicks and can
  read `localStorage`, but anyone can open DevTools and change it.
- **Server:** a computer that builds pages and sends them to the browser. For Foster Match that
  is Vercel when deployed, or your laptop when you run `npm run dev`.
- **Configuration:** files that tell the tools (Next.js, TypeScript, the linter, the tests) how
  to behave. They are not part of the app the visitor uses.
- **Component:** a reusable piece of screen, written as a function that returns HTML-like code (TSX).
- **`"use client"`:** a line at the top of a file that tells Next.js that this component must run in
  the browser. Without it, Next.js runs the component on the server.

## Every directory and what it is for

| Directory | Purpose |
| --- | --- |
| `app/` | The whole Next.js project: code, tests, and configuration. |
| `app/public/` | Static files (`.svg` icons) sent to the browser exactly as they are. They are the default Next.js starter icons; the app does not use them yet. |
| `app/src/` | All source code the team writes. |
| `app/src/app/` | **Routes.** Each `page.tsx` is one web address. The folder path becomes the URL. Also holds `layout.tsx` (the frame around every page), `globals.css` (site-wide styles), and `favicon.ico` (the tab icon). |
| `app/src/app/dogs/[id]/` | The page at `/dogs/<id>`: one dog's profile. `[id]` means "any value here", e.g. `/dogs/olive`. |
| `app/src/app/questions/` | The page at `/questions`: answer or change the home questions. |
| `app/src/app/staff/dogs/new/` | The page at `/staff/dogs/new`: staff add a dog. |
| `app/src/app/staff/dogs/[id]/edit/` | The page at `/staff/dogs/<id>/edit`: staff edit a dog. |
| `app/src/components/` | **Screens and screen pieces** (React components): the dog list, the profile, the add/edit form, the questions, the Staff mode switch, and others. Test files (`*.test.tsx`) sit next to the component they check. |
| `app/src/lib/` | **Logic and data, with no screens:** the matching rules, form checks, data shapes, the sample dogs, and the functions that read and write `localStorage`. Tests sit next to each file. |
| `app/src/test/` | Shared setup for the tests (e.g. clearing `localStorage` before each test, and a stand-in for page navigation). |
| `app/node_modules/` | Downloaded libraries (Next.js, React, Vitest...). Created by `npm install`, not written by us, and git-ignored. |
| `app/.next/` | Build output Next.js creates when you run the app. Generated and git-ignored. |

## Where each file runs

### Runs on the server: the pages

These files have **no** `"use client"` line, so Next.js runs them on the server (Vercel). Each one
only sets up the page and hands off to a browser component inside `<Suspense>`, which shows
"Loading…" until the browser part is ready.

| File | What it does |
| --- | --- |
| `src/app/layout.tsx` | The frame around every page: page title, phone-width column, and the Staff mode switch. |
| `src/app/page.tsx` | `/`: shows `DogListScreen`. |
| `src/app/dogs/[id]/page.tsx` | Reads the dog's id from the URL and shows `DogProfile`. |
| `src/app/questions/page.tsx` | Shows `QuestionsScreen`. |
| `src/app/staff/dogs/new/page.tsx` | Shows `DogEditor` with no id (add a dog). |
| `src/app/staff/dogs/[id]/edit/page.tsx` | Reads the id from the URL and shows `DogEditor` (edit a dog). |

There is **no server code that stores data**: no API routes, no database. The server only
delivers pages.

### Runs in the browser: the screens and the logic

**Marked `"use client"`** (these decide to run in the browser):
`DogListScreen`, `DogProfile`, `DogEditor`, `DogForm`, `HomeQuestions`, `QuestionsScreen`,
`StaffToggle`, `UndoToast` (all in `src/components/`).

**Also run in the browser,** because only browser components use them:
- `src/components/`: `DogRow`, `HiddenDogs`, `LoadError`, `MyHomeBar`
- `src/lib/`: `dogStore.ts`, `homeStore.ts`, `storage.ts`, `staffMode.ts`, `match.ts`,
  `validateDog.ts`, `labels.ts`, `listState.ts`, `questions.ts`, `sampleDogs.ts`, `types.ts`

Why so much is in the browser: **all data lives in the browser's `localStorage`**, and the
server cannot see `localStorage`. The screens say so themselves, e.g.
`DogListScreen.tsx:22`: "Dogs and answers live in this browser's localStorage, which the server
can't see."

The only file that touches `localStorage` directly is `src/lib/storage.ts`. `dogStore.ts` and
`homeStore.ts` go through it. The comment at `dogStore.ts:2` says this is so Lab 6 can swap in
Supabase in one place.

`src/app/globals.css` (styles) is also sent to and applied in the browser.

### Runs only on your laptop: tests

The `*.test.ts(x)` files and `src/test/` are run by **Vitest** when you type `npm test`. They
are never sent to visitors. They run in Node with `jsdom`, a pretend browser.

### Configuration

| File | Configures |
| --- | --- |
| `package.json` / `package-lock.json` | The app's name, its libraries and exact versions, and the `npm run dev`, `npm test`, etc. commands. |
| `next.config.ts` | Next.js options, including Tailwind CSS handling. |
| `tsconfig.json` | TypeScript, the typed version of JavaScript the app is written in. |
| `next-env.d.ts` | Type definitions Next.js generates (git-ignored). |
| `eslint.config.mjs` | The linter, which flags likely mistakes and style problems. |
| `vitest.config.ts` | The test runner. |
| `.gitignore` | Files Git should not track (`node_modules`, `.next`, `.env*` secrets, build files). |
| `README.md`, `AGENTS.md` | Notes for people and AI assistants (documentation, not code). |

## How much code is there?

Counted from the 52 files Git tracks in `app/`, **excluding** `node_modules/`, the generated
`package-lock.json`, and image files:

| Category | Lines |
| --- | ---: |
| App code: `src/lib/` (logic and data) | 625 |
| App code: `src/components/` (screens) | 774 |
| App code: `src/app/` (pages, layout, styles) | 110 |
| **App code subtotal** | **1,509** |
| Tests (`*.test.*` and `src/test/`) | 1,124 |
| Configuration | 159 |
| Documentation (`README.md`, `AGENTS.md`) | 45 |
| **Total** | **2,837** |

Nearly three-quarters of a line of test code is written for every line of app code.

## Summary

Foster Match today is a **browser-heavy app**. Vercel's server sends six small page files.
Everything else, including the matching rules, the forms, and all saved data, runs and lives in
the visitor's browser. Lab 6 changes that by moving the data into a Supabase database on a server.
