# Usability test 1: Foster Match v1

**App tested:** v1 at [aforsmann-systems-d11d.vercel.app](https://aforsmann-systems-d11d.vercel.app/)
**Stories covered:** S3 (core), S2, and optionally S1. See [specs/user-stories.md](../specs/user-stories.md).
**Date:** _
**Participant:** P1 (no real names here). Role: _ (for example, "has fostered before" or "considering fostering for the first time")

## What this test is for

These questions are still open in [v1-spec.md](../specs/v1-spec.md#open-questions) and
[flow.md](flow.md#open-items), and only real users can answer them:

1. Can a first-time foster tell whether a dog fits their home without contacting anyone? (NFR-2)
2. Do the questions' "why we ask" lines make sense, and does anyone hesitate to answer them? (AC9, decision.md)
3. After seeing "Why N dogs are hidden", do fosters trust the filter? (AC11, I1-cost)
4. Do people find how to change one answer (tap a chip) and how to Clear and Undo? (Nielsen #3 fixes, AC14)
5. Is the wording clear for the error, "no matches", and "no dogs at all" messages? (flow.md open item)
6. What do people expect if they skip all three questions? (flow.md open item)

## Setup

- A phone, or a laptop browser narrowed to phone width, opened to the live URL in a **private
  window**, so the participant gets a first visit.
- Before each session, clear saved data: close the private window and open a new one.
- Ask the participant to **think aloud**: say what they're looking at, expecting, and deciding.
- Don't help or explain the screen during the tasks. If they're stuck for about 2 minutes, note
  it and move on.

**Opening script (read aloud):** "I'm testing an app I built, not testing you. There are no wrong
answers, and anything confusing is the app's fault. Please say what you're thinking as you go.
I won't record your name. Is it OK if I take notes?"

## Tasks

Give each task as a scenario, not as instructions. Don't use words from the screen like "Clear",
"chip", or "Edit", because that tells the participant where to look.

| # | Scenario to read aloud | Success looks like | Covers |
|---|---|---|---|
| 1 | "You live in a small apartment with a cat, and you could give a dog about an hour of exercise a day. Use this app to find dogs you could foster." | Answers all three questions and reaches a list of 4 dogs | S3-AC1–4, AC7, AC9 |
| 2 | "Pick one dog you'd consider. Is there anything about it you'd still want to ask the shelter?" | Opens a profile and notices "Unknown, ask the shelter" (for example, Daisy or Toby) | S2-AC1–3, NFR-2 |
| 3 | "A friend told you about a husky called Rocket. Is Rocket a good fit for you? Why or why not?" | Finds Rocket in "Why 4 dogs are hidden" and explains the reasons | S3-AC11 |
| 4 | "You've just moved into a house with a yard. Update the app so it knows." | Changes only the apartment answer (by tapping its chip, or Edit) and sees the list change | Nielsen #3 fix |
| 5 | "A friend wants to borrow your phone to look for their own dog. Start fresh for them." Then: "Actually, they changed their mind. Get your own answers back." | Taps Clear, then Undo within 5 seconds | S3-AC6, AC14 |
| 6 | Open the URL with `?fail=1` at the end. "Imagine this is what you see. What would you do?" | Taps Try again | S3-AC12 wording |
| 7 *(optional, staff role)* | "Now imagine you work at the shelter. Add a new dog: Waffles, a 4-year-old female poodle mix. You don't know if she's OK with cats." | Turns on Staff mode, adds Waffles with cats set to Unknown | S1-AC1, AC2, AC4 |

## Observations (write these yourself, during or right after the session)

For each task, note what the participant **did** and **said**. Quote their exact words where
you can, and mark any guesses about why as **guesses**.

| Task | Completed? (yes / with help / no) | Time (about) | What they did and said |
|---|---|---|---|
| 1 | completed | | They could give the pets a medium amount of time |
| 2 | completed | | They could give dogs walks |
| 3 | completed | | They said 5 out of 8 dogs were a good fit for them |
| 4 | Not recorded | | I don't remember this task and didn't take notes. |
| 5 | Not recorded | | I don't remember this task and didn't take notes. |
| 6 | Not recorded | | I don't remember this task and didn't take notes. |
| 7 | Not recorded | | I don't remember this task and didn't take notes. |

## After-test questions

Ask these after all the tasks, and write down their answers in their words.

1. "If you were deciding whether to foster one of these dogs, how sure would you feel from what the app showed you?"
   - Pretty good, felt that it asked important questions.
2. "Was there a question you didn't want to answer, or didn't understand why it was asked?"
   - No, it was understandable.
3. "When some dogs were hidden, did you believe the app was right to hide them?"
   - Yes because it made it easier to see which ones were a good match and which ones weren't, and provided descriptions (liked the collapsed list)
4. "What would you expect to happen if you skipped all three questions?"
   - They said that they believe the app would tell them they would have to at least answer one of the questions to match with a dog.
5. "What's one thing you'd change?"
   - Could add more specific questions for a better match.

## Findings (fill in after the session)

Rate each problem on Nielsen's severity scale: 0 = not a problem, 1 = cosmetic, 2 = minor,
3 = major, 4 = catastrophic. Name the heuristic it breaks if one fits.

| # | Problem seen | Task | Severity (0–4) | Heuristic | Evidence (quote or action) | Proposed change |
|---|---|---|---|---|---|---|
| 1 | | | | | | |

## What changes because of this test

*Fill in once you've decided which findings to act on, and link any changes to `user-stories.md`
or `v1-tasks.md`.*
