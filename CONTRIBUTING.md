# Contributing

Thanks for taking the time to look at this repository. This project started as a final-year submission for the Department of Computer Science, University of Ibadan, but patches, bug reports, and ideas are welcome.

## Setup

See the [Running Locally](README.md#running-locally) section of the README for the full setup. The short version:

```bash
npm install
cp .env.example .env.local        # fill in DATABASE_URL, JWT_SECRET, SEED_PASSWORD
npx prisma migrate dev
npx prisma db seed
npm run dev
```

## Before you open a pull request

- `npm test` — Vitest suite (currently 75 tests)
- `npm run lint` — ESLint, zero warnings expected
- `npm run build` — must succeed

Small, focused pull requests are easier to review than large ones. If your change touches more than one area (frontend, API, database), consider splitting it.

## Commit messages

Imperative mood, short subject line, longer body explaining *why* if it isn't obvious from the diff.

```
Short imperative subject

Explain the problem and why this change fixes it. Reference the issue
number if there is one.
```

## Reporting security issues

Do NOT open a public issue. See [`SECURITY.md`](SECURITY.md) for the private advisory flow.

## What won't be merged

- Changes that expose real personal data or exam-body credentials
- Features that would turn the "simulated" provider into a disguise for unverified live data — the demo must stay clearly labelled

## Code style

- ESLint and Prettier are set up; let them format your code
- Prefer small utility modules over one large file
- Tests go next to the code they cover (`foo.js` → `foo.test.js`)
