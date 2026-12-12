# Architecture Diagrams: Foster Match

Built from [code-base-analysis.md](../labs/lab-05/architecture/code-base-analysis.md) and [data-flow.md](../labs/lab-05/architecture/data-flow.md).
GitHub and VS Code show these Mermaid diagrams as pictures.

**How to read them:** boxes are places where code runs or data is kept. Solid arrows
(`-->`) are **requests**; dotted arrows (`-.->`) are **responses**. Numbers give the order.

## Diagram 1: v1 (Sprint 1, no database)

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

## Diagram 2: Now (Sprint 2, with Supabase and two server routes)

What the deployed app does today, checked against the code in `app/src/`. Supabase came in
Lab 6, the Dog CEO photo route in Lab 6 Part E, and the AI cat suggestion in Lab 8.

```mermaid
flowchart LR
    subgraph DEV["Developer laptop"]
        CODE["app/ source code"]
        ENV[".env.local (never committed)<br/>Supabase URL + publishable key,<br/>GROQ_API_KEY, GROQ_MODEL"]
    end

    subgraph BROWSER["Visitor's browser (foster or staff)"]
        UI["Client components<br/>DogListScreen, HomeQuestions, DogProfile,<br/>DogEditor + DogForm, CatSuggester,<br/>DogPhoto, AccountBar, sign-in page"]
        LOGIC["lib/ logic<br/>match.ts, listState.ts, validateDog.ts"]
        STORE["lib/ data functions<br/>auth.ts, db.ts, dogStore.ts,<br/>homeStore.ts → supabase.ts"]
    end

    subgraph VERCEL["Vercel (external service: hosting)"]
        SERVER["Server components<br/>page files"]
        STATIC["Built JS + CSS files"]
        PHOTO["Route: GET /api/dog-photo"]
        CATAPI["Route: POST /api/cat-suggestion<br/>requireStaff.ts → suggestCat.ts"]
        VENV["Vercel environment variables<br/>(same settings as .env.local)"]
    end

    subgraph SUPA["Supabase (external service: database + sign-in)"]
        AUTH["Supabase Auth<br/>email + password sign-in"]
        API["Supabase API<br/>checks policies.sql (RLS)"]
        DB[("Postgres database<br/>shelters, profiles, dogs, home_answers<br/>(architecture/schema.sql)")]
    end

    DOGCEO["Dog CEO API<br/>(external service: breed photos)"]
    GROQ["Groq API<br/>(external service: AI model)"]

    CODE -- "deploy (git push)" --> VERCEL
    ENV -. "copied to" .-> VENV

    UI -- "1. GET / (page request)" --> SERVER
    SERVER -. "2. HTML frame" .-> UI
    UI -- "3. GET JS/CSS files" --> STATIC
    STATIC -. "4. JavaScript bundles" .-> UI

    UI -- "5. sign in" --> AUTH
    AUTH -. "6. session (who is signed in)" .-> UI

    UI -- "7. load / save dogs and home answers" --> STORE
    STORE -- "8. HTTPS + sign-in token" --> API
    API -- "9. SQL (only rows this user may see)" --> DB
    DB -. "10. rows" .-> API
    API -. "11. JSON (or 'not allowed')" .-> STORE
    STORE -. "12. dogs + answers" .-> UI
    UI -- "13. matchDogs" --> LOGIC
    LOGIC -. "14. fits + hidden dogs" .-> UI

    UI -- "15. GET photo for a breed" --> PHOTO
    PHOTO -- "16. HTTPS (5-second limit)" --> DOGCEO
    DOGCEO -. "17. image URL" .-> PHOTO
    PHOTO -. "18. imageUrl (or down / slow / unexpected)" .-> UI

    UI -- "19. POST notes + sign-in token" --> CATAPI
    CATAPI -- "20. is this user staff? (profiles.role)" --> API
    CATAPI -- "21. HTTPS + GROQ_API_KEY (10-second limit)" --> GROQ
    GROQ -. "22. label + quote" .-> CATAPI
    CATAPI -. "23. suggestion (or an error code)" .-> UI
```

**What changed since v1:**

- **Everyone signs in.** Every policy in `policies.sql` is `to authenticated`, so a visitor who
  is not signed in gets no rows. Staff are the users whose `profiles.role` is `staff`; this
  replaces v1's Staff mode switch, which anyone could turn on.
- **All data moved to Supabase.** Dogs and home answers are stored in the database (steps 7–12),
  so saving is now a real network request you can see in DevTools. The app no longer uses
  `localStorage`. Home answers left the browser, which changes the v1 spec's privacy choice
  (NFR-1): RLS now keeps each foster's `home_answers` row private to them.
- **Known gap:** the `dogs` policies only return dogs the signed-in user added, so in step 11 a
  foster gets no dogs back. See "Known gap" in [erd.md](erd.md).
- **Matching still runs in the browser** (`match.ts`, steps 13–14).
- **Two server routes talk to outside services** so the browser never does. `/api/dog-photo`
  calls Dog CEO and sends back only the image URL. `/api/cat-suggestion` first checks that the
  caller is staff by reading their profile *as them* (RLS still applies), then calls Groq. The
  Groq key stays on the server and never reaches the browser.
- **Secrets:** `GROQ_API_KEY` is the only real secret. The Supabase URL and publishable key are
  public by design (RLS protects the data), but are still kept in `.env.local` and Vercel's
  environment variables, never in Git.
- **External services:** Vercel, Supabase, Dog CEO, and Groq.

## Checked against the running app

The Lab 5 check of v1 is recorded in
[labs/lab-05/architecture/diagram.md](../labs/lab-05/architecture/diagram.md). To check this
diagram, open the deployed app with DevTools → Network on **All**, reload, sign in, and use it.

- [ ] Signing in sends a request to the Supabase domain (steps 5–6).
- [ ] Loading the dog list and saving home answers send requests to the Supabase domain (steps 8–11).
- [ ] A dog profile requests `/api/dog-photo` on the Vercel domain, not `dog.ceo` directly (step 15).
- [ ] As staff, "suggest" requests `/api/cat-suggestion` on the Vercel domain, and no request goes to Groq from the browser (step 19).
- [ ] Application → Local Storage shows no `fosterMatch.*` keys.
