# Project Rules

## Technology

- Frontend: React and TypeScript.
- Backend: Express and TypeScript.
- Persistence: MongoDB through Mongoose 8.
- Use async/await for asynchronous database operations.

## Architecture

- Keep page components, hooks, form context, and API routes separate.
- Derive scores and validation results from their source data.
- Process swipe and Undo commands sequentially.
- Use dynamic dossier routes through `/dossier/:playerID`.
- Treat the backend as authoritative for validation and deadlines.
- Clean up timers, event listeners, and pending fetches on unmount.

## Data and Configuration

- Never commit `.env` files or credentials.
- Keep configuration templates in `.env.example`.
- Document demo assumptions explicitly.
- Do not present illustrative case data as verified facts.

## Git Workflow

- Use one feature branch and one pull request per homework.
- PR titles follow: `[Feature] Describe the implemented behavior`.
- Update the complete README after finishing all Lab04 homework.
- Do not commit node_modules or build outputs.

## Verification

Before opening a pull request, run:

- npm test
- npm run lint
- npm run build
- npm run typecheck from the server directory

Record actual results and unresolved limitations in the PR.