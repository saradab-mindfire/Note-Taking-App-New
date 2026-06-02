## Why

QA validation and code review identified accessibility violations in dialog components, missing CI coverage enforcement, untested edge cases, and incomplete developer documentation. Addressing these improves reliability and maintainability without changing business functionality.

## What Changes

- Add `DialogDescription` to `ShareModal` and `VersionHistoryDrawer` to resolve Radix UI accessibility warnings in tests
- Update CI workflow to enforce configured Vitest coverage thresholds (fail on drop below threshold)
- Add unit tests for error scenarios, invalid inputs, and retry/failure conditions in frontend and backend
- Add coverage documentation to README (how to run, generate reports, interpret thresholds)

## Capabilities

### New Capabilities
- `coverage-enforcement`: CI enforces Vitest coverage thresholds; build fails when thresholds are not met

### Modified Capabilities
- `share-modal`: Add `DialogDescription` for screen-reader accessibility (no business logic change)
- `version-history-drawer`: Add `DialogDescription` for screen-reader accessibility (no business logic change)
- `unit-tests`: Expand edge-case coverage for error/invalid-input/retry scenarios
- `dev-tooling`: Update CI workflow and README with coverage commands and threshold documentation

## Impact

- `apps/frontend/src/components/ShareModal.tsx` — add DialogDescription
- `apps/frontend/src/components/VersionHistoryDrawer.tsx` — add DialogDescription
- `.github/workflows/ci.yml` — add coverage threshold enforcement step
- `apps/frontend/src/**/*.test.tsx` and `apps/backend/src/**/*.test.ts` — new edge-case tests
- `README.md` — add coverage instructions section
