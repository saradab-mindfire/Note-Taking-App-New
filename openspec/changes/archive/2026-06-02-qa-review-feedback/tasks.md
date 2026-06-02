## 1. Dialog Accessibility Fixes

- [x] 1.1 Add `DialogDescription` (visually hidden) to `ShareModal` component
- [x] 1.2 Add `DialogDescription` (visually hidden) to `VersionHistoryDrawer` component
- [x] 1.3 Verify no Radix UI accessibility warnings appear when running frontend tests

## 2. CI Coverage Enforcement

- [x] 2.1 Update `.github/workflows/ci.yml` to add a coverage step that runs `pnpm test --coverage` for both `apps/frontend` and `apps/backend`
- [x] 2.2 Configure the CI coverage step to fail the pipeline on threshold breach (exit code from Vitest threshold check)
- [x] 2.3 Add `upload-artifact` step in CI to save `apps/frontend/coverage/` and `apps/backend/coverage/` as named artifacts

## 3. Edge-Case Unit Tests — Backend

- [x] 3.1 Add test: unexpected Prisma error propagates from `notesService` without being swallowed
- [x] 3.2 Add test: `notesService` method rejects empty or malformed userId
- [x] 3.3 Add test: `authService.refresh` rejects an already-used (rotated) token
- [x] 3.4 Add test: `authService.logout` completes without error when token is not found (idempotent)

## 4. Edge-Case Unit Tests — Frontend API Services

- [x] 4.1 Add test: `notesService.createNote` throws on 400 response
- [x] 4.2 Add test: `notesService.deleteNote` throws on 404 response
- [x] 4.3 Add test: `sharingService.revokeShareLink` throws on 403 response

## 5. Edge-Case Unit Tests — Frontend Components

- [x] 5.1 Add test: `NoteEditorPage` shows error notification when save mutation fails
- [x] 5.2 Add test: `ShareModal` shows inline error when generate mutation fails
- [x] 5.3 Add test: `ShareModal` shows inline error and restores link when revoke mutation fails
- [x] 5.4 Add test: `LoginPage` form shows validation error for whitespace-only email
- [x] 5.5 Add test: `RegisterPage` form shows validation error for password below minimum length

## 6. Developer Documentation

- [x] 6.1 Add `## Testing & Coverage` section to root `README.md` with commands to run coverage for frontend and backend
- [x] 6.2 Document coverage report output paths (`apps/frontend/coverage/`, `apps/backend/coverage/`) in README
- [x] 6.3 Document enforced threshold values (80% lines, functions, branches, statements) in README

## 7. Verification

- [x] 7.1 Run `pnpm build` — confirm zero errors
- [x] 7.2 Run `pnpm lint --max-warnings 0` — confirm zero warnings
- [x] 7.3 Run `pnpm test` — confirm all tests pass with no accessibility warnings in output
- [x] 7.4 Run `pnpm test --coverage` in both apps — confirm coverage thresholds are met
