## Why

Critical business flows across authentication, notes, tags, search, sharing, and version history lack automated unit test coverage, leaving regressions undetected until manual QA or production. Adding comprehensive unit tests at the service, component, hook, and store level ensures correctness, prevents regressions, and meets the team's 80% coverage baseline.

## What Changes

- Add Vitest unit tests for all backend services: auth, password reset, notes, tags, search, sharing, version history
- Add Vitest unit tests for backend controllers, middleware, validators, and utilities
- Add Vitest unit tests for frontend components: login, register, forgot/reset password, notes list, note editor, search, share modal, version history drawer
- Add Vitest unit tests for frontend hooks and Zustand stores (auth, notes, search)
- Add Vitest unit tests for frontend API service integrations
- Configure coverage reporting with minimum 80% threshold on newly tested code
- Mock all external dependencies (Prisma, JWT, bcrypt, TanStack Query, TipTap)

## Capabilities

### New Capabilities
- `unit-tests`: Automated unit test suite covering backend services/controllers/middleware and frontend components/hooks/stores using Vitest; includes coverage configuration and mocking strategy

### Modified Capabilities

## Impact

- `apps/backend`: New `*.test.ts` files co-located with or alongside existing service, controller, middleware, and utility files
- `apps/frontend/src`: New `*.test.tsx` / `*.test.ts` files for components, hooks, stores, and API services
- `packages/shared`: No changes required
- `vitest.config.ts` (backend and frontend): Coverage thresholds enabled at 80%
- CI pipeline: Test step already runs `pnpm test`; coverage reports will now be generated
