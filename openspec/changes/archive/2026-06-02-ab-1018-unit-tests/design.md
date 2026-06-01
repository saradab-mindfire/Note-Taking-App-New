## Context

The monorepo already has partial test coverage:

**Backend (existing tests):**
- `auth`: login, logout, register, refresh, forgot-password, reset-password, auth.middleware, jwt, password utility
- `notes`: notes.service, notes.router
- `tags`: tags.router
- `search`: search.router
- `sharing`: sharing (integration-style)
- `versions`: versions.service, versions.router
- `middleware`: validate-query

**Frontend (no existing unit tests):** All components, hooks, stores, and API services are untested.

**Vitest config state:**
- Backend: `vitest.config.ts` already has 80% coverage thresholds (`lines`, `functions`, `branches`, `statements`) with `v8` provider
- Frontend: `vitest.config.ts` exists but has no coverage configuration or setup files

The goal is to fill coverage gaps, not rewrite working tests.

## Goals / Non-Goals

**Goals:**
- Identify and fill coverage gaps in backend service and controller layers (tags.service, search.service, sharing.service, password-reset.controller)
- Add frontend unit tests for all components, hooks, stores, and API services
- Add coverage configuration to frontend `vitest.config.ts` with 80% threshold
- Add a `vitest.setup.ts` to frontend with global mocks (TanStack Query, TipTap, React Router)
- All tests must be deterministic, isolated, and mock external dependencies (Prisma, JWT, bcrypt, fetch)

**Non-Goals:**
- E2E, performance, load, or security penetration tests
- Rewriting existing passing backend tests
- Testing third-party library internals (shadcn/ui, TipTap, Zustand internals)

## Decisions

### Decision 1: Co-locate test files with source

**Choice:** Place `*.test.ts` / `*.test.tsx` files next to the file under test (e.g., `notes.service.ts` → `notes.service.test.ts`).

**Rationale:** Consistent with the existing backend convention. Both Vitest configs already use `src/**/*.test.{ts,tsx}` glob. Co-location makes it obvious when a file lacks a test.

**Alternative considered:** Separate `__tests__` directory — rejected to keep consistency with existing files.

---

### Decision 2: Mock Prisma with `vitest.mock` factory

**Choice:** Mock `../../lib/prisma` (or relative equivalent) using `vi.mock()` with a manual mock that returns `vi.fn()` stubs for each used Prisma model method.

**Rationale:** Avoids a real database connection in unit tests. All backend service tests already use this pattern (see `notes.service.test.ts`). Keeps tests fast and isolated.

**Alternative considered:** Prisma `@prisma/client/testing` mock client — more complex setup for no additional benefit at this scale.

---

### Decision 3: Mock TanStack Query hooks in frontend component tests

**Choice:** Use `vi.mock('@tanstack/react-query')` or wrap components in a `QueryClientProvider` with a `new QueryClient({ defaultOptions: { queries: { retry: false } } })`.

**Rationale:** Components consume custom hooks that internally use `useQuery`/`useMutation`. Wrapping with a real `QueryClient` (retry disabled) is simpler than mocking every hook and allows testing loading/error/success states naturally.

**Alternative considered:** Mock each custom hook individually — results in brittle tests tightly coupled to hook signatures.

---

### Decision 4: Stub TipTap in editor component tests

**Choice:** Mock `@tiptap/react` with `vi.mock` returning a minimal editor stub (`useEditor` returns `null` or a minimal object; `EditorContent` renders a `<div>`).

**Rationale:** TipTap creates a ProseMirror DOM instance incompatible with jsdom. Tests should verify component behaviour (autosave triggers, status display) not TipTap internals.

---

### Decision 5: Frontend coverage via `@vitest/coverage-v8`

**Choice:** Add `@vitest/coverage-v8` (already used by backend) to frontend dev dependencies and configure 80% thresholds in `vitest.config.ts`.

**Rationale:** Consistent tooling across workspaces. `v8` is faster than `istanbul` and requires no instrumentation.

---

### Decision 6: Global setup file for frontend tests

**Choice:** Add `src/test/setup.ts` as `setupFiles` in frontend `vitest.config.ts`. It imports `@testing-library/jest-dom` for custom matchers and sets up `ResizeObserver` / `window.matchMedia` stubs needed by shadcn/ui components.

**Rationale:** Avoids repeating boilerplate in every test file. Mirrors the standard React Testing Library setup pattern.

## Risks / Trade-offs

- **[Risk] TipTap jsdom incompatibility**: TipTap uses browser APIs absent in jsdom. → Mitigation: Mock `@tiptap/react` globally in setup file; test editor component behaviour via prop callbacks, not editor state.
- **[Risk] Coverage threshold may fail CI on first run**: Some modules may start below 80% until all tests are written. → Mitigation: Enable coverage thresholds only after all test tasks are complete; use `--coverage.thresholdAutoUpdate` flag during incremental rollout if needed.
- **[Risk] Flaky tests from timer-based autosave**: Autosave uses `debounce`/`setTimeout`. → Mitigation: Use `vi.useFakeTimers()` and `vi.advanceTimersByTime()` in autosave tests.
- **[Risk] Zustand store state leaking between tests**: Stores persist module-level state. → Mitigation: Call store reset actions in `afterEach`, or use `vi.resetModules()` for complete isolation.
