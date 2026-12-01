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
/* 
| name    | breed             | age_years | energy_level | shelter                    | last_updated           |
| ------- | ----------------- | --------- | ------------ | -------------------------- | ---------------------- |
| Daisy   | Chihuahua mix     | 9         | Low          | Riverbend Dog Rescue       | 2026-11-17 00:00:00+00 |
| Moose   | Labrador mix      | 6         | Low          | Riverbend Dog Rescue       | 2026-11-15 00:00:00+00 |
| Toby    | Corgi mix         | 2         | Medium       | Riverbend Dog Rescue       | 2026-11-14 00:00:00+00 |
| Biscuit | Beagle mix        | 3         | Medium       | Pine Hollow Animal Shelter | 2026-11-12 00:00:00+00 |
| Olive   | Greyhound         | 5         | Low          | Pine Hollow Animal Shelter | 2026-11-10 00:00:00+00 |
| Juniper | Border Collie mix | 1         | High         | Pine Hollow Animal Shelter | 2026-11-08 00:00:00+00 |
| Pepper  | Pit bull mix      | 2         | High         | Cedar Creek Pet Haven      | 2026-11-06 00:00:00+00 |
| Rocket  | Husky             | 4         | High         | Cedar Creek Pet Haven      | 2026-11-04 00:00:00+00 |
*/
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
/*| shelter                    | dog_count |
| -------------------------- | --------- |
| Pine Hollow Animal Shelter | 3         |
| Riverbend Dog Rescue       | 3         |
| Cedar Creek Pet Haven      | 2         |
*/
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
/*| name  | last_updated           |
| ----- | ---------------------- |
| Daisy | 2026-11-17 00:00:00+00 |
| Moose | 2026-11-15 00:00:00+00 |
| Toby  | 2026-11-14 00:00:00+00 |
*/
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
/*| name    | last_updated           | labels                        |
| ------- | ---------------------- | ----------------------------- |
| Daisy   | 2026-11-17 00:00:00+00 | ["Cat compatibility unknown"] |
| Moose   | 2026-11-15 00:00:00+00 | []                            |
| Toby    | 2026-11-14 00:00:00+00 | ["Space needs unknown"]       |
| Biscuit | 2026-11-12 00:00:00+00 | []                            |
*/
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
/*| name    | last_updated           | reasons                                                      |
| ------- | ---------------------- | ------------------------------------------------------------ |
| Olive   | 2026-11-10 00:00:00+00 | ["Not good with cats"]                                       |
| Juniper | 2026-11-08 00:00:00+00 | ["Needs a house or yard","High energy"]                      |
| Pepper  | 2026-11-06 00:00:00+00 | ["Not good with cats","Needs a house or yard","High energy"] |
| Rocket  | 2026-11-04 00:00:00+00 | ["Not good with cats","Needs a house or yard","High energy"] |
*/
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
/*| user_id                              | updated_at                    |
| ------------------------------------ | ----------------------------- |
| 00000000-0000-0000-0000-000000000115 | 2026-12-01 21:50:20.112765+00 |
*/

-- ---------------------------------------------------------------------------
-- 7. Interview question: "Do you have any other pets?"
--    How many fosters have other pets. The database only records cats
--    (home_answers.has_cats), so this counts fosters by their cat answer.
--    Expected: No 2, Skipped 1, Yes 2.
-- ---------------------------------------------------------------------------
select h.has_cats, count(*) as fosters
from public.home_answers h
join public.profiles p on p.user_id = h.user_id
where p.role = 'foster'
group by h.has_cats
order by h.has_cats;
/* Result:
| has_cats | fosters |
| -------- | ------- |
| No       | 2       |
| Skipped  | 1       |
| Yes      | 2       |
*/