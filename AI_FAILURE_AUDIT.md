# AI Failure Audit — Fair-Play Appeal Tribunal

## 1. Scope

This audit examines architectural failure modes in the Homework 2
implementation. It does not claim that every failure was observed during
execution or that the application has completed a security assessment.

## 2. Routing and Form Isolation

### Failure mode

Hard-coded player pages can duplicate logic. Reusing form state across
different dossiers can attach one player's draft to another player.

### Implemented approach

- Use the dynamic route `/dossier/:playerID`.
- Reject unknown player IDs in both frontend and backend.
- Key the form provider by player ID so switching dossiers resets the form.
- Keep form fields in Context.
- Derive validation errors and validity from current field values.

### Remaining limitation

Drafts are not persisted. Leaving a dossier discards its current draft.

## 3. Countdown Drift and Clock Differences

### Failure mode

Decrementing a counter once per interval accumulates drift when callbacks
are delayed, particularly in background tabs. A client-only deadline can
also reset after a reload.

### Implemented approach

- Persist the deadline in MongoDB.
- Obtain the deadline and current server time from the backend.
- Estimate the client/server clock offset using the request midpoint.
- Recalculate remaining time from timestamps on each tick.
- Resynchronize periodically and when the tab becomes visible.
- Clamp the displayed countdown at zero.
- Clear timers and event listeners when the hook unmounts.

### Remaining limitations

The clock offset is an estimate affected by network latency.
Local clock changes can temporarily affect the display until synchronization.
The backend remains authoritative when checking submission eligibility.

The 24-hour window is a demo rule. It starts when a dossier is first
created through the API and is not a requirement established by the slides.

## 4. Validation and Persistence

### Failure mode

Client validation can be bypassed. Displaying success before receiving
server confirmation can mislead users about whether an appeal was saved.

### Implemented approach

- Validate fields on the frontend and independently on the backend.
- Check player identity and the stored deadline before creating an appeal.
- Allow only HTTP and HTTPS evidence URLs.
- Display success only after receiving a successful API response.
- Preserve entered fields after a failed request.
- Block repeated submissions while a request is in progress.

### Remaining limitations

There is no authentication or account ownership enforcement.
The client-side submission lock does not provide server-side idempotency.
If a response is lost after a successful database write, retrying can
create a duplicate appeal.

Evidence URLs are stored as text; evidence content is not verified.
Submission confirmation is not restored after reloading the page.

## 5. Derived Comparison Matrix

The slides reference a disproportionality matrix computed from dossier data.

This part is pending clarification of its input fields and calculation rules.
No factual sanctions, baseline penalties, or disproportionality scores have
been invented for the named players.

## 6. Verification

Completed checks:

- 5 tests for the Homework 1 swipe queue, Undo, and derived score.
- 6 tests for deadline synchronization and countdown behavior.
- 4 tests for appeal form validation.
- Frontend ESLint check.
- Frontend TypeScript and production build.
- Backend TypeScript check.

These tests do not cover Express/MongoDB integration, complete form
submission behavior, or end-to-end browser workflows.

## 7. Follow-up Work

- Define and implement the comparison matrix.
- Add tests for the matrix once its calculation rules are established.
- Add backend integration and form submission tests.
- Introduce authentication and server-side idempotency before production use.

## 8. Observed Implementation and Guidance Failures

### 8.1 PR instructions assumed a shared Git history

The initial guidance assumed that the local homework branch and GitHub's
main branch shared a common ancestor.

Observed result:
GitHub reported entirely different commit histories and could not create
the pull request.

Correction:
Fetch origin/main, merge it using --allow-unrelated-histories, resolve the
README conflict, commit the merge, and push the homework branch.

Lesson:
Check repository initialization and branch ancestry before giving PR steps.

### 8.2 Rename instructions were not safe to repeat

The instructions asked the user to rename src/App.tsx even though the file
had already been renamed.

Observed result:
PowerShell reported that src/App.tsx did not exist.

Correction:
Inspect the src directory, confirm SwipeDeckPage.tsx exists, and continue
by creating the new routing App.tsx.

Lesson:
Check the current file structure before repeating file operations.

### 8.3 The routing migration was initially incomplete

After introducing the Tribunal route, the /tribunal URL still displayed
the Homework 1 interface without the navigation bar.

Correction:
Ensure main.tsx renders the routing App component, keep Homework 1 in
SwipeDeckPage.tsx, and save the routing files.

Observed follow-up:
The Tribunal page displayed the navigation bar and both dossier links.
The screenshot alone does not establish which unsaved or incorrect file
caused the original behavior.

Lesson:
Verify the application entry point and rendered page after moving components.

### 8.4 The first audit draft did not fully match the submission requirement

The first audit discussed architectural failure modes but did not document
specific AI guidance errors and their corrections.

Correction:
Add this section with failures observed during implementation.

Lesson:
Distinguish hypothetical risks from observed failures and verify the
required deliverables against the submission slides.