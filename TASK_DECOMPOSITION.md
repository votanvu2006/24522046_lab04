# Task Decomposition — Lab04

## Homework 1 — Interactive Card-Swipe Deck

- [x] Configure React, Express, and MongoDB.
- [x] Load profiles through the backend API.
- [x] Support buttons, keyboard, and pointer gestures.
- [x] Process commands through a FIFO queue.
- [x] Implement LIFO Undo with database synchronization.
- [x] Derive scores from swipe history.
- [x] Add five automated hook tests.
- [x] Pass lint, build, and backend typecheck.

## Homework 2 — Fair-Play Appeal Tribunal

- [x] Add navigation between homework pages.
- [x] Implement `/dossier/:playerID`.
- [x] Isolate form state by player using Context.
- [x] Implement real-time field validation.
- [x] Persist appeals through the backend.
- [x] Store deadlines in MongoDB.
- [x] Implement useAppealSlaTimer with server synchronization.
- [x] Resynchronize when the page becomes visible.
- [x] Add six timer tests and four validation tests.
- [x] Pass all 15 tests, lint, build, and backend typecheck.
- [x] Draft AI_FAILURE_AUDIT.md.
- [ ] Clarify the dossier comparison matrix inputs and formula.
- [ ] Implement and test the comparison matrix.
- [ ] Complete the audit with observed AI mistakes and corrections.
- [ ] Open the Homework 2 pull request.

## Repository Submission

- [x] Add project-rules.md.
- [x] Add TASK_DECOMPOSITION.md.
- [x] Add AI_FAILURE_AUDIT.md.
- [ ] Add the root environment template.
- [ ] Update the final README after completing all homework.

## Demo Assumptions

- Appeal fields and their validation limits are implementation choices.
- The demo appeal window is 24 hours from initial dossier creation.
- The slides provided so far do not define the comparison matrix formula.

## Homework 3 — URL-Driven Photo Gallery

- [x] Add the /gallery page and navigation.
- [x] Display three local JPEG images in a responsive grid.
- [x] Derive the selected photo from the photoId URL parameter.
- [x] Open the selected photo using the native HTML dialog.
- [x] Support direct links and reloading with a selected photo.
- [x] Synchronize closing and Escape with the URL.
- [x] Preserve unrelated query parameters.
- [x] Implement focus restoration to the initiating thumbnail.
- [x] Handle invalid photo IDs.
- [x] Pass the 15 existing HW1–HW2 tests.
- [x] Pass frontend lint and production build.
- [ ] Confirm keyboard focus containment and restoration in the browser.

No automated gallery tests were added.
Full WCAG 2.2 AA conformance has not been assessed.

## Homework 4 — Fair-Play Comparison

- [x] Add the /fair-play page and navigation.
- [x] Reuse existing dossier routes and the SLA timer.
- [x] Display a pending-requirements table.
- [ ] Confirm dossier inputs and calculation rules with the lecturer.
- [ ] Implement computeMatrix(dossierData).
- [ ] Derive the comparison matrix during render using useMemo.
- [ ] Add tests for the confirmed calculation rules.

The current table is a placeholder, not the completed comparison matrix.