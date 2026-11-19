# Requirements: Foster Match (working name)

**Sources:** [Interview 1](interview-1.md) (RD, experienced foster parent, 11/18/26) and
[Interview 2](interview-2.md) (CD, potential first-time foster, 11/18/26).

**Citation key:** `I1-Q2` means Interview 1, note 2. `I1-today` / `I1-cost` / `I1-tried` mean
Interview 1's "What they do today", "What it costs them", and "What they've tried" sections.
The rung after each citation is from the evidence ladder: `[said]` opinion, `[did]` action,
`[paid]` spent time, money, or reputation.

Anything not backed by an interview is labelled **Assumption** or **Gap**.

## Problem statement

People who foster shelter dogs cannot tell whether a dog's needs will fit their home before they
take the dog. Both interviewees named this as the hardest part (I1-Q2 [said], I2-Q2 [said]).
Shelter profiles leave out the details that matter most, such as energy level and whether the dog
gets along with cats (I1-Q2 [said], I2-Q4 [did]). An experienced foster who accepted dogs from the
online description alone had their "most difficult foster placements" (I1-Q4 [did]). A mismatch
costs "several extra hours every week" managing behavior and changing their schedule (I1-Q5
[paid]). A first-time foster spent "five or six hours" researching and then gave up without
applying (I2-Q1 [did], I2-Q5 [paid]). That means the shelter lost a foster home. **Gap:** neither
interview tells us how often this happens across all fosters. Interview 1 says "a couple of times"
(I1-Q4).

## Job to be done

When I'm **deciding whether to foster a particular dog**, I want to **know its energy level, space
needs, and whether it gets along with other pets before I commit**, so I can **take a dog whose
needs I can actually meet, and not lose hours each week to a bad match or give up on fostering**.
(I1-Q2, I1-Q5, I2-Q1, I2-Q2, I2-Q5)

## Users and stakeholders

| Role | Who (initials or title) | What they need from the system |
|---|---|---|
| Primary user | Foster parents, new (CD) and experienced (RD) | Enough reliable detail about a dog to judge whether it fits their home (I1-Q2, I2-Q2) |
| Stakeholder (affected; supplies the information) | Shelter staff | Fosters already rely on staff for information the profiles leave out (I1-Q3 [did], I1-today). **Gap:** no shelter staff were interviewed |
| Stakeholder (supplies information) | Previous foster families | RD asks them how a dog behaved when it's possible (I1-Q3 [did]) |
| Stakeholder (affected) | Shelters / rescues | Lose foster homes when people give up (I2-Q1 [did]). **Assumption:** they want more successful placements |

**Not for (proposal for you to decide):** people adopting permanently, and the shelter's internal
intake or medical records. Both interviews were only about fostering.

## Persona

*Jordan (fictional, a composite of RD and CD)* lives in a small apartment with a cat and wants to
foster a shelter dog. Jordan's goal is to take a dog whose energy and temperament fit that home
(I2-Q1). Jordan's biggest frustration is that shelter profiles rarely say whether a dog is
cat-friendly or how much exercise it needs (I2-Q4). Jordan has heard that dogs accepted from a
profile alone can turn out to need far more time than expected (I1-Q1, I1-Q4). Today Jordan uses
shelter websites, local rescues' social media, and advice from friends who have fostered (I2-Q3,
I1-Q3).

## Current process (as-is)

1. Sees a shelter post or browses shelter websites for dogs needing a foster (I1-Q1, I2-Q1 [did]).
2. Reads the dog's online profile (I1-Q1, I2-Q1 [did]).
3. Compares dogs across several shelter websites (I2-Q1, I2-today [did]).
4. Looks for details like cat compatibility and energy level, and often can't find them (I2-Q4 [did]).
5. Calls or emails shelter staff for more information (I1-Q1, I1-today [did]).
6. Asks previous foster families, when possible, how the dog behaved (I1-Q3 [did]).
7. Asks friends who have owned or fostered dogs (I2-Q3 [did]).
8. Checks personal notes on past foster dogs and what worked (I1-Q3 [did]).
9. Decides: takes the dog home (I1-Q1) or gives up without applying (I2-Q1 [did]).
10. If the dog's needs differ from what was expected, spends extra hours each week adjusting
    (I1-Q1, I1-Q5 [paid]).

## Journey map

