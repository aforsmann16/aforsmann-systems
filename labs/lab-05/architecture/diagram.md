# Architecture Diagrams: Foster Match

Built from [code-base-analysis.md](code-base-analysis.md) and [data-flow.md](data-flow.md).
GitHub and VS Code show these Mermaid diagrams as pictures.

**How to read them:** boxes are places where code runs or data is kept. Solid arrows
(`-->`) are **requests**; dotted arrows (`-.->`) are **responses**. Numbers give the order.

## Diagram 1: Today (v1, no database)

```mermaid
flowchart LR
    subgraph DEV["Developer laptop"]
        CODE["app/ source code<br/>(Next.js + TypeScript)"]
    end

    subgraph VERCEL["Vercel (external service: hosting)"]
        SERVER["Server components<br/>layout.tsx, page.tsx files<br/>build the page frame"]
        STATIC["Built JS + CSS files"]
    end

    subgraph BROWSER["Visitor's browser (phone or laptop)"]
        UI["Client components<br/>DogListScreen, HomeQuestions,<br/>DogProfile, DogEditor, StaffToggle"]
        LOGIC["lib/ logic<br/>match.ts, listState.ts,<br/>validateDog.ts, sampleDogs.ts"]
        STORE["lib/ storage functions<br/>dogStore.ts, homeStore.ts,<br/>staffMode.ts → storage.ts"]
        LS[("localStorage<br/>fosterMatch.dogs<br/>fosterMatch.home<br/>fosterMatch.staffMode")]
    end

    CODE -- "deploy (git push / vercel)" --> VERCEL

    UI -- "1. GET / (page request)" --> SERVER
    SERVER -. "2. HTML frame + 'Loading dogs…'" .-> UI
    UI -- "3. GET JS/CSS files" --> STATIC
    STATIC -. "4. JavaScript bundles" .-> UI

    UI -- "5. read / save" --> STORE
    STORE -- "6. getItem / setItem" --> LS
    LS -. "7. saved text" .-> STORE
    STORE -. "8. dogs + answers" .-> UI
    UI -- "9. matchDogs, pickListState" --> LOGIC
    LOGIC -. "10. fits + hidden dogs" .-> UI
```

**What the diagram shows:**

- **Only steps 1–4 cross the internet.** They fetch the page and its code from Vercel.
- **Steps 5–10 stay inside the browser.** Saving answers or a dog never reaches a server, so
  DevTools → Network shows **no request** when you save.
- **Each browser has its own `localStorage`.** Staff on one device and fosters on another
  never see each other's data.
- **External services:** Vercel only. The app loads no outside fonts, analytics, or APIs.

## Diagram 2: After Lab 6 (with a Supabase database)

The plan for Lab 6, from `specs/v1-spec.md` ("A real database and accounts (Lab 6)") and
`lib/dogStore.ts:2` ("Lab 6 can swap in Supabase here"). Not built yet; details may change.

```mermaid
flowchart LR
    subgraph DEV["Developer laptop"]
        CODE["app/ source code"]
        ENV[".env.local<br/>(Supabase URL + keys,<br/>never committed)"]
    end

    subgraph VERCEL["Vercel (external service: hosting)"]
        SERVER["Server components<br/>page files"]
        STATIC["Built JS + CSS files"]
        VENV["Vercel environment variables<br/>(same Supabase settings)"]
    end

    subgraph BROWSER["Visitor's browser"]
        UI["Client components<br/>DogListScreen, HomeQuestions,<br/>DogProfile, DogEditor"]
        LOGIC["lib/ logic<br/>match.ts, listState.ts, validateDog.ts"]
        STORE["lib/dogStore.ts<br/>(now calls Supabase)"]
        HOME["lib/homeStore.ts"]
        LS[("localStorage<br/>fosterMatch.home only<br/>(answers stay private, NFR-1)")]
    end

    subgraph SUPA["Supabase (external service: database + sign-in)"]
        AUTH["Supabase Auth<br/>staff sign-in"]
        API["Supabase API<br/>checks policies.sql rules"]
        DB[("Postgres database<br/>dogs table<br/>(architecture/schema.sql)")]
    end

    CODE -- "deploy" --> VERCEL
    ENV -. "copied to" .-> VENV

    UI -- "1. GET / (page request)" --> SERVER
    SERVER -. "2. HTML frame" .-> UI
    UI -- "3. GET JS/CSS files" --> STATIC
    STATIC -. "4. JavaScript bundles" .-> UI

    UI -- "5. load / save dogs" --> STORE
    STORE -- "6. HTTPS: select / insert / update dogs" --> API
    API -- "7. SQL" --> DB
    DB -. "8. rows" .-> API
    API -. "9. JSON: dogs (or 'not allowed')" .-> STORE
    STORE -. "10. dogs" .-> UI

    UI -- "11. staff sign in" --> AUTH
    AUTH -. "12. session (who is signed in)" .-> UI

    UI -- "save / read answers" --> HOME
    HOME -- "getItem / setItem" --> LS
    UI -- "matchDogs (with answers + dogs)" --> LOGIC
```

**What changes from today:**

- **Dogs move to a shared database.** Every visitor now sees the same dogs, so a dog staff add
  appears on every foster's phone. Saving a dog becomes a real network request (steps 6–9),
  visible in DevTools, like the message wall's `POST /messages`.
- **Real staff sign-in replaces the Staff mode switch** (`staffMode.ts`, which anyone can turn on).
  Supabase's policies (`policies.sql`) refuse edits from anyone who is not signed-in staff.
  This check happens on Supabase's server, not in the browser, so it can't be bypassed in DevTools.
- **Home answers stay in the browser.** The spec chose this for privacy: no foster sign-in, and
  answers never leave the device.
- **Matching still runs in the browser** (`match.ts`), using dogs from Supabase and answers from
  `localStorage`.
- **New secrets:** the Supabase settings go in `app/.env.local` (git-ignored) and in Vercel's
  environment variables, never in Git.
- **External services:** Vercel and Supabase.

## Checked against the running app

The lab asks to check this diagram against DevTools on the deployed app. To do that, open the
deployed Foster Match with DevTools → Network on **All**, reload, then answer the home questions.

- [ ] On reload: one document request to the Vercel URL, then `.js` and `.css` files from the same
  domain (steps 1–4).
- [ ] No requests to any other domain (only Vercel, as the diagram says).
- [ ] While answering the questions and seeing matches: **no new requests** (steps 5–10 stay in the browser).
- [ ] Application → Local Storage → the Vercel URL: `fosterMatch.home` appears after answering.
