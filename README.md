# Notepad Monorepo

Full-stack note-taking application with auth, notes CRUD, tags, search, sharing, and version history.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Zustand, TanStack Query, TipTap |
| Backend | Node.js 22, Express 5, TypeScript, Prisma, PostgreSQL 16 |
| Testing | Vitest, Supertest, Playwright |

## Getting Started

```bash
pnpm install
pnpm build
```

## Development

```bash
# Start backend (from apps/backend)
pnpm --filter backend dev

# Start frontend (from apps/frontend)
pnpm --filter frontend dev
```

## Quality Gates

```bash
pnpm build
pnpm lint --max-warnings 0
pnpm test
```

## Testing & Coverage

### Running tests

```bash
# Run all tests across the monorepo
pnpm test

# Run frontend tests only
pnpm --filter frontend test

# Run backend tests only
pnpm --filter backend test

# Run end-to-end tests
pnpm --filter frontend test:e2e
```

### Running tests with coverage

```bash
# Frontend coverage
pnpm --filter frontend test --coverage

# Backend coverage
pnpm --filter backend test --coverage
```

Coverage reports are written to:
- `apps/frontend/coverage/` — frontend report
- `apps/backend/coverage/` — backend report

Open `apps/frontend/coverage/index.html` or `apps/backend/coverage/index.html` in a browser to view the full HTML report.

### Coverage thresholds

Both `apps/frontend` and `apps/backend` enforce the following minimum thresholds:

| Metric | Threshold |
|--------|-----------|
| Lines | 80% |
| Functions | 80% |
| Branches | 80% |
| Statements | 80% |

If any metric falls below 80%, `pnpm test --coverage` exits with a non-zero code and CI fails.

Thresholds are configured in each app's `vitest.config.ts` under `coverage.thresholds`.
