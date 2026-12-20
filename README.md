# Lab04 — Full-Stack React Applications

Web Application Development coursework using React, TypeScript,
Express, and MongoDB.

**Student ID:** 24522046

## Homework Overview

| Homework | Application | Status |
|---|---|---|
| HW1 | Interactive Card-Swipe Deck | Implemented |
| HW2 | Fair-Play Appeal Tribunal | Form, persistence, and SLA timer implemented |
| HW3 | URL-Driven Photo Gallery | Implemented; keyboard behavior requires manual verification |
| HW4 | Fair-Play Comparison | Page scaffold implemented; calculation requirements pending |

Homework numbering follows the implemented application pages.
Some code-contract slides use overlapping homework numbers.

## Technology Stack

- React and TypeScript
- Vite
- React Router
- Express
- MongoDB Community Server
- Mongoose 8
- Vitest, React Testing Library, and jsdom
- ESLint

## Homework 1 — Interactive Card-Swipe Deck

- Load profiles from MongoDB through the backend.
- Swipe using buttons, keyboard arrows, or pointer gestures.
- Process swipe and Undo commands sequentially through a FIFO queue.
- Restore the most recently swiped card through a LIFO history stack.
- Derive the score directly from history.
- Persist swipe records and remove the corresponding record on Undo.
- Stop queued commands when an API operation fails.

### Controls

| Input | Action |
|---|---|
| ArrowLeft | Swipe left |
| ArrowRight | Swipe right |
| ArrowUp | Swipe up |
| Backspace | Undo |
| Pointer drag | Swipe left, right, or upward by at least 50px |

Focus the deck or one of its controls before using keyboard shortcuts.

### Scoring

- Right: +10.
- Left or up: −5.

The implementation follows the slide's sample LIKE/non-LIKE scoring branch.

History is scoped to the current page instance. Reloading or leaving
the page resets the frontend deck without restoring previous database records.

## Homework 2 — Fair-Play Appeal Tribunal

- Dynamic dossier routing through `/dossier/:playerID`.
- Supported player IDs: `himass` and `tanvuu`.
- Context-based form state, isolated by player.
- Real-time frontend validation and independent backend validation.
- Appeal persistence in MongoDB.
- Persisted submission deadlines.
- Server-synchronized countdown through `useAppealSlaTimer`.
- Periodic synchronization and resynchronization on tab visibility changes.
- Timer, listener, and fetch cleanup on unmount.

### Demo Rules

These are implementation choices, not confirmed case facts:

- The appeal window is 24 hours from initial dossier creation through the API.
- Email is required.
- Appeal content must contain 20–2,000 characters after trimming.
- Evidence URLs are optional and must use HTTP or HTTPS.
- The backend checks the deadline before creating an appeal.

The application does not establish factual findings about the named players.

## Homework 3 — URL-Driven Photo Gallery

- Responsive gallery containing three local JPEG images.
- Selected photo derived from the `photoId` query parameter.
- Native HTML `<dialog>` opened through `showModal()`.
- Direct links and reload support for selected photos.
- URL synchronization when closing through Escape or the close button.
- Focus restoration to the initiating thumbnail.
- Preservation of unrelated query parameters.
- Invalid photo ID handling.

Example:

```text
http://localhost:5173/gallery?photoId=1
```

Keyboard focus containment and restoration require browser verification.
Full WCAG 2.2 AA conformance has not been assessed.

## Homework 4 — Fair-Play Comparison

The `/fair-play` page links to the existing dossiers and displays the
status of comparison requirements.

The current table is a placeholder, not a calculated
disproportionality matrix.

Pending lecturer confirmation:

- Dossier input data.
- Comparison criteria and calculation rules.
- `computeMatrix(dossierData)` implementation.
- Derived matrix integration using `useMemo`.
- Calculation tests.

No comparison scores or sanction data have been invented.

## Project Structure

```text
public/
  photos/
src/
  features/
    gallery/
    tribunal/
  hooks/
  App.tsx
  SwipeDeckPage.tsx
server/
  src/
    models/
    routes/
    index.ts
    seed.ts
  .env.example
.env.example
project-rules.md
TASK_DECOMPOSITION.md
AI_FAILURE_AUDIT.md
```

## Local Setup

### Prerequisites

- Node.js and npm.
- MongoDB Community Server running locally.
- MongoDB Compass is optional.

The project was developed with Node.js 24.

### 1. Install Dependencies

From the repository root:

```powershell
npm install
cd server
npm install
Copy-Item .env.example .env
cd ..
```

Create `server/.env` only if it does not already exist.
Keep existing configuration when updating the project.

### 2. Configure the Backend

Contents of `server/.env`:

```dotenv
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/lab04_card_swipe
```

The backend reads `server/.env` when launched from the server directory.
The root `.env.example` is a submission template.

Never commit real `.env` files or credentials.

### 3. Seed Sample Profiles

```powershell
cd server
npm run seed
cd ..
```

The seed script adds missing sample profiles without deleting existing data.

### 4. Start the Backend

In a separate terminal:

```powershell
cd server
npm run dev
```

Health check:

```text
http://localhost:3001/api/health
```

### 5. Start the Frontend

From the repository root in another terminal:

```powershell
npm run dev
```

Open the address printed by Vite.

If the frontend port differs from 5173, update `CLIENT_ORIGIN`
in `server/.env` and restart the backend.

## Application Routes

| Route | Page |
|---|---|
| `/` | Redirect to `/swipe` |
| `/swipe` | Homework 1 card deck |
| `/tribunal` | Homework 2 dossier list |
| `/dossier/:playerID` | Player dossier and appeal form |
| `/gallery` | Homework 3 gallery |
| `/fair-play` | Homework 4 comparison scaffold |

## Backend API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check database connection |
| GET | `/api/profiles` | Load swipe profiles |
| POST | `/api/swipe` | Save a swipe |
| DELETE | `/api/swipe/:id` | Remove a swipe on Undo |
| GET | `/api/dossiers/:playerID` | Load or initialize a dossier and its deadline |
| POST | `/api/appeals` | Validate and save an appeal |

## Verification

Run frontend checks from the repository root:

```powershell
npm test
npm run lint
npm run build
```

Run the backend TypeScript check:

```powershell
cd server
npm run typecheck
cd ..
```

### Automated Test Coverage

| Area | Tests |
|---|---:|
| Swipe queue, Undo, derived score, and API failures | 5 |
| SLA timer, clock offset, expiry, visibility, and cleanup | 6 |
| Appeal field validation | 4 |
| Total | 15 |

These tests mock API responses. They do not cover live MongoDB integration,
complete form submission, gallery behavior, or end-to-end browser workflows.

### Manual Gallery Checks

- Open each photo.
- Reload a selected-photo URL.
- Close using Escape and the close button.
- Check Tab and Shift + Tab containment.
- Check focus restoration to the thumbnail.
- Open an invalid photo ID.
- Verify unrelated query parameters remain intact.

## Known Limitations

- The HW4 comparison calculation is pending.
- Swipe history and appeal drafts are not restored after reload.
- Appeal submission confirmation is not restored after reload.
- Authentication and account ownership checks are not implemented.
- Server-side submission idempotency is not implemented.
- Retrying after a lost response may create duplicate records.
- Evidence URLs are stored but their contents are not verified.
- Clock synchronization is approximate and affected by network latency.

## Supporting Documents

- [Project rules](./project-rules.md)
- [Task decomposition](./TASK_DECOMPOSITION.md)
- [AI failure audit](./AI_FAILURE_AUDIT.md)