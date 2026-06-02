## ADDED Requirements

### Requirement: CI workflow runs coverage check and fails on threshold breach
The CI workflow SHALL include a dedicated coverage step that runs `pnpm test --coverage` in both `apps/frontend` and `apps/backend`. If any configured coverage threshold (lines, functions, branches, statements) is not met, the step SHALL exit with a non-zero code and the CI pipeline SHALL fail. The coverage step SHALL run after the main test step and SHALL upload the generated `coverage/` directory as a CI artifact.

#### Scenario: CI passes when coverage meets all thresholds
- **WHEN** all coverage metrics (lines, functions, branches, statements) are at or above 80%
- **THEN** the coverage CI step SHALL exit with code 0 and the pipeline SHALL continue

#### Scenario: CI fails when coverage drops below threshold
- **WHEN** any single coverage metric falls below 80% in either frontend or backend
- **THEN** the coverage CI step SHALL exit with a non-zero code and the pipeline SHALL be marked as failed

#### Scenario: Coverage reports uploaded as CI artifacts
- **WHEN** the coverage step completes (pass or fail)
- **THEN** the `coverage/` directory for each app SHALL be uploaded as a named artifact accessible from the CI run summary
