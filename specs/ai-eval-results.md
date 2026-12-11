# AI eval results

Each run of `npm run eval` (from `app/`) adds a section below. Cases: [ai-eval.csv](ai-eval.csv).
Spec: [ai-feature.md](ai-feature.md). Prompt: `app/prompts/cat-compatibility.ts`.

## Run: 2026-12-10 6:53 PM

- **Score:** 12/12 (100%)
- **Risky misses** (said "Good with cats" when it wasn't): 0
- **Model:** `openai/gpt-oss-20b`
- **Prompt:** v1, commit `ed435e6`
- **Tokens:** 5465 total (4832 in, 633 out)

All rows passed.

**What I changed before this run, and what I noticed:** _(write this yourself)_

## Run: 2026-12-10 6:56 PM

- **Score:** 11/12 (92%)
- **Risky misses** (said "Good with cats" when it wasn't): 0
- **Model:** `openai/gpt-oss-20b`
- **Prompt:** v2, commit `112f825`
- **Tokens:** 5200 total (4556 in, 644 out)

| id | expected | got | based on |
|---|---|---|---|
| 2 | Not good with cats | Unknown |  |

**What I changed before this run, and what I noticed:** _(write this yourself)_

## Run: 2026-12-10 6:57 PM

- **Score:** 12/12 (100%)
- **Risky misses** (said "Good with cats" when it wasn't): 0
- **Model:** `openai/gpt-oss-20b`
- **Prompt:** v2, commit `112f825`
- **Tokens:** 5209 total (4556 in, 653 out)

All rows passed.

**What I changed before this run, and what I noticed:** _(write this yourself)_

## Run: 2026-12-10 7:03 PM

- **Score:** 12/14 (86%)
- **Risky misses** (said "Good with cats" when it wasn't): 0
- **Model:** `openai/gpt-oss-20b`
- **Prompt:** v3, commit `90c5c5f`
- **Tokens:** 6272 total (5624 in, 648 out)

| id | expected | got | based on |
|---|---|---|---|
| 2 | Not good with cats | Unknown |  |
| 13 | Unknown | Not good with cats | "not good with cats" |

**What I changed before this run, and what I noticed:** _(write this yourself)_

## Run: 2026-12-10 7:13 PM

- **Score:** 14/14 (100%)
- **Risky misses** (said "Good with cats" when it wasn't): 0
- **Model:** `openai/gpt-oss-20b`
- **Prompt:** v4, commit `fc7c906`
- **Tokens:** 7207 total (6506 in, 701 out)

All rows passed.

**What I changed before this run, and what I noticed:** _(write this yourself)_
