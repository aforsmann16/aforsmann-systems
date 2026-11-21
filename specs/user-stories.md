# User Stories

MVP stories for Foster Match (working name). Each story cites the requirement it comes from in
[requirements.md](../discovery/requirements.md), and each requirement cites the interviews.

---

### S1 (FR-5): Record a dog's fit details

As a **shelter staff member**, I want **to record a dog's energy level, cat compatibility, child
compatibility, and space needs on its profile** so that **fosters can judge fit without calling me first**.

Acceptance criteria:
- WHEN a signed-in staff member saves a dog with an energy level (Low, Medium, or High), cat
  compatibility (Good with cats, Not good with cats, or Unknown), child compatibility (Good with
  children, Not good with children, or Unknown), and space needs (Fine in an
  apartment, Needs a house or yard, or Unknown) THE SYSTEM SHALL save the dog and show it in the
  dog list.
- WHEN any of the four fit fields is left blank THE SYSTEM SHALL not save the dog and SHALL show
  "Choose an option for every field. Pick Unknown if you're not sure."
- WHEN a staff member changes a dog's details THE SYSTEM SHALL record today's date as the
  "Last updated" date.
- IF the user is not signed in as staff THE SYSTEM SHALL not show the add or edit controls.
  **v1:** "signed in as staff" means a Staff mode switch, saved in the browser, is on. This is
  for demos only and is not secure. Real staff sign-in comes in Lab 6.

---

### S2 (FR-1, FR-2, FR-3): See whether a dog fits my home

As a **foster parent**, I want **to see a dog's energy level, whether it gets along with cats
and children, and how much space it needs on its profile** so that **I can tell whether it fits my home before
I commit**.

Acceptance criteria:
- WHEN a foster opens a dog's profile THE SYSTEM SHALL show its energy level, cat compatibility,
  child compatibility, and space needs, each with its own label.
- IF a detail is Unknown THE SYSTEM SHALL show "Unknown, ask the shelter" for that detail
  and SHALL not leave it blank.
- WHEN a foster opens a dog's profile THE SYSTEM SHALL show the "Last updated" date.

---

### S3 (FR-4): Show only dogs that fit my home

As a **foster parent with a cat in a small apartment**, I want **to describe my home once and see
only the dogs that fit it** so that **I don't spend hours comparing profiles that were never a
match**.

Acceptance criteria:
- WHEN a foster selects "I have cats" THE SYSTEM SHALL hide dogs marked Not good with cats.
- WHEN a foster selects "I have cats" THE SYSTEM SHALL keep dogs whose cat compatibility is
  Unknown in the list and label them "Cat compatibility unknown".
- WHEN a foster selects "I have children" THE SYSTEM SHALL hide dogs marked Not good with
  children. *(Added after usability test 1.)*
- WHEN a foster selects "I have children" THE SYSTEM SHALL keep dogs whose child compatibility is
  Unknown in the list and label them "Child compatibility unknown". *(Added after usability test 1.)*
- WHEN a foster selects "I live in an apartment" THE SYSTEM SHALL hide dogs marked Needs a house
  or yard.
- WHEN a foster picks the most exercise they can give (Low, Medium, or High) THE SYSTEM SHALL hide
  dogs with a higher energy level.
- WHEN no dogs match THE SYSTEM SHALL show "No dogs match your home right now. Try changing your
  answers." and SHALL not show an empty list.
- WHEN a foster clears their answers THE SYSTEM SHALL show every dog again.
- WHEN a foster selects "I live in an apartment" THE SYSTEM SHALL keep dogs whose space needs are
  Unknown in the list and label them "Space needs unknown".
- WHEN a foster skips a question THE SYSTEM SHALL not filter on that question.
- WHEN a foster has no saved answers THE SYSTEM SHALL show the four questions first, one at a
  time, each with a short reason for asking.
- WHEN a foster has answered THE SYSTEM SHALL remember the answers on their next visit and show
  them in a "My home" bar above the list.
- WHEN dogs are hidden by the foster's answers THE SYSTEM SHALL list each hidden dog with the
  answer or answers that hid it.
- WHEN the dog list fails to load THE SYSTEM SHALL show an error message and a Try again button.
- WHEN the shelter has no dogs THE SYSTEM SHALL show "No dogs need a foster right now. Check back
  soon." and not the "No dogs match your home" message.
- WHEN a foster clears their answers THE SYSTEM SHALL show "Answers cleared. Undo" for a few
  seconds, and WHEN the foster taps Undo THE SYSTEM SHALL restore the answers.

Sources: [design/flow.md](../design/flow.md), [design/decision.md](../design/decision.md), and
[specs/v1-spec.md](v1-spec.md).

---

## Decisions for the student to confirm

- **Unknown cat compatibility (S3):** these dogs are kept in the list with a label, not hidden.
  CD found that many profiles left this out (Interview 2, note 4), so hiding them could empty the
  list. Change this if you'd rather hide them.
- **Children question (S1, S2, S3):** added after [usability test 1](../design/usability-test-1.md),
  where the participant asked for "more specific questions for a better match". **This is an
  assumption:** neither interview mentions children, so it should be checked in the next round of
  interviews or testing. Unknown dogs are kept with a label (same as cats), and the question comes
  right after the cats question.
- **Who counts as staff (S1):** how a staff account is set up is left for the build stage.
