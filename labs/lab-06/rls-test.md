# RLS test: the two-account drill (Lab 6, Part D)

**Date:** Dec 1, 2026
**App:** Foster Match, running locally (`npm run dev`) against Supabase
**Policies:** [architecture/policies.sql](../../architecture/policies.sql): each signed-in user can
select, insert, update and delete only rows where `user_id = auth.uid()`.
**Test users:** A and B, both staff, each with their own shelter. (Emails and passwords are not
recorded here.)

## Part 1: RLS on

Record A's dog first: **Dog name:** billie

| # | Step | What I expected | What actually happened |
|---|---|---|---|
| 1 | Signed in as **A**, added a dog | It shows in A's list | Worked in the app. The dog I added showed up in Supabase. |
| 2 | Signed out, signed in as **B**, opened the dog list | A's dog is **not** in B's list | B's list said "No dogs need a foster right now." A's dog was not there. |
| 3 | As B, opened A's dog by pasting its address (`/dogs/<id>`) | "We couldn't find that dog" | The page said "We couldn't find that dog. It may have been removed." B could not open A's dog, even with its exact address. |
| 4 | As B, opened A's dog's edit page (`/staff/dogs/<id>/edit`) | "We couldn't find that dog", no form | The page said "We couldn't find that dog." No edit form was shown, even though B is staff. |
| 5 | As B, tried to delete A's dog through the screens | No way to (the app has no delete button, and B can't see the dog) | There was no way to delete it. The app has no delete button, and B couldn't open A's dog at all. |

## Part 2: RLS off on the `dogs` table

Turned RLS **off** with: `alter table public.dogs disable row level security;`

| # | Step | What I expected | What actually happened |
|---|---|---|---|
| 6 | Signed in as **B**, opened the dog list | B sees **every** dog: A's dog and the 8 seed dogs | B's list showed all the dogs, including A's dog, even though none of them belong to B. |
| 7 | As B, opened A's dog's edit page and saved a change | The form opens and the change **saves**, even though the dog is A's | The edit form opened, and B's change to A's dog saved. |

Turned RLS **back on** with: `alter table public.dogs enable row level security;`

| # | Step | What I expected | What actually happened |
|---|---|---|---|
| 8 | As B, reloaded the dog list | A's dog is gone from B's list again | The dogs were gone from B's list again. |

## What B could see with RLS off
With the RLS off, B could see all of the different dogs in the system.
