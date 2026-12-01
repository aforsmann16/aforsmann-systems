-- Foster Match fake seed data (draft for Lab 6). Run AFTER schema.sql.
-- Every person, email, and shelter here is made up. Emails use example.com, a domain
-- reserved for examples, so nothing is ever sent to a real person.
--
-- Fixed ids (instead of gen_random_uuid()) let the rows below point at each other.
-- The ids are readable on purpose: ...0001xx = users, ...0002xx = shelters, ...0003xx = dogs.
--
-- Row counts: 8 users (3 staff, 5 fosters), 3 shelters, 8 profiles, 8 dogs, 5 home_answers.
-- The 8 dogs are the app's sample dogs (app/src/lib/sampleDogs.ts). Together they use every
-- allowed value, so every matching rule can be seen working.

begin;

-- ---------------------------------------------------------------------------
-- 1. Users, in Supabase's auth.users table. These are bare rows so the foreign
-- keys have something to point at. They have NO password and can't sign in.
-- To test signing in, create test users in the Supabase dashboard instead
-- (Authentication > Users) and swap their ids in here.
-- ---------------------------------------------------------------------------
insert into auth.users
  (instance_id, id, aud, role, email, email_confirmed_at,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  -- staff
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000101',
   'authenticated', 'authenticated', 'staff.riverbend@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000102',
   'authenticated', 'authenticated', 'staff.pinehollow@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000103',
   'authenticated', 'authenticated', 'staff.cedarcreek@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  -- fosters
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000111',
   'authenticated', 'authenticated', 'foster1@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000112',
   'authenticated', 'authenticated', 'foster2@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000113',
   'authenticated', 'authenticated', 'foster3@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000114',
   'authenticated', 'authenticated', 'foster4@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000115',
   'authenticated', 'authenticated', 'foster5@example.com', now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now())
-- If these fake users are already there (from an earlier run), keep them instead of failing.
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Shelters (fictional names). Each was created by one staff member.
-- ---------------------------------------------------------------------------
insert into public.shelters (id, user_id, name) values
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000101', 'Riverbend Dog Rescue'),
  ('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000102', 'Pine Hollow Animal Shelter'),
  ('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000103', 'Cedar Creek Pet Haven');

-- ---------------------------------------------------------------------------
-- 3. Profiles: staff have a shelter, fosters don't (the check constraint
-- in schema.sql rejects anything else).
-- ---------------------------------------------------------------------------
insert into public.profiles (user_id, role, shelter_id) values
  ('00000000-0000-0000-0000-000000000101', 'staff',  '00000000-0000-0000-0000-000000000201'),
  ('00000000-0000-0000-0000-000000000102', 'staff',  '00000000-0000-0000-0000-000000000202'),
  ('00000000-0000-0000-0000-000000000103', 'staff',  '00000000-0000-0000-0000-000000000203'),
  ('00000000-0000-0000-0000-000000000111', 'foster', null),
  ('00000000-0000-0000-0000-000000000112', 'foster', null),
  ('00000000-0000-0000-0000-000000000113', 'foster', null),
  ('00000000-0000-0000-0000-000000000114', 'foster', null),
  ('00000000-0000-0000-0000-000000000115', 'foster', null);

-- ---------------------------------------------------------------------------
-- 4. Dogs: the app's 8 sample dogs, with the same details and dates.
-- Each dog was added by the staff member at its shelter (so user_id and
-- shelter_id agree; see ERD Problem 1).
-- ---------------------------------------------------------------------------
insert into public.dogs
  (id, user_id, shelter_id, name, breed, age_years, sex,
   energy_level, cat_compatibility, child_compatibility, space_needs, last_updated)
values
  ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201',
   'Daisy',   'Chihuahua mix',     9, 'Female', 'Low',    'Unknown',            'Not good with children', 'Fine in an apartment',  '2026-11-17'),
  ('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201',
   'Moose',   'Labrador mix',      6, 'Male',   'Low',    'Good with cats',     'Good with children',     'Fine in an apartment',  '2026-11-15'),
  ('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201',
   'Toby',    'Corgi mix',         2, 'Male',   'Medium', 'Good with cats',     'Unknown',                'Unknown',               '2026-11-14'),
  ('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202',
   'Biscuit', 'Beagle mix',        3, 'Male',   'Medium', 'Good with cats',     'Good with children',     'Fine in an apartment',  '2026-11-12'),
  ('00000000-0000-0000-0000-000000000305', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202',
   'Olive',   'Greyhound',         5, 'Female', 'Low',    'Not good with cats', 'Unknown',                'Fine in an apartment',  '2026-11-10'),
  ('00000000-0000-0000-0000-000000000306', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202',
   'Juniper', 'Border Collie mix', 1, 'Female', 'High',   'Good with cats',     'Good with children',     'Needs a house or yard', '2026-11-08'),
  ('00000000-0000-0000-0000-000000000307', '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000203',
   'Pepper',  'Pit bull mix',      2, 'Female', 'High',   'Not good with cats', 'Unknown',                'Needs a house or yard', '2026-11-06'),
  ('00000000-0000-0000-0000-000000000308', '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000203',
   'Rocket',  'Husky',             4, 'Male',   'High',   'Not good with cats', 'Good with children',     'Needs a house or yard', '2026-11-04');

-- ---------------------------------------------------------------------------
-- 5. Home answers, one per foster. A mix of answers, including skipped ones.
-- Foster 1 matches the mockup's example home (cats, apartment, Medium exercise).
-- ---------------------------------------------------------------------------
insert into public.home_answers
  (user_id, has_cats, has_children, lives_in_apartment, max_exercise)
values
  ('00000000-0000-0000-0000-000000000111', 'Yes',     'No',      'Yes',     'Medium'),
  ('00000000-0000-0000-0000-000000000112', 'No',      'Yes',     'No',      'High'),
  ('00000000-0000-0000-0000-000000000113', 'Yes',     'Yes',     'Yes',     'Low'),
  ('00000000-0000-0000-0000-000000000114', 'No',      'No',      'Skipped', 'Skipped'),
  ('00000000-0000-0000-0000-000000000115', 'Skipped', 'Skipped', 'Skipped', 'Skipped');

commit;
