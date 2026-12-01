-- Foster Match schema (draft for Lab 6). Built from architecture/erd.md.
-- Target: Supabase Postgres. Run once, in order, in the Supabase SQL editor.
--
-- Users are Supabase's own auth.users table (managed by Supabase sign-in), so this file
-- doesn't create a users table. Every table's user_id points at auth.users(id).
--
-- Allowed values match app/src/lib/types.ts exactly, so the app and the database agree.
-- Open decisions from erd.md ("Decisions for you") are NOT settled here. This file follows the
-- ERD as drafted: dogs keep shelter_id, age is age_years, home answers live in the database.

-- ---------------------------------------------------------------------------
-- shelters: one row per shelter. user_id = the staff member who created it.
-- Created before profiles, because a staff profile points at its shelter.
-- ---------------------------------------------------------------------------
create table public.shelters (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete restrict,
  name        text        not null check (length(trim(name)) > 0),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- profiles: one row per user. The primary key IS the user's id, so it has no
-- random default: it must match an existing auth.users row.
-- ---------------------------------------------------------------------------
create table public.profiles (
  user_id     uuid        primary key references auth.users (id) on delete cascade,
  role        text        not null check (role in ('foster', 'staff')),
  shelter_id  uuid        references public.shelters (id) on delete restrict,
  created_at  timestamptz not null default now(),
  -- ERD "Other problems" #3: staff must have a shelter, fosters must not.
  constraint profiles_shelter_matches_role check (
    (role = 'staff'  and shelter_id is not null) or
    (role = 'foster' and shelter_id is null)
  )
);

-- ---------------------------------------------------------------------------
-- dogs: one row per shelter dog. shelter_id says where the dog is;
-- user_id records the staff member who added it.
-- ---------------------------------------------------------------------------
create table public.dogs (
  id                   uuid        primary key default gen_random_uuid(),
  user_id              uuid        not null references auth.users (id) on delete restrict,
  shelter_id           uuid        not null references public.shelters (id) on delete restrict,
  name                 text        not null check (length(trim(name)) > 0),
  breed                text,       -- optional: the S1 form doesn't require it
  age_years            integer     not null check (age_years >= 0),
  sex                  text        not null check (sex in ('Male', 'Female')),
  energy_level         text        not null check (energy_level in ('Low', 'Medium', 'High')),
  cat_compatibility    text        not null check (cat_compatibility in
                         ('Good with cats', 'Not good with cats', 'Unknown')),
  child_compatibility  text        not null check (child_compatibility in
                         ('Good with children', 'Not good with children', 'Unknown')),
  space_needs          text        not null check (space_needs in
                         ('Fine in an apartment', 'Needs a house or yard', 'Unknown')),
  last_updated         timestamptz not null default now(),
  created_at           timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- home_answers: at most one row per foster. The primary key IS the user's id.
-- A foster who hasn't answered a question has 'Skipped', like the app today.
-- ---------------------------------------------------------------------------
create table public.home_answers (
  user_id             uuid        primary key references auth.users (id) on delete cascade,
  has_cats            text        not null default 'Skipped'
                        check (has_cats in ('Yes', 'No', 'Skipped')),
  has_children        text        not null default 'Skipped'
                        check (has_children in ('Yes', 'No', 'Skipped')),
  lives_in_apartment  text        not null default 'Skipped'
                        check (lives_in_apartment in ('Yes', 'No', 'Skipped')),
  max_exercise        text        not null default 'Skipped'
                        check (max_exercise in ('Low', 'Medium', 'High', 'Skipped')),
  updated_at          timestamptz not null default now(),
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- "Set by the system on every save" (spec): keep the timestamp current on
-- every update, so the app never has to send it.
-- ---------------------------------------------------------------------------
create function public.set_last_updated() returns trigger
language plpgsql as $$
begin
  new.last_updated := now();
  return new;
end;
$$;

create trigger dogs_set_last_updated
  before update on public.dogs
  for each row execute function public.set_last_updated();

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger home_answers_set_updated_at
  before update on public.home_answers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Indexes on foreign keys. Postgres doesn't add these on its own, and the app
-- looks dogs up by shelter.
-- ---------------------------------------------------------------------------
create index dogs_shelter_id_idx     on public.dogs (shelter_id);
create index dogs_user_id_idx        on public.dogs (user_id);
create index profiles_shelter_id_idx on public.profiles (shelter_id);
create index shelters_user_id_idx    on public.shelters (user_id);

-- ---------------------------------------------------------------------------
-- Row level security: ON for every table, with NO policies yet. That blocks
-- all access through the Supabase API until policies.sql adds the rules.
-- (The SQL editor still works, because it runs as the database owner.)
-- ---------------------------------------------------------------------------
alter table public.shelters     enable row level security;
alter table public.profiles     enable row level security;
alter table public.dogs         enable row level security;
alter table public.home_answers enable row level security;
