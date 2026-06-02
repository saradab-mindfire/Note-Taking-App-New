## ADDED Requirements

### Requirement: README documents local coverage workflow
The repository root `README.md` SHALL include a `Testing & Coverage` section that documents: how to run tests with coverage locally, where the coverage report output is located, how to view the HTML report, and what the enforced thresholds are.

#### Scenario: Developer finds coverage commands in README
- **WHEN** a developer reads the root README.md
- **THEN** they SHALL find a section that lists the commands to run tests with coverage for both frontend and backend

#### Scenario: README documents report location
- **WHEN** a developer reads the coverage documentation in README.md
- **THEN** they SHALL find the path to the generated coverage output directory (e.g., `apps/frontend/coverage/`, `apps/backend/coverage/`)

#### Scenario: README states enforced thresholds
- **WHEN** a developer reads the coverage documentation in README.md
- **THEN** they SHALL find the numeric threshold values (80%) applied to lines, functions, branches, and statements
