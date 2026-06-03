## Change

<!-- OpenSpec change directory: openspec/changes/<slug>/ -->
<!-- Ticket: AB-NNNN -->

## Spec Checklist

- [ ] `openspec/changes/<slug>/proposal.md` complete (Why / What Changes / FRS refs)
- [ ] `openspec/changes/<slug>/design.md` complete (Context / Goals / Decisions / SDS refs)
- [ ] At least one `specs/<capability>/spec.md` written with requirements + scenarios
- [ ] `openspec/changes/<slug>/tasks.md` complete — all tasks checked off
- [ ] No existing invariants in `openspec/project.md` violated

## Architecture Invariants

- [ ] Zod schemas only in `packages/shared` — not duplicated in apps
- [ ] Soft delete via `deletedAt` (no hard deletes)
- [ ] Prisma ORM only (no raw SQL except full-text search)
- [ ] Branch: `feature/{domain}/AB-NNNN-name`
- [ ] Commits: `feat(scope): description AB#NNNN`

## Test Plan

- [ ] Unit tests added for new service / utility logic
- [ ] API / integration tests cover every scenario in spec
- [ ] `pnpm test` passes locally
- [ ] Coverage ≥ 80% maintained

## CI

- [ ] Spec gate passes
- [ ] Build passes
- [ ] Lint passes (0 warnings)
- [ ] Coverage thresholds met