Scores (1 = painful, 5 = easy) are my reading of the interview notes, not ratings the
interviewees gave.

```mermaid
journey
  title As-is: finding a foster dog that fits my home
  section Search
    Browse shelter websites: 3: Foster
    Read dog profiles: 2: Foster
    Look for cat and energy details: 1: Foster
  section Check fit
    Contact shelter staff: 3: Foster, Shelter staff
    Ask previous foster families: 4: Foster, Previous foster
    Ask friends: 3: Foster
  section Decide
    Commit or give up: 2: Foster
  section Live with the dog
    Discover needs differ from profile: 1: Foster
    Spend extra hours adjusting: 1: Foster
```

Sources: search (I2-Q1, I2-Q4); check fit (I1-Q3, I2-Q3); decide (I2-Q1); live with the dog
(I1-Q1, I1-Q5).

## Functional requirements

| ID | The system shall... | Priority (Must / Should / Could / Won't) | Source |
|---|---|---|---|
| FR-1 | Show each dog's energy and exercise level on its profile | Must | I1-Q1 [did], I2-Q1 [did], I2-Q4 [did] |
| FR-2 | Show whether each dog is known to get along with cats (and other pets), or say "unknown" | Must | I2-Q1 [did], I2-Q4 [did] |
| FR-3 | Show each dog's space needs (for example, OK for an apartment or needs a yard) | Must | I2-Q1 [did] |
| FR-4 | Let a foster describe their home (has cats, apartment or house, time for exercise) and list only dogs that fit it | Must | I1-Q2 [said], I2-Q2 [said] |
| FR-5 | Let shelter staff add and update a dog's profile with the fields above | Must | **Inferred:** fosters get this information from staff today (I1-Q3, I1-today) |
| FR-6 | Let previous foster families add notes on how a dog behaved in their home | Should | I1-Q3 [did] |
| FR-7 | Show dogs from more than one shelter in one list | Could | I2-Q1 [did], I2-today |
| FR-8 | Let a foster keep private notes on past foster dogs and what worked | Could | I1-Q3 [did] |
| FR-9 | Process foster applications | Won't | Neither interviewee named the application itself as a problem. CD gave up before applying, from lack of confidence (I2-Q1) |

## Non-functional requirements

| ID | Category (usability, security, performance, privacy, cost) | Requirement | Source |
|---|---|---|---|
| NFR-1 | Privacy | A foster's home details are used only for matching and are not shown publicly | **Assumption:** not raised in interviews. Ask in your next interview |
| NFR-2 | Usability | A first-time foster can tell whether a dog fits their home from its profile alone, without contacting anyone | I2-Q5 [paid] (5–6 hours spent), I1-Q2 [said] |
| NFR-3 | Usability (trust) | Each profile shows who supplied each detail (staff or previous foster) and when it was last updated | I1-cost ("whether a dog's energy level or behavior is accurately represented"), I1-Q4 [did] |
| NFR-4 | Cost | Free for fosters to use | **Gap:** cost was not discussed |

## Riskiest assumption

**Shelters actually know each dog's energy level and cat compatibility, and will keep it up to date
in the system.** If they don't, the profiles will be just as thin as today's and the system adds
nothing. The interviews hint that this information exists: RD gets it by talking to staff and
previous fosters (I1-Q3 [did]). But no one who would enter the data was interviewed.

**How to test it:** interview one or two shelter staff members. Ask how they learn a dog's energy
level and cat compatibility today, and how long updating a profile takes them. Also check ten
current profiles on a local shelter's website and count how many state cat compatibility and
energy level.

## MVP scope

**In:** FR-1 to FR-5. These are the dog-fit details plus filtering, and the staff entry that
supplies them.

**Out:**
- FR-6 previous-foster notes: useful (I1-Q3), but it adds a third type of user.
- FR-7 multiple shelters: start with one shelter to keep the data manageable.
- FR-8 personal notes: only one interviewee does this (I1-Q3).
- FR-9 applications: not a pain point in either interview.

## Evidence gaps to close

- How often fosters run into a mismatch, across all fosters (only "a couple of times", I1-Q4).
- What shelter staff need (no staff interviewed yet).
- Whether privacy or cost matters to fosters (not asked).
- Your own follow-up questions: which details matter most, and has anyone returned a foster dog
  because of a mismatch (interview files, "Follow-up questions for next time").
