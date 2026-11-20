# Flow: S3, show only dogs that fit my home

From [S3 in user-stories.md](../specs/user-stories.md), which comes from FR-4 in
[requirements.md](../discovery/requirements.md). S3 is the most important story because it is the
job to be done: a foster describes their home once and sees only dogs whose needs they can meet.

The flow follows the combined design in [decision.md](decision.md): a first-time foster answers
three questions, one per screen, before seeing any dogs. Their answers are saved in the browser
(see [v1-spec.md](../specs/v1-spec.md)) and become the "My home" bar on later visits.

Each step is labeled with the acceptance criterion (AC) it covers, numbered in the order they
appear under S3 (AC1 to AC14). Steps marked **Decision** come from
[decision.md](decision.md) or [v1-spec.md](../specs/v1-spec.md) rather than from an S3 criterion.

```mermaid
flowchart TD
    A(["Foster opens Foster Match"]) --> L["System loads the shelter's dogs"]

    L --> L1{"Did the dogs load?"}
    L1 -- "No, error" --> ERR(["Error state: We couldn't load the dogs. Check your connection and try again. With a Try again button. AC12"])
    ERR -- "Foster taps Try again" --> L
    L1 -- Yes --> L2{"Does the shelter have any dogs?"}
    L2 -- No --> NONE(["Empty state: No dogs need a foster right now. Check back soon. AC13"])
    L2 -- Yes --> S{"Does this browser have saved answers?"}

    S -- "No, first visit" --> Q1[/"Question 1 of 3: Do you have cats? With a short reason for asking. Answer or skip. AC9"/]
    Q1 --> Q2[/"Question 2 of 3: Do you live in an apartment? Answer, skip, or go Back. AC9"/]
    Q2 -- Back --> Q1
    Q2 --> Q3[/"Question 3 of 3: Most exercise you can give? Low, Medium, or High. Answer, skip, or go Back. AC9"/]
    Q3 -- Back --> Q2
    Q3 --> SAVE["Save the answers in this browser. AC10"]
    S -- Yes --> SAVED["Use the saved answers"]

    SAVE --> D
    SAVED --> D

    D{"Has cats?"}
    D -- Yes --> D1["Hide dogs marked Not good with cats. AC1"]
    D1 --> D2["Label dogs with Unknown cat compatibility: Cat compatibility unknown. AC2"]
    D -- "No or skipped. AC8" --> E
    D2 --> E{"Lives in an apartment?"}

    E -- Yes --> E1["Hide dogs marked Needs a house or yard. AC3"]
    E1 --> E2["Label dogs with Unknown space needs: Space needs unknown. AC7"]
    E -- "No or skipped. AC8" --> F
    E2 --> F{"Picked an exercise level?"}

    F -- "Yes: Low, Medium, or High" --> F1["Hide dogs with a higher energy level. AC4"]
    F -- "Skipped. AC8" --> G
    F1 --> G{"Any dogs left?"}

    G -- Yes --> H(["List screen: My home bar, X of Y dogs fit, the matching dogs with any labels. AC10"])
    G -- No --> I(["Empty state: No dogs match your home right now. Try changing your answers. No empty list. AC5"])
    H --> WHY(["Why N dogs are hidden: each hidden dog and the answer that hid it. AC11"])
    I --> WHY

    WHY --> J{"What does the foster do next?"}
    J -- "Taps one My home chip" --> ONE[/"Just that question, with the saved answer selected. Decision"/]
    ONE --> SAVE
    J -- "Taps Clear" --> K["Clear the saved answers and show every dog again. AC6"]
    K --> U(["Toast: Answers cleared. Undo. Shown for a few seconds. AC14"])
    U --> U1{"Foster taps Undo?"}
    U1 -- Yes --> R["Restore the saved answers. AC14"]
    R --> D
    U1 -- "No, toast disappears" --> ALL(["List screen with every dog and an empty My home bar"])
    ALL -- "Taps the empty My home bar" --> Q1
    J -- "Opens a dog" --> P(["Dog profile, see S2"])
```

## Key

| Shape | Meaning |
|---|---|
| Rounded box | Something the foster sees: a start point, a screen, a message, an error, or an empty state |
| Slanted box | The foster gives input |
| Diamond | A decision point |
| Rectangle | The system does something |

## Every state the foster can end up in

| State | When it happens | What the foster sees | Source |
|---|---|---|---|
| Error | The dog list fails to load (network or storage problem) | "We couldn't load the dogs. Check your connection and try again." and a Try again button | AC12 |
| Empty: shelter has no dogs | The load works but there are zero dogs | "No dogs need a foster right now. Check back soon." | AC13 |
| First-visit questions | No answers saved in this browser | Three questions, one per screen, each with a reason, Skip, and (on 2 and 3) Back | AC9 |
| Matching dogs | At least one dog fits the answers | My home bar, "X of Y dogs fit", the matching dogs (some labeled "Cat compatibility unknown" or "Space needs unknown"), and the hidden-dogs section | AC1–AC4, AC7, AC10, AC11 |
| Empty: no matches | Answers filter out every dog | "No dogs match your home right now. Try changing your answers." plus the hidden-dogs section | AC5, AC11 |
| Answers cleared | Foster taps Clear | Every dog, and "Answers cleared. Undo" for a few seconds | AC6, AC14 |

The two empty states use different messages on purpose. "No matches" tells the foster to change
their answers. "No dogs at all" tells them changing answers won't help.

The system loads the dogs before asking the questions, so a foster is never asked about their home
when the list failed to load or the shelter has no dogs.

## Open items

- **Error and no-dogs wording:** the exact messages above are a proposal. Check them in the
  usability test.
- **Skipping every question:** a foster who skips all three gets saved "skipped" answers and sees
  every dog, with no questions on the next visit. Confirm this is what you want.
