# /plan

Build the technical implementation plan from approved spec artifacts.

## Objective

Translate spec deltas into concrete implementation phases with sequencing, dependencies, and validation gates.

## Preconditions

- `/spec` completed
- Proposal and capability deltas approved

## Steps

1. Read change artifacts: `proposal.md`, `design.md`, `specs/**/spec.md`.
2. List impacted packages/apps (`apps/backend`, `apps/frontend`, `packages/shared`).
3. Define phased plan:
   - data/schema
   - shared contracts
   - backend
   - frontend
   - testing + docs
4. For each phase include:
   - files/modules expected to change
   - migration needs
   - risk notes
   - rollback notes
5. Add validation gates per phase:
   - `pnpm build`
   - `pnpm lint --max-warnings 0`
   - `pnpm test`

## Output Format

Write/update `openspec/changes/<ticket-slug>/design.md` or append a dedicated `Implementation Plan` section with ordered phases and verification commands.
