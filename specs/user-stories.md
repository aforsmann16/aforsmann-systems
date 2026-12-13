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
  "Signed in as staff" means signed in (S4) with an account whose profile has role `staff` and a
  shelter. *(Sprint 2, Lab 6: replaces v1's Staff mode switch, which anyone could turn on.)*
- IF a user who is not staff opens the add or edit screen THE SYSTEM SHALL show "Only shelter
  staff can add or edit dogs. Sign in with a staff account to continue." and SHALL not show the
  form. *(Sprint 2, Lab 6)*
- IF a user who is not staff tries to save a dog anyway (for example, from DevTools) THE SYSTEM
  SHALL refuse it in the database, using the row level security rules in
  [policies.sql](../architecture/policies.sql). *(Sprint 2, Lab 6)*
- WHEN saving a dog fails THE SYSTEM SHALL keep the form filled in and show "We couldn't save the
  dog. Check your connection and try again. You can only edit dogs you added." *(Sprint 2, Lab 6)*
- WHEN a staff member pastes notes and taps "Suggest from notes" THE SYSTEM SHALL suggest a cat
  compatibility value for the staff member to keep or change. The full rules are in
  [ai-feature.md](ai-feature.md). *(Sprint 2, Lab 8)*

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
- WHEN a foster opens a dog's profile THE SYSTEM SHALL show a photo of the dog's breed from Dog
  CEO, captioned "A photo of the breed, not [name]. Source: Dog CEO." IF Dog CEO has no photo of
  that breed THE SYSTEM SHALL show another dog, captioned "No photos of this breed, so here's
  another dog. Source: Dog CEO." *(Sprint 2, Lab 6 Part E)*
- IF the photo service is down, too slow (over 5 seconds), or sends something unexpected THE
  SYSTEM SHALL show a message saying which one, followed by "The rest of the profile still
  works.", and SHALL still show every other detail. *(Sprint 2, Lab 6 Part E)*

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
  them in a "My home" bar above the list. The answers are saved to the foster's account, so they
  follow them to any device where they sign in. *(Sprint 2, Lab 6: v1 saved them in the browser.)*
- WHEN saving the answers fails THE SYSTEM SHALL put the previous answers back and show "We
  couldn't save your answers. Check your connection and try again." *(Sprint 2, Lab 6)*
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

### S4 (supports FR-5 and NFR-1): Sign in *(Sprint 2, Lab 6)*

As a **foster parent or shelter staff member**, I want **to sign in to my own account** so that
**my home answers stay private to me, and only staff can change the dogs**.

Acceptance criteria:
- IF nobody is signed in THE SYSTEM SHALL show "Sign in to see the dogs." with a Sign in button
  instead of the dog list.
- WHEN a user enters a matching email and password THE SYSTEM SHALL sign them in and show
  "You're signed in".
- IF the email or password is blank THE SYSTEM SHALL show "Enter your email and password." and
  SHALL not try to sign in.
- IF the email and password don't match an account THE SYSTEM SHALL show "That email and password
  don't match. Check them and try again."
- IF sign-in fails for any other reason THE SYSTEM SHALL show "We couldn't sign you in. Check your
  connection and try again."
- WHEN a user is signed in THE SYSTEM SHALL show who is signed in, with a Sign out button, at the
  bottom of every page.
- WHEN a user reads or saves home answers THE SYSTEM SHALL only let them see and change their own
  (row level security in [policies.sql](../architecture/policies.sql)).

There is no sign-up screen yet: accounts are created in the Supabase dashboard.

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
- **Who counts as staff (S1):** a user whose `profiles` row has role `staff` and a shelter. Both
  the account and the role are set up in Supabase, not in the app. *(Updated in Sprint 2.)*
- **Home answers moved to the database (S3, NFR-1):** v1 kept them in the browser so they never
  left the device. Since Lab 6 they're in Supabase, so fosters must sign in. NFR-1 asks that home
  details not be shown publicly. Row level security still meets that, because each foster can
  only read their own answers. *(Sprint 2)*
- **Known gap: fosters can't see shelter dogs (S2, S3).** The `dogs` policies only return dogs
  the signed-in user added, so a foster's list is empty. This is recorded under "Known gap" in
  [architecture/erd.md](../architecture/erd.md) and left for later. *(Sprint 2)*
