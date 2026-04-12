# ProjectFlow

A single-operator command center for projects, tasks, calendar, and
events. Next.js 16 App Router on the front end, a single JSON file on
the back end, zero external services.

![CI](https://github.com/openarmsconsult2026-stack/project-manager/actions/workflows/ci.yml/badge.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)

![Dashboard screenshot](docs/screenshot-dashboard.png)

## What it does

- **Projects** — colored, iconed, with progress bars derived from task completion
- **Tasks** — full CRUD with priorities, due dates, tags, and project assignment
- **Calendar** — month view with events + task due dates in the same grid
- **Settings** — profile + accent color (persisted to localStorage)

Five pages. Twelve API routes (CRUD on three resources plus a combined
read). One `data.json` file at the project root. That's the whole thing.

## Why this exists

I tried Notion and bounced off the blank canvas. I tried Todoist and
wanted a project view. I tried Linear and it was too much for
one-person work. Every one of these tools wants me to think about their
mental model before I can add a task.

I wanted a terminal-adjacent tool: boot in 2 seconds, load today's
work, close the tab. So I wrote one. It's not trying to replace Linear
— it's the thing I keep open in a pinned browser tab next to my editor.

## Why it's interesting (if you're here from GitHub)

A few deliberate choices worth calling out to a fellow engineer:

1. **JSON file persistence, not SQLite, not Postgres.** The first
   version used `better-sqlite3` — I ripped it out. For a single
   operator there is no migration story, no concurrent-write story, and
   no query complexity that `Array.prototype.filter` can't handle in
   under a millisecond. The whole persistence layer is ~160 lines in
   [`src/lib/fileStore.ts`](./src/lib/fileStore.ts). See the tests in
   [`src/lib/__tests__/fileStore.test.ts`](./src/lib/__tests__/fileStore.test.ts)
   for the CRUD contract.

2. **`PROJECTFLOW_DATA_DIR` env var override.** The server resolves the
   data directory lazily on every call so tests can point it at a
   tmpdir without the production code ever knowing. This prevents the
   test suite from touching the real `data.json` under any circumstance
   — see [`fileStore.test.ts`](./src/lib/__tests__/fileStore.test.ts)
   where each test runs against `os.tmpdir()/projectflow-test-<rand>/`.
   I learned this discipline the hard way after a test once nuked real
   data in a previous tool.

3. **`data.example.json` + gitignored `data.json`.** The seed file is
   checked in, the runtime file is not. On first `npm run dev`,
   `fileStore.ensureDataFile()` copies the seed to `data.json` and the
   app boots with demo data. Subsequent runs use the user's live state.
   This is the pattern you want for any local-only tool: users' data
   never accidentally lands in git, but a fresh clone still shows
   something interesting instead of an empty state.

4. **Server-sent state, polled client-side, optimistic mutations.**
   [`src/lib/useAppState.ts`](./src/lib/useAppState.ts) fetches
   `/api/data` every 3 seconds so the UI stays in sync if another
   browser tab (or direct `data.json` edit) changes state. Mutations
   are optimistic — the UI updates before the API call returns, and
   falls back to a refetch on error. You get snappy interactions
   without a full state-management library.

5. **Next.js App Router without Server Actions for mutations.**
   All pages are `'use client'` and talk to API routes via `fetch`.
   Server Components and Server Actions are great, but for a local
   single-operator tool they add complexity without corresponding
   benefit — the network trip is `localhost → localhost`, and the
   client-side optimistic-update pattern is more predictable than
   server-action revalidation.

## Stack

- **Next.js 16** (App Router) — routes, bundling, SSR
- **React 19** — with `'use client'` throughout
- **TypeScript 5** strict mode
- **Tailwind CSS 4** — with CSS variables for theming
- **date-fns** — calendar date math
- **uuid** — stable IDs for projects/tasks/events
- **Vitest** — unit tests for the persistence layer
- **Zero** other runtime dependencies. No auth, no DB, no state library,
  no form library, no icon library (SVGs inlined in components).

## Running locally

```bash
npm ci
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). On first run, the
app copies [`data.example.json`](./data.example.json) to `data.json` and
seeds the UI with 4 sample projects, 12 tasks, and 5 calendar events.
Your live state lives in `data.json` (gitignored) — edit it through the
UI or by hand.

```bash
npm test         # run vitest
npm run lint     # eslint
npm run build    # production build
```

## Screenshots

| Dashboard | Tasks |
|---|---|
| ![Dashboard](docs/screenshot-dashboard.png) | ![Tasks](docs/screenshot-tasks.png) |

| Projects | Calendar |
|---|---|
| ![Projects](docs/screenshot-projects.png) | ![Calendar](docs/screenshot-calendar.png) |

## Security

- **No secrets.** This app has no external integrations, no API keys, no
  tokens. No `.env` file required.
- **Threat model:** single-operator localhost tool. See
  [SECURITY.md](./SECURITY.md) for the full write-up — including why
  you should **not** deploy this as-is to a public server.
- **Reporting issues:** email `openarmsconsult2026@gmail.com` with
  subject `security: project-manager`.
- `gitleaks` runs on every commit (pre-commit hook) and every push
  (GitHub Actions). GitHub native secret scanning enabled.

## License

[MIT](./LICENSE).
