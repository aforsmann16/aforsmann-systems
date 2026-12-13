# Foster Match v1, spec

## Intent

Foster Match is for people who foster shelter dogs, new and experienced, and for the shelter
staff who describe the dogs. Its job is to let a foster tell whether a dog fits their home before
they commit. Each dog's profile shows its energy level, cat compatibility, and space needs, and a
foster can describe their home once and see only the dogs that fit. Today fosters can't find these
details in shelter profiles, so they lose hours to bad matches or give up on fostering. The problem,
users, and evidence are in [discovery/requirements.md](../discovery/requirements.md).

## Stories and acceptance criteria

The stories and their acceptance criteria are in [specs/user-stories.md](user-stories.md). That
file is the source of truth.

| Story | Who | What | Requirement |
|---|---|---|---|
| S1 | Shelter staff | Record a dog's energy level, cat compatibility, and space needs | FR-5 |
| S2 | Foster | See those three details on a dog's profile, with "Unknown, ask the shelter" when not known | FR-1, FR-2, FR-3 |
| S3 | Foster | Describe their home once and see only the dogs that fit it | FR-4 |

**Pending additions to S3.** These come from [design/flow.md](../design/flow.md) and
[design/decision.md](../design/decision.md). Copy them into `user-stories.md` before building S3:

- WHEN a foster selects "I live in an apartment" THE SYSTEM SHALL keep dogs whose space needs are
  Unknown in the list and label them "Space needs unknown".
- WHEN a foster skips a question THE SYSTEM SHALL not filter on that question.
- WHEN a foster has no saved answers THE SYSTEM SHALL show the three questions first, one at a
  time, each with a short reason for asking.
- WHEN a foster has answered THE SYSTEM SHALL remember the answers on their next visit and show
  them in a "My home" bar above the list.
- WHEN dogs are hidden by the foster's answers THE SYSTEM SHALL list each hidden dog with the
  answer or answers that hid it.
- WHEN the dog list fails to load THE SYSTEM SHALL show an error message and a Try again button.
- WHEN the shelter has no dogs THE SYSTEM SHALL show "No dogs need a foster right now. Check back
  soon." and not the "No dogs match your home" message.

## Screens and flow

- **Flow:** [design/flow.md](../design/flow.md), the S3 flow with every decision point, error, and
  empty state.
- **Chosen design:** a combination of two mockups, explained in
  [design/decision.md](../design/decision.md):
  - First visit: the guided questions from
    [mockup 2](../design/mockups/mockup-2-guided-questions.html), one per screen.
  - Main screen: the saved-home list from
    [mockup 3](../design/mockups/mockup-3-saved-home-list.html).
