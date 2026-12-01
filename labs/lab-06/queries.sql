-- Foster Match example queries (Lab 6).
-- Run AFTER architecture/schema.sql and architecture/seed.sql, in the Supabase SQL editor.
-- Every query is read-only (SELECT), so they're safe to run in any order, any number of times.
-- Each one says which question from the spec it answers and what it should return with the
-- seed data, so you can check the result.

-- ---------------------------------------------------------------------------
-- 1. All dogs, newest "Last updated" first, with their shelter's name.
--    Same order as the app's dog list (newestFirst in app/src/lib/match.ts).
--    Expected: 8 rows, Daisy first (2026-11-17), Rocket last (2026-11-04).
-- ---------------------------------------------------------------------------
select d.name, d.breed, d.age_years, d.energy_level, s.name as shelter, d.last_updated
from public.dogs d
join public.shelters s on s.id = d.shelter_id
order by d.last_updated desc, d.name;

-- ---------------------------------------------------------------------------
-- 2. How many dogs each shelter has.
--    LEFT JOIN keeps a shelter with zero dogs in the list (it would show 0).
--    Expected: Pine Hollow 3, Riverbend 3, Cedar Creek 2.
-- ---------------------------------------------------------------------------
select s.name as shelter, count(d.id) as dog_count
from public.shelters s
left join public.dogs d on d.shelter_id = s.id
group by s.id, s.name
order by dog_count desc, s.name;

-- ---------------------------------------------------------------------------
-- 3. The dogs one staff member manages: dogs at THEIR shelter (from profiles).
--    Uses the Riverbend staff member (…0101).
--    Expected: Daisy, Moose, Toby.
-- ---------------------------------------------------------------------------
select d.name, d.last_updated
from public.profiles p
join public.dogs d on d.shelter_id = p.shelter_id
where p.user_id = '00000000-0000-0000-0000-000000000101'
  and p.role = 'staff'
order by d.last_updated desc, d.name;

-- ---------------------------------------------------------------------------
-- 4. Dogs that FIT one foster's home, with "unknown" labels (S3, same rules as match.ts).
--    Uses foster 1 (…0111): has cats, no children, apartment, Medium exercise.
--    A 'No' or 'Skipped' answer never hides or labels a dog.
--    Expected: 4 rows, newest first:
--      Daisy   {Cat compatibility unknown}
--      Moose   {}
--      Toby    {Space needs unknown}
--      Biscuit {}
-- ---------------------------------------------------------------------------
select
  d.name,
  d.last_updated,
  array_remove(array[
    case when h.has_cats = 'Yes'           and d.cat_compatibility   = 'Unknown' then 'Cat compatibility unknown' end,
    case when h.has_children = 'Yes'       and d.child_compatibility = 'Unknown' then 'Child compatibility unknown' end,
    case when h.lives_in_apartment = 'Yes' and d.space_needs         = 'Unknown' then 'Space needs unknown' end
  ], null) as labels
from public.dogs d
cross join public.home_answers h
where h.user_id = '00000000-0000-0000-0000-000000000111'
  and not (h.has_cats = 'Yes'           and d.cat_compatibility   = 'Not good with cats')
  and not (h.has_children = 'Yes'       and d.child_compatibility = 'Not good with children')
  and not (h.lives_in_apartment = 'Yes' and d.space_needs         = 'Needs a house or yard')
  and not (h.max_exercise <> 'Skipped'
           and array_position(array['Low','Medium','High'], d.energy_level)
             > array_position(array['Low','Medium','High'], h.max_exercise))
order by d.last_updated desc, d.name;

-- ---------------------------------------------------------------------------
-- 5. Dogs HIDDEN from that same foster, and why (the "hidden dogs" list in S3).
--    Expected: 4 rows:
--      Olive   {Not good with cats}
--      Juniper {Needs a house or yard, High energy}
--      Pepper  {Not good with cats, Needs a house or yard, High energy}
--      Rocket  {Not good with cats, Needs a house or yard, High energy}
-- ---------------------------------------------------------------------------
select name, last_updated, reasons
from (
  select
    d.name,
    d.last_updated,
    array_remove(array[
      case when h.has_cats = 'Yes'           and d.cat_compatibility   = 'Not good with cats'     then 'Not good with cats' end,
      case when h.has_children = 'Yes'       and d.child_compatibility = 'Not good with children' then 'Not good with children' end,
      case when h.lives_in_apartment = 'Yes' and d.space_needs         = 'Needs a house or yard'  then 'Needs a house or yard' end,
      case when h.max_exercise <> 'Skipped'
            and array_position(array['Low','Medium','High'], d.energy_level)
              > array_position(array['Low','Medium','High'], h.max_exercise)
           then d.energy_level || ' energy' end
    ], null) as reasons
  from public.dogs d
  cross join public.home_answers h
  where h.user_id = '00000000-0000-0000-0000-000000000111'
) checked
where cardinality(reasons) > 0
order by last_updated desc, name;

-- ---------------------------------------------------------------------------
-- 6. Fosters who skipped every home question (they see every dog, unfiltered).
--    Useful for follow-up: these fosters get no matching help yet.
--    Expected: 1 row, foster …0115.
-- ---------------------------------------------------------------------------
select p.user_id, h.updated_at
from public.profiles p
join public.home_answers h on h.user_id = p.user_id
where p.role = 'foster'
  and h.has_cats = 'Skipped'
  and h.has_children = 'Skipped'
  and h.lives_in_apartment = 'Skipped'
  and h.max_exercise = 'Skipped';
