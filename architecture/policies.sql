-- Foster Match row level security policies (Lab 6, Part D).
-- Run AFTER schema.sql, once, in the Supabase SQL Editor.
--
-- The rule (from the lab): each signed-in user can select, insert, update and delete
-- ONLY the rows where user_id = auth.uid(), on every table.
--   auth.uid()     = the id of the user who is signed in (null if nobody is).
--   to authenticated = the policy only applies to signed-in users. Anyone not signed in
--                    gets no policy, so RLS blocks them from everything.
--
-- schema.sql already turned RLS on for all four tables. Without policies, RLS blocks
-- everything; each policy below opens up exactly one kind of access.
--
-- (select auth.uid()) is wrapped in a select so Postgres works it out once per query,
-- not once per row. Supabase recommends this; the result is the same.
--
-- USING      = which existing rows you can see / change / delete.
-- WITH CHECK = what a new or changed row must look like to be saved.
--              It stops a user from inserting a row with someone else's user_id.

-- ---------------------------------------------------------------------------
-- shelters: user_id = the staff member who created the shelter
-- ---------------------------------------------------------------------------
create policy "shelters: select own" on public.shelters
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "shelters: insert own" on public.shelters
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "shelters: update own" on public.shelters
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "shelters: delete own" on public.shelters
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- profiles: user_id = the user this profile describes
-- ---------------------------------------------------------------------------
create policy "profiles: select own" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "profiles: insert own" on public.profiles
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "profiles: delete own" on public.profiles
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- dogs: user_id = the staff member who added the dog
-- ---------------------------------------------------------------------------
create policy "dogs: select own" on public.dogs
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "dogs: insert own" on public.dogs
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "dogs: update own" on public.dogs
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "dogs: delete own" on public.dogs
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- home_answers: user_id = the foster whose home this is
-- ---------------------------------------------------------------------------
create policy "home_answers: select own" on public.home_answers
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "home_answers: insert own" on public.home_answers
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "home_answers: update own" on public.home_answers
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "home_answers: delete own" on public.home_answers
  for delete to authenticated
  using (user_id = (select auth.uid()));
