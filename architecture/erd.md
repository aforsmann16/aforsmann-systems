# Foster Match data model (ERD)

**Status:** Built in Supabase in Lab 6. [schema.sql](schema.sql) and [policies.sql](policies.sql)
are the SQL that was run, and row level security (RLS) is on for all four tables. The diagram
below matches `schema.sql`.

**What was built for the open decisions at the bottom** (the list itself is unchanged):

- **Problem 1:** `dogs` keeps both `shelter_id` and `user_id`. The policies still use `user_id`
  (only the person who added a dog can see or change it), not "staff at the dog's shelter".
- **Home answers:** in the database, in `home_answers` (since commit `4827bbe`).
- **Age:** `age_years`.
- **Per-detail sources (NFR-3):** not added.
- **Other problems 3 and 4:** handled in `schema.sql` (the role/shelter check constraint, and
  `on delete restrict`).

**Known gap:** `policies.sql` follows the Lab 6 rule "each user sees only rows where `user_id` is
their own id" on every table, including `dogs`. So a foster sees only dogs they added, which is
none, instead of the shelter's dogs. The two-account drill in
[labs/lab-06/rls-test.md](../labs/lab-06/rls-test.md) shows this rule at work. Fixing it means
deciding Problem 1.

**Sources:** the nouns and facts in [discovery/requirements.md](../discovery/requirements.md) and
[specs/v1-spec.md](../specs/v1-spec.md), and the data types the app uses today in
[app/src/lib/types.ts](../app/src/lib/types.ts). The app also has child compatibility, which was
added after usability test 1 and isn't in the spec yet.

## Diagram

```mermaid
erDiagram
  users ||--|| profiles : "has one"
  users ||--o{ shelters : "created"
  users ||--o{ dogs : "added"
  users ||--o| home_answers : "describes their home in"
  shelters |o--o{ profiles : "employs (staff only)"
  shelters ||--o{ dogs : "houses"

  users {
    uuid id PK "Supabase auth.users, managed by Supabase"
    timestamptz created_at
  }

  profiles {
    uuid user_id PK, FK "one profile per user"
    text role "foster or staff"
    uuid shelter_id FK "staff only, null for fosters"
    timestamptz created_at
  }

  shelters {
    uuid id PK
    uuid user_id FK "staff member who created the shelter"
    text name "required"
    timestamptz created_at
  }

  dogs {
    uuid id PK
    uuid user_id FK "staff member who added the dog"
    uuid shelter_id FK "required"
    text name "required"
    text breed
    int age_years "0 or more"
    text sex "Male or Female"
    text energy_level "Low or Medium or High, no Unknown"
    text cat_compatibility "Good or Not good or Unknown"
    text child_compatibility "Good or Not good or Unknown"
    text space_needs "Apartment or House-yard or Unknown"
    timestamptz last_updated "set by the system on every save"
    timestamptz created_at
  }

  home_answers {
    uuid user_id PK, FK "one set of answers per foster"
    text has_cats "Yes or No or Skipped"
    text has_children "Yes or No or Skipped"
    text lives_in_apartment "Yes or No or Skipped"
    text max_exercise "Low or Medium or High or Skipped"
    timestamptz updated_at
    timestamptz created_at
  }
```

### How to read the lines

| Line | Meaning |
|---|---|
| `users ‖—‖ profiles` | Every user has exactly one profile, and every profile belongs to one user |
| `users ‖—o{ shelters` | A user can create zero or many shelters. Each shelter has one creator |
| `users ‖—o{ dogs` | A staff member can add zero or many dogs. Each dog was added by one user |
| `users ‖—o\| home_answers` | A foster has zero or one set of home answers (zero until they answer) |
| `shelters \|o—o{ profiles` | A shelter employs zero or many staff. A profile belongs to zero shelters (fosters) or one (staff) |
| `shelters ‖—o{ dogs` | A shelter houses zero or many dogs. Each dog is at exactly one shelter |

### The `user_id` on every table

