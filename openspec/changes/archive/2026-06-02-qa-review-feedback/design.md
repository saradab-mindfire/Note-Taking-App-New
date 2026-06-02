## Context

This change addresses quality issues surfaced during QA validation: missing dialog accessibility descriptions, CI not enforcing coverage thresholds, untested error/edge-case paths, and absent developer documentation for coverage workflows. No business logic changes.

## Goals / Non-Goals

**Goals:**
- Eliminate Radix UI accessibility warnings from test output by adding `DialogDescription` to dialogs
- Make CI actually fail when Vitest coverage thresholds are not met
- Add unit tests for error scenarios, invalid inputs, and retry/failure conditions
- Document local coverage commands in README

**Non-Goals:**
- New business features or UI redesign
- API contract changes or database schema changes
- Changing existing coverage thresholds (already set to 80%)

## Decisions

**DialogDescription placement**: Add a visually hidden `DialogDescription` using Radix `VisuallyHidden` wrapper inside each Radix-based dialog (`ShareModal`, `VersionHistoryDrawer`). This satisfies the WAI-ARIA `aria-describedby` requirement without altering visible UI.

Alternative: Use `aria-describedby` manually — rejected because the `DialogDescription` component is already provided by shadcn/ui and is the idiomatic approach.

**CI coverage enforcement**: Add a `coverage` step to the existing GitHub Actions workflow that runs `pnpm test --coverage` with `--reporter=text --reporter=lcov`. Vitest already has `coverageThreshold` configured; the step just needs to run with `--coverage` so the threshold check actually executes.

Alternative: Add a separate coverage-check script — rejected because it duplicates test execution. Running `pnpm test --coverage` once is sufficient.

**Edge-case tests scope**: Add tests per gap analysis of existing test files — specifically: network error thrown from API service calls, mutation failure callbacks (toast/error display), and form submit with boundary-invalid values. Tests are additive; no existing tests change.

**Documentation**: Add a `## Testing & Coverage` section to the repo root README covering `pnpm test --coverage`, where reports appear, and how to interpret the threshold output.

## Risks / Trade-offs

[Runtime dialogs with no visible description] → Mitigation: Use `VisuallyHidden` so the description is accessible to screen readers but not visible, preserving design intent.

[CI step slowing down pipelines] → Mitigation: Coverage runs alongside tests in a single `pnpm test --coverage` invocation; no extra test execution cost.

[New edge-case tests revealing pre-existing bugs] → Mitigation: Investigate and fix any discovered bugs as part of this change; do not suppress or skip.
