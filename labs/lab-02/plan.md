# Plan: Status field + status filter

## Context
Problems currently have title, description, frequency, createdAt. We want each problem to carry a status (open / in progress / solved), let the user change it, and filter the list by status alongside the existing title search. Constraints from CLAUDE.md: everything in `index.html`, no libraries, localStorage only, existing saved problems must stay readable, and never overwrite data that failed to load.

## Data format
- New field `status` with values `"open"`, `"in-progress"`, `"solved"`. New problems default to `"open"`.
- **Backward compatibility:** old saved problems have no `status`. Normalize at read time in `loadProblems()` (index.html): map each item to `{ ...problem, status: VALID.includes(problem.status) ? problem.status : "open" }`. Nothing is written back on load — storage only changes when the user adds a problem or changes a status, at which point the full array (now with status) is saved. Old items stay usable either way.
- Keep the existing `Array.isArray` check and throw path untouched, so the "blocked saves on bad data" behavior is unchanged.
- Add a stable `id` for new problems (`crypto.randomUUID()`), and assign one in memory to old items lacking it (fallback to `createdAt` + index). Needed so a status change on a filtered card updates the right item.

## UI
1. **Form:** add a Status `<select>` (Open / In progress / Solved, default Open) next to Frequency; include `status` in the object built in the submit handler.
2. **Each card:** show status as a small `<select>` in `.problem-meta` (labelled "Status" for screen readers). On `change`: build an updated array, `localStorage.setItem` in try/catch (same pattern as the submit handler); on failure show the error in `#message` and revert the select; on success update `problems` and re-render.
3. **Filter:** next to the search input, add a `<select id="status-filter">` with All / Open / In progress / Solved. Wrap search + filter in a small flex row (stacks on narrow screens).
4. Add a status pill style per value (e.g., blue open, amber in progress, green solved) using the existing color palette.

## Filtering logic (in `renderProblems`)
- Extend the current filter: match title query AND (`filter === "all"` OR `problem.status === filter`).
- Count text: show "N of M problems" whenever either filter is active (existing logic, condition broadened).
- Empty-state text: keep "No problems yet…" when there are none; otherwise "No problems match your filters."
- Add an `input`/`change` listener on the status filter that re-renders (same guard `problems !== null` as search).
- When load fails, disable the status filter too (same place `searchInput.disabled = true` is set).

## Recovery when saved data can't be loaded (added)
Saving stays blocked while saved data is unreadable (CLAUDE.md). To unblock without losing anything, show a "Back up and start fresh" panel only in that state. On click:
1. Confirm with the user.
2. Copy the raw stored string to `problem-tracker.problems.backup-<ISO timestamp>` and verify the copy reads back identical. If this fails, stop and change nothing.
3. Download the raw string as `problem-tracker-backup-<timestamp>.json`.
4. Only then remove the main key, set `problems = []`, re-enable search/filter, hide the panel, and show a success message naming the backup key.

## Files
- `index.html` only (CSS, form markup, list-section markup, `loadProblems`, `renderProblems`, submit handler, new listeners).

## Verification
Open `index.html` in a browser:
1. With pre-existing problems saved (no status), page loads; all show "Open"; localStorage unchanged until an edit.
2. Add a problem with status "In progress" → appears with correct status; reload persists it.
3. Change a card's status → persists after reload; works while search/filter are active.
4. Status filter × title search combine correctly; counter and empty-state text update.
5. Set `localStorage["problem-tracker.problems"] = "{}"` → error shown, adds and status changes are blocked, search/filter disabled, stored value untouched.
5b. In that state, click "Back up and start fresh" → confirm → backup key exists in localStorage with the exact old value, a file downloads, adding problems works again. Cancelling the confirm changes nothing.
6. Phone width: controls wrap with no horizontal scroll.