- **Fixes to make from the heuristic check** (Nielsen #3, user control and freedom):
  - Tapping a "My home" chip opens just that question.
  - Clear is its own button, separate from Edit.

| Screen | Story | What's on it |
|---|---|---|
| Home questions | S3 | One question per screen: cats, apartment, exercise. Back and Skip on each |
| Dog list (main) | S3 | "My home" bar, "N of M dogs fit", matching dogs with labels, "Why N dogs are hidden" |
| Dog profile | S2 | Energy, cats, space (each labeled), "Last updated" date |
| Add / edit dog | S1 | The three fit fields as required choices, staff only |

## Data

For v1, all data lives in the browser (`localStorage`, a small store each browser keeps for a
website). A real database comes in Lab 6.

> **Sprint 2 update:** since Lab 6, dogs and home answers are stored in Supabase, and everyone
> signs in. See S3 and S4 in [user-stories.md](user-stories.md) and
> [architecture/diagram.md](../architecture/diagram.md). This section describes v1 as built.

**Dog**, one per shelter dog:

| Field | Type | Allowed values | Story |
|---|---|---|---|
| `id` | text | Unique, made by the system | |
| `name` | text | Required | S1 |
| `breed` | text | For example "Beagle mix" | S1 |
| `ageYears` | number | 0 or more | S1 |
| `sex` | choice | Male, Female | S1 |
| `energyLevel` | choice | Low, Medium, High | S1, S2, S3 |
| `catCompatibility` | choice | Good with cats, Not good with cats, Unknown | S1, S2, S3 |
| `spaceNeeds` | choice | Fine in an apartment, Needs a house or yard, Unknown | S1, S2, S3 |
| `lastUpdated` | date | Set by the system on every save | S1, S2 |

`energyLevel` has no Unknown option. S1 requires Low, Medium, or High.

**Home answers**, one set per browser:

| Field | Type | Allowed values |
|---|---|---|
| `hasCats` | choice | Yes, No, Skipped |
| `livesInApartment` | choice | Yes, No, Skipped |
| `maxExercise` | choice | Low, Medium, High, Skipped |

**Sample data:** v1 starts with the eight fictional dogs from the mockups (Biscuit, Moose, Daisy,
Toby, Olive, Juniper, Pepper, Rocket). Together they cover every Good, Not good, and Unknown value,
so every S3 rule can be seen working.

## Decisions already made

- **Stack:** Next.js (TypeScript) with Tailwind, deployed to Vercel. Tests use Vitest.
- **S3 is the core story.** It is the job to be done in the requirements (FR-4), so it gets the
  full flow and design work first.
- **Main screen is mockups 3 and 2 combined.** First-time fosters need the questions explained
  (I2-Q1, I2-Q5), and fosters need to see why dogs were hidden in order to trust the filter
  (I1-cost, I1-Q4). See [design/decision.md](../design/decision.md).
- **Unknown values are kept and labeled, not hidden.** This applies to cat compatibility (decided
  in S3) and space needs (decided while drawing the flow). Many profiles leave these out
  (I2-Q4), so hiding them could empty the list.
- **Skipped questions don't filter anything.** A foster who doesn't answer still sees dogs.
- **Two different empty states.** "No dogs match your home" means change your answers. "No dogs
  need a foster right now" means changing answers won't help.
- **Home answers are saved in the browser for v1.** No sign-in is needed for fosters, and the
  answers never leave their device, which meets NFR-1 (privacy). *(Changed in Sprint 2: answers
  are now saved to the foster's account. See the Decisions section of
  [user-stories.md](user-stories.md).)*

## Considered and rejected

- **Mockup 1, filter sidebar.** Simplest to build and gives instant feedback, but it doesn't
  explain the questions to first-time fosters, and it doesn't say why dogs are hidden.
- **Mockup 2's one-dog-at-a-time results.** Good for focus, but fosters compare dogs (I2-Q1,
  I2-today), and a list makes comparing easy.
- **Hiding dogs with Unknown details.** Safer matches, but with thin profiles the list could
  end up empty, which is the same dead end CD hit (I2-Q1).
- **Saving home answers to an account for v1.** It would work across devices, but fosters would
  have to sign in, and it needs the Lab 6 database.

## Out of scope for v1

From the MVP scope in [requirements.md](../discovery/requirements.md#mvp-scope):

- **FR-6, notes from previous foster families.** Useful (I1-Q3), but it adds a third type of user.
- **FR-7, dogs from more than one shelter.** v1 uses one shelter.
- **FR-8, a foster's private notes on past dogs.** Only one interviewee does this (I1-Q3).
- **FR-9, foster applications.** Not a pain point in either interview.

Also out for v1:

- A real database and accounts (Lab 6).
- A desktop layout designed on purpose. The phone layout should still work on a laptop.

## Open questions

- **How does S1's staff-only rule work without accounts?** S1 says only signed-in staff see the
  add and edit controls. With no database in v1, real sign-in isn't possible yet. Options include
  a simple staff mode switch for v1 (not secure, demo only), or moving S1's sign-in criterion to
  Lab 6.
- **How can Clear be undone?** For example, an "Undo" message for a few seconds after clearing.
- **Message wording.** The error and "no dogs at all" messages are proposals and haven't been
  tested with users.
- **NFR-3, who supplied each detail.** Should v1's profile show "Last updated" only (S2), or also
  who supplied each detail? Not in any story yet.
- **Will shelters keep the data up to date?** This is the riskiest assumption in the requirements.
  No shelter staff have been interviewed yet.
