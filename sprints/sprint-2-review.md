# Sprint 2 Review

## Report

**Plan goal:** There is no `sprints/sprint-2-plan.md` in the repo. The Sprint 2 goal from the
course page is: "turn the first version into a real system: data that persists with access rules,
a safe way to change it, and an AI feature that you have tested."

**What was produced:**

- **Architecture diagram** of the built system: [architecture/diagram.md](../architecture/diagram.md).
  Diagram 2 shows Supabase, the Dog CEO photo route, and the Groq cat-suggestion route. The Lab 5
  version is kept in [labs/lab-05/architecture/](../labs/lab-05/architecture/).
- **Data model and database:** [architecture/erd.md](../architecture/erd.md),
  [schema.sql](../architecture/schema.sql), [policies.sql](../architecture/policies.sql),
  [seed.sql](../architecture/seed.sql). Four tables (`shelters`, `profiles`, `dogs`,
  `home_answers`), with row level security on all four.
- **Supabase in the app:** email and password sign-in, dogs and home answers stored in the
  database (commits `7a7ff64`, `4827bbe`). The RLS two-account drill is in
  [labs/lab-06/rls-test.md](../labs/lab-06/rls-test.md).
- **Breed photos** through a server route, `/api/dog-photo`, calling Dog CEO (`ec7f2dc`).
- **Team workflow:** 5 merged pull requests (#1 to #5), and a GitHub Actions workflow that runs
  the tests on every push and pull request ([.github/workflows/test.yml](../.github/workflows/test.yml)).
  The app has 16 test files. The deploy and rollback record is in
  [labs/lab-07/deploys.md](../labs/lab-07/deploys.md).
- **AI feature:** "Suggest from notes" for cat compatibility, through `/api/cat-suggestion`
  calling Groq. Spec: [specs/ai-feature.md](../specs/ai-feature.md). 14 eval cases in
  [specs/ai-eval.csv](../specs/ai-eval.csv), and 5 recorded runs in
  [specs/ai-eval-results.md](../specs/ai-eval-results.md) (prompt v1 to v4, last run 14/14).
- **Specs updated:** [specs/user-stories.md](../specs/user-stories.md) (S1 to S3 updated, new S4
  sign-in) and a note in [specs/v1-spec.md](../specs/v1-spec.md). Both committed on Dec 13.
- **Lab work:** Lab 5 (teardown, message wall, trace), Lab 6 (queries, API test, RLS test), Lab 7
  (problem tracker, team, deploys, screenshots), Lab 8, each with a reflection in `labs/`.
- **Deployed app:** [aforsmann-systems-d11d.vercel.app](https://aforsmann-systems-d11d.vercel.app/),
  linked in the README (still labelled "v1").

**When the work happened:** 49 commits from Nov 24 to Dec 11, on 6 days: Nov 30 (9), Dec 1 (8),
Dec 3 (15), Dec 7 (2), Dec 10 (12), Dec 11 (3). The busiest days were Dec 3 and Dec 10. There
were no commits Nov 24 to 29, Dec 4 to 6, or Dec 8 to 9. Two more commits (the spec updates)
came on Dec 13. The course page's due date was Dec 10, so the 5 commits on Dec 11 and Dec 13
came after it.

**Where it got stuck:**

- `b5edcdb` "Retry the test workflow" came right after the workflow was first added (`1c6d6e0`).
- `8b9dfeb` broke the blank-field check and `3882431` restored it. The commit message says this
  was on purpose for Lab 7 Part D.
- `112f825` removed the prompt's safety line and `90c5c5f` restored it. Both commits say this was
  an eval experiment.
- Eval row 2 ("barks when they see squirrels and cats") failed in runs 2 and 4, and passed in
  runs 3 and 5 with no prompt change between runs 2 and 3.
- The architecture docs were moved into `labs/lab-05` on Nov 30 (`6773626`). The README kept
  linking to `architecture/diagram.md`, which did not exist until Dec 11 (`f302917`).
- The ERD's four "Decisions for you" are still open. The `dogs` policies only return dogs the
  signed-in user added, so a foster account sees no dogs. This is recorded as a known gap in
  `erd.md`, `diagram.md`, and `user-stories.md`.

**SDLC phases covered:**

- **Analysis:** no changes to `discovery/` this sprint. Lab 6 added an interview question about
  the data (`b1b02ef`).
- **Design:** ERD with a normal form check, `schema.sql`, `policies.sql`, the architecture
  diagram, and the AI feature spec.
- **Implementation:** Supabase sign-in and storage, the Dog CEO route, and the Groq route with a
  staff check. 49 files under `app/` changed during the sprint.
- **Testing:** tests run in CI on every push, a deliberate red/green check (Lab 7 screenshots),
  the RLS two-account drill, and 5 AI eval runs.
- **Deployment:** the Vercel app, plus a deploy and rollback record in `labs/lab-07/deploys.md`.

**Against the plan:** with no plan file, this compares against the course page's six required
deliverables.

| Required | In the repo |
|---|---|
| Architecture diagram in `architecture/` | Yes, added Dec 11 |
| ERD and Supabase database with RLS on every table | Yes. RLS is on for all 4 tables, with the dog-visibility gap noted |
| 2+ merged PRs and 3+ tests on every push | 5 PRs, 16 test files, CI workflow |
| AI feature with an eval of 10+ cases | 14 cases, 5 runs |
| Updated spec for each feature added | Yes, committed Dec 13 |
| Deployed system at a public URL in the README | Yes, link still labelled "v1" |

The plan (discussion post), the final demo, and the Loom recording are not in the repo, so this
report can't show them.

## Retro

**1. Did you hit the goal? Yes, partly, or no, and why.**

Yes, I hit my goal because I was able to accomplish my main goal of the app. While there were some problems that I ran into along the way, they actually made me realize that I needed some more parts in my website so it ran more efficiently

**2. About how many hours did you spend on this sprint, all in?**

I spent around 2-3 hours on this sprint

**3. If the plan changed, why?**

My plan slightly changed in the way that my app operated. My original plan was just to have users come to the website and look at all the possible dog options that they could foster, and they could find a good match that way. Now, my app asks the users a series of questions, and especially focuses on specific details like how the dogs act with other animals, particularly cats. I believe this makes the app more useful for the users, and could provide animals with a family that meets their needs

**4. Actual difficulty, 1 to 5, and why it differed from what you predicted.**

I would say it was about a 3. There were times where I didn't understand why certain prompts or buttons weren't showing up in my app. I also struggled using DevTools at first, but once I understood how it operated, it helped me build my app

**5. What will you change next sprint (or on your next project)?**

What I would try in my next project is using an existing set of data to build a particular app. The app that I built uses data from what the user inputs, and in the future I'd want to use an existing data set to see how the app building process would differ

**6. If this system were going into production for your user, what would you do next, and why?**

I would get in contact with several dog shelters to see if they'd be interested in using such an app. I would also see if there are any other crucial questions that the app should ask, that people should consider when fostering a dog. I believe this app would make the process for animal shelters a lot easier in finding dogs a home, that they know is well suited for the dog. It also is valuable for foster families so they can feel comfortable when choosing a dog to foster, as they are more aware of the dog's behavior and needs
