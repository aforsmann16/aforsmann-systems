# Sprint 1 Review

## Report

**Plan goal:** "A person who is interested in fostering a dog will be able to look at different dogs available that they know they would be able to properly." (From [sprint-1-plan.md](sprint-1-plan.md), which was added to the repo on Nov 23, at review time.)

**What was produced:**

- Lab 1: Streamlit to-do app and 10-day forecast app, with screenshots, agent-loop notes, and a reflection ([labs/lab-01/](../labs/lab-01/))
- Lab 2: problem tracker, one-shot version, plan, and reflection with a live Vercel URL ([labs/lab-02/](../labs/lab-02/))
- Lab 3: worksheet, practice interview, synthesis, and reflection ([labs/lab-03/](../labs/lab-03/))
- Discovery: two interview write-ups and a requirements draft ([discovery/interview-1.md](../discovery/interview-1.md), [discovery/interview-2.md](../discovery/interview-2.md), [discovery/requirements.md](../discovery/requirements.md))
- Design: user flow, three HTML mockups (filter sidebar, guided questions, saved home list), and a design decision ([design/flow.md](../design/flow.md), [design/mockups/](../design/mockups/), [design/decision.md](../design/decision.md))
- Specs: user stories S1 to S3 with acceptance criteria, a v1 spec, and a v1 task list ([specs/user-stories.md](../specs/user-stories.md), [specs/v1-spec.md](../specs/v1-spec.md), [specs/v1-tasks.md](../specs/v1-tasks.md))
- App, "Foster Match" v1 ([app/](../app/)), live at [aforsmann-systems-d11d.vercel.app](https://aforsmann-systems-d11d.vercel.app/):
  - Home questions shown on first visit, with saved answers and a "My home" bar
  - Dog list filtered by cats, children, space, and exercise, with an explanation of why dogs are hidden
  - Dog profile page that shows "Unknown, ask the shelter" for missing details
  - Clear button with Undo, plus error, no-match, and no-dogs messages
  - Staff mode for adding and editing dogs, with validation
  - Data is kept in the browser's localStorage ([app/src/lib/storage.ts](../app/src/lib/storage.ts)), not in Supabase
  - 12 test files, 121 tests, all passing on Nov 23
- Usability test 1 with one participant (P1), plus a Lab 4 reflection ([design/usability-test-1.md](../design/usability-test-1.md), [labs/lab-04/reflection.md](../labs/lab-04/reflection.md))
- A children question and child compatibility, added after usability test 1 (commit `45e7fd6`)
- `architecture/` is empty. The README links to `architecture/diagram.md` and `architecture/erd.md`, which don't exist yet.

**When the work happened:** 39 commits on 6 days (Nov 11, 12, 13, 19, 20, 21). One of these is the course starter template commit on Nov 11. Busiest days were Nov 19 (23 commits) and Nov 11 (8 commits). Lab 3 work, the interviews, the requirements, all Lab 4 design and spec work, and v1 Tasks 0 to 17 were all committed on Nov 19. There were no commits from Nov 14 to Nov 18.

**Where it got stuck:**

- Nov 11: "Create Lab 1" (`9d45172`) was undone right away by "Delete Lab 1" (`a00fffc`).
- Nov 13: two small fixes to Lab 2 (adding the live URL to the reflection, and renaming a heading).
- Nov 19: the live URL was added to `specs/v1-tasks.md` (`33599a2`) and then to the README in a second commit (`63eab34`).
- Nov 20 and 21: the usability test notes were committed, then edited twice (`deb97b8` removed 7 lines and added 1, and `e3c0723` changed 1 line).
- In `design/usability-test-1.md`, the Date and Participant role are still blank, and the observations table covers tasks 1 to 3 of the 7 tasks.
- The children change (`45e7fd6`) edited 23 files, including tests across the app, to add one question.
- The longest gap was 5 days with no commits (Nov 14 to 18).

**SDLC phases covered:**

- **Analysis:** two interviews, a synthesis, and a requirements draft (`discovery/`, `labs/lab-03/`).
- **Design:** a user flow, three mockups, a design decision, and user stories with acceptance criteria (`design/`, `specs/user-stories.md`).
- **Implementation:** the Next.js app, v1 Tasks 0 to 18 (`app/src/`).
- **Testing:** 121 automated tests passing, an acceptance criteria checklist with every item ticked in `specs/v1-tasks.md`, and usability test 1 with one participant.
- **Deployment:** v1 is live on Vercel. Lab 2 was also deployed to Vercel.

**Against the plan:** "Done looks like" says users would give feedback surveys on how accurate their match to the animal was. No feedback survey or survey results are in the repo. Usability test 1 has one participant's answers to five after-test questions. Its first question asks how sure they would feel about fostering from what the app showed, and they answered "Pretty good, felt that it asked important questions." The goal of letting a person look at available dogs that fit their home is matched by the live app's filtered list. The app uses 8 sample dogs from [app/src/lib/sampleDogs.ts](../app/src/lib/sampleDogs.ts), not real shelter listings. The plan named the feedback system as the part needing help, and no feedback feature is in the app.

## Retro

**1. Did you hit the goal? Yes, partly, or no, and why.**

yes, i did reach my goal because when i had actual users run my app, it worked the way i wanted it to.

**2. About how many hours did you spend on this sprint, all in?**

i would say ive spend between 2 to 3 hours working on this sprint

**3. If the plan changed, why?**

I only added to my questions in the app, but for the most part my original idea for the program stayed the same.

**4. Actual difficulty, 1 to 5, and why it differed from what you predicted.**

I originally predicited a 3, which now I would say is pretty accurate. While some parts were difficult to troubleshoot when I wanted the app to do somehting that it was not doing, ClaudeCode was able to help me fix my app efficieltely and have it be successful.

**5. What will you change next sprint (or on your next project)?**

For my next sprint, I want to work on a more difficult problem. Maybe even a problem that occurs today that hasn't been fixed, but I could attempt a few ways to handle it by creating such a program.