| Table | What `user_id` means |
|---|---|
| `users` | The table *is* the users. `id` is the user's ID |
| `profiles` | The user this profile describes (also the primary key) |
| `shelters` | The staff member who created the shelter |
| `dogs` | The staff member who added the dog |
| `home_answers` | The foster whose home this is (also the primary key) |

### Allowed values

Each `text` column with a list of values gets a **check constraint** in `schema.sql`, using the
exact values from `app/src/lib/types.ts` (for example `'Good with cats'`, `'Not good with cats'`,
`'Unknown'`). The diagram shortens them to fit.

### Not stored

These are worked out by the app each time, so they aren't columns: whether a dog fits, the
"N of M dogs fit" count, why a dog is hidden, and the "unknown" labels
([app/src/lib/match.ts](../app/src/lib/match.ts)).

## Normal form check

### First normal form (1NF): passes

1NF means each column holds one value, not a list, and no group of columns repeats.

- Every column holds a single value. There's no column like `good_with = "cats, children"`.
- **Watch for this later:**
  - FR-2 mentions "other pets". If you add dogs, rabbits and so on, give each its own column or
    use a separate table. Don't put a list in one column.
  - NFR-3 asks who supplied *each* detail. Adding `energy_source`, `cat_source`,
    `child_source`, ... would be a repeating group. A separate `dog_detail_sources` table would
    stay in 1NF.

### Second normal form (2NF): passes

2NF means no column depends on only *part* of a primary key. That can only happen when a primary
key is made of two or more columns. Every table here has a one-column primary key, so 2NF passes
automatically.

### Third normal form (3NF): one problem

3NF means every non-key column depends on the primary key directly, not through another non-key
column.

**Problem 1: a dog's shelter can be worked out in two ways (`dogs.shelter_id` vs
`dogs.user_id`).** If the rule is "a dog is at the shelter of the staff member who added it",
then `dogs.id → user_id → profiles.shelter_id` already gives the shelter, and `dogs.shelter_id`
repeats it. If a staff member moves to another shelter, the two can disagree. This comes from
the "every table has a `user_id` owner" rule. It also shows up as a requirements problem: S1
says *any* signed-in staff member can edit a dog. If `user_id` means "owner" and the security
policies only let owners edit, a coworker at the same shelter couldn't edit the dog.

Options:
- **A. Shelter owns the dog; `user_id` only records who added it** (recommended). Keep
  `shelter_id` as the source of truth, treat `user_id` as history ("added by"), and write the
  edit policy as "staff at the dog's shelter can edit". The two columns no longer state the same
  fact.
- **B. Drop `dogs.shelter_id`** and always look up the shelter through the user who added it.
  This passes 3NF, but a dog would change shelters whenever its creator did.

### Other problems (not normal-form violations)

2. **`age_years` goes out of date.** It depends on today's date, so a dog saved as 2 years old
   stays 2 forever. Store `birth_date` (or an estimated birth date) and work out the age when
   showing it.
3. **`profiles.shelter_id` depends on `profiles.role`.** Fosters must have no shelter, and staff
   must have one. Neither column decides the other's value, so this isn't a 3NF problem, but the
   database needs a check constraint to enforce it.
4. **`shelters.user_id` is weak ownership.** If the staff member who created a shelter deletes
   their account, the delete rule decides what happens: delete the shelter (and its dogs) or
   block the delete. Choose `on delete restrict` or `set null` instead of `cascade`.
5. **The spec is behind the code.** `child_compatibility` and `has_children` are in the app and
   in this ERD, but not in the Data section of `specs/v1-spec.md`.

## Decisions for you

- **Problem 1:** option A or B?
- **Home answers in the database or the browser?** The spec saved them in the browser so they
  never leave the foster's device (NFR-1). Putting them in `home_answers` means fosters need
  to sign in, but their answers follow them across devices. If you keep them in the browser,
  remove `home_answers` from this diagram.
- **`age_years` or `birth_date`?**
- **Per-detail sources (NFR-3):** add a table now or leave it out of v1?
