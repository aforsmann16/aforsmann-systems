# Design decision: main screen for S3

Which mockup of the main screen (S3, show only dogs that fit my home) to build, and why.
The flow all three follow is in [flow.md](flow.md).

## Options considered

| Option | Layout and flow | What it assumes about the user |
|---|---|---|
| [1: Filter sidebar](mockups/mockup-1-filter-sidebar.html) | Desktop sidebar of questions beside a grid of dogs. Everything on one screen, and the list updates as answers change | Browsing on a laptop; already knows their home; likes trying different answers |
| [2: Guided questions](mockups/mockup-2-guided-questions.html) | Three questions, one per screen, with explanations, then matching dogs one at a time | New to fostering (like CD); needs each question explained; prefers one decision at a time |
| [3: Saved home list](mockups/mockup-3-saved-home-list.html) | Phone list with a saved "My home" bar, plus a section explaining why dogs were hidden | Checks back often on a phone; wants to see what the filter left out |

## Decision

**Combine 3 and 2.** The main screen is mockup 3's phone list: the saved "My home" bar, the
matching dogs, and a "Why N dogs are hidden" section. The first time a foster visits, before any
answers are saved, they see mockup 2's three explained questions, one per screen. Their answers
become the "My home" bar. Editing "My home" later reopens the same questions with the saved
answers already selected.

From mockup 2 I'm keeping only the questions. Results are a list, not one dog at a time.

## Why

- **First-time fosters need the questions explained.** CD spent "five or six hours" researching and
  gave up without applying (I2-Q1, I2-Q5). NFR-2 says a first-timer must be able to judge fit
  without contacting anyone. Mockup 2's short "why we ask" lines under each question do that, and
  mockup 1's bare checkboxes don't.
- **Fosters need to trust the filter.** RD's main cost is not knowing "whether a dog's energy level
  or behavior is accurately represented" (I1-cost), and their worst placements came from trusting
  the profile alone (I1-Q4). A filter that hides dogs without explanation asks for that same blind
  trust. Mockup 3's "Why hidden" section shows the reasoning.
- **Fosters come back more than once.** Both interviewees browse posts and shelter sites over time
  (I1-Q1, I2-Q1, I2-Q3). Saving the answers means they describe their home once, which is the S3
  story's own wording ("describe my home once").
- **A list lets fosters compare.** RD and CD both compare dogs (I2-Q1, I2-today). Mockup 2's one dog
  at a time makes comparing harder.

## What I'm giving up

- **Simplicity.** This is the most to build: a question screen, a list screen, saved answers,
  and the hidden-reasons section. Mockup 1 is one screen.
- **Instant feedback while answering.** In mockup 1, each answer changes the list immediately. Here the
  foster finishes the questions before seeing results.
- **A desktop layout.** Mockup 3 is designed for phones. On a laptop it will need a wider layout,
  which isn't designed yet.

## Check against two of Nielsen's heuristics

### #1 Visibility of system status

*The system should always keep users informed about what is going on.*

| Check | Result |
|---|---|
| Does the foster know how many dogs match? | **Pass.** "4 of 8 dogs fit" at the top of the list |
| Does the foster know which answers are filtering the list? | **Pass.** The "My home" chips are always visible |
| Does the foster know why a dog is missing? | **Pass.** "Why 4 dogs are hidden" lists each dog and its reason |
| Does the foster know where they are in the questions? | **Pass.** "Question 2 of 3" and a progress bar (from mockup 2) |
| Does the foster know when nothing matches, or loading failed? | **Pass, if built as in flow.md.** The no-matches, no-dogs, and error states each have their own message. None of the mockups show them yet, so they must be checked in the real app |

### #3 User control and freedom

*Users need a clearly marked "emergency exit" to leave an unwanted state.*

| Check | Result |
|---|---|
| Can the foster skip a question they don't want to answer? | **Pass.** Every question has "Skip this question" |
| Can the foster go back a question? | **Pass.** "← Back" on questions 2 and 3 |
| Can the foster change one answer without starting over? | **Fix needed.** Mockup 2's "Change answers" restarts at question 1. Tapping a "My home" chip should open just that question |
| Can the foster clear all answers (AC6)? | **Fix needed.** Mockup 3 squeezes "Edit · Clear" into one small link. Clear must be its own button, and it should be easy to undo, since it erases saved answers |

**Result:** the combined design passes #1. It needs two fixes to pass #3: tapping a chip edits
just that answer, and Clear is a separate, undoable button.

## Spec changes this causes

These need to be added to S3 in [user-stories.md](../specs/user-stories.md) before building:

- **Hidden dogs explained:** the system shall list each hidden dog with the answer(s) that hid it.
- **Saved answers:** the system shall remember the foster's answers for their next visit.
  **Open question:** saved in the browser, or in a signed-in account? An account means fosters
  must sign in. The browser means answers are lost on a new device. NFR-1 (privacy) applies either way.
- **First visit:** WHEN a foster has no saved answers THE SYSTEM SHALL show the questions first,
  one at a time, with a reason for each.
- **Unknown space needs** and **skipped answers**, still open from [flow.md](flow.md#open-items).

Also update [flow.md](flow.md): it starts with "Show every dog" before the questions. With this
design, a first-time foster sees the questions first.
