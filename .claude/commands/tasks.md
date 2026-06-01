# /tasks

Create an actionable, phased checklist from the approved plan.

## Objective

Break implementation into small, verifiable tasks with strict ordering and completion criteria.

## Steps

1. Read `openspec/changes/<ticket-slug>/proposal.md`.
2. Read `openspec/changes/<ticket-slug>/design.md`.
3. Read all delta specs in `openspec/changes/<ticket-slug>/specs/**/spec.md`.
4. Create or update `openspec/changes/<ticket-slug>/tasks.md`.

## Task Rules

- Use phases: setup, schema/shared, backend, frontend, tests, docs.
- Each task must be atomic and testable.
- Each task includes done criteria.
- Mark blockers/dependencies explicitly.
- Keep unchecked until truly complete.

## Output Template

```md
## Phase 1: Setup

- [ ] Task: ...
      Done when: ...

## Phase 2: Shared Contracts

- [ ] Task: ...
      Done when: ...

## Phase 3: Backend

- [ ] Task: ...
      Done when: ...

## Phase 4: Frontend

- [ ] Task: ...
      Done when: ...

## Phase 5: Testing and Docs

- [ ] Task: ...
      Done when: ...
```
