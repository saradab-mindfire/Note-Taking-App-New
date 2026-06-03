<!--
  SPEC.md — OpenSpec change template
  Copy to openspec/changes/<ticket-slug>/ and fill in every section.
  Remove all HTML comments before archiving.
  Split capability specs into specs/<capability>/spec.md for multi-capability changes.
  Reference: openspec/config.yaml, .claude/commands/spec.md
-->

# <AB-NNNN>: <Short Title>

<!-- Branch: feature/{domain}/AB-NNNN-short-name -->

---

## Proposal

### Why

<!--
  Business motivation. Answer: what problem does this solve, for whom, and why now?
  Keep to 2–4 sentences.
-->

### What Changes

<!--
  Bullet list of user-visible or system-visible changes introduced by this ticket.
  Be concrete: new endpoints, new UI screens, schema changes, new shared types.
-->

- ...

### Capabilities

#### New Capabilities

<!--
  Capabilities being introduced for the first time.
  Format: `capability-slug`: one-line description
-->

#### Modified Capabilities

<!--
  Existing capabilities being extended or changed.
  Format: `capability-slug`: what is changing
-->

### FRS References

<!--
  Trace to docs/FRS.md. List every requirement this change addresses.
  Format: - FR-X.Y: <excerpt of requirement text>
-->

- FR-X.Y: ...

### Acceptance Summary

<!--
  One paragraph: the change is complete when <observable behaviour A, B, C> is true.
  Should map 1:1 with the scenarios in the Capability Specs section.
-->

---

## Design

### Context

<!--
  What already exists in the codebase that this change builds on.
  Mention relevant files, services, schemas, and invariants from openspec/project.md.
-->

### Goals / Non-Goals

**Goals:**

- ...

**Non-Goals:**

- ...

### Decisions

<!--
  One sub-section per significant decision. Use the D1/D2/... numbering pattern.
  Only document decisions with real alternatives — omit obvious choices.
-->

#### D1 — <Decision Title>

**Decision**: ...

**Alternative considered**: ...

**Rationale**: ...

### Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
|      |            |

### SDS References

<!--
  Trace to docs/SDS.md sections that govern the architecture of this change.
  Format: - SDS §X.Y: <section title>
-->

- SDS §X.Y: ...

---

## Capability Specs

<!--
  One sub-section per capability delta (ADDED / MODIFIED / REMOVED requirements).
  For multi-capability changes, split each sub-section into its own
  specs/<capability>/spec.md file and replace this section with file references.

  Rules:
  - Every requirement uses SHALL language.
  - Every requirement has ≥ 1 Scenario with WHEN / THEN structure.
  - Delta only — do not repeat unchanged system behaviour.
-->

### `<capability-slug>`

#### ADDED Requirements

<!--
### Requirement: <name>
The system SHALL ...

#### Scenario: <descriptive title>
- **WHEN** <actor + action + preconditions>
- **THEN** <observable outcome using SHALL language>
-->

#### MODIFIED Requirements

<!--
### Requirement: <existing requirement title>
**Before**: <current behaviour>
**After**: <new behaviour>

#### Scenario: <descriptive title>
- **WHEN** ...
- **THEN** ...
-->

#### REMOVED Requirements

<!--
### Requirement: <removed requirement title>
**Reason**: <why this requirement no longer applies>
-->

---

## Tasks

<!--
  Implementation checklist. Also written to tasks.md in the change directory.
  Group by phase. Every phase ends with the quality gates below.
-->

### Phase 1 — <Phase Name>

- [ ] ...
- [ ] ...

### Phase 2 — <Phase Name>

- [ ] ...
- [ ] ...

### Quality Gates (every phase)

- [ ] `pnpm build` passes
- [ ] `pnpm lint --max-warnings 0` passes
- [ ] `pnpm test` passes

---

## Spec Checklist

<!--
  Complete this before opening a PR. The CI spec gate validates the file structure;
  this checklist validates the content quality.
-->

### Spec Completeness

- [ ] **Proposal** — Why / What Changes / FRS references filled in
- [ ] **Design** — Context / Goals / Decisions / Risks / SDS references filled in
- [ ] Every capability delta has ≥ 1 `### Requirement` with SHALL language
- [ ] Every requirement has ≥ 1 `#### Scenario` with WHEN / THEN
- [ ] All WHEN / THEN statements are observable and testable
- [ ] No existing invariants violated (cross-check `openspec/project.md`)

### Architecture Invariants

- [ ] Zod schemas only in `packages/shared/src/schemas/` — never duplicated in apps
- [ ] Soft delete via `deletedAt` — no hard deletes on `notes`
- [ ] Prisma ORM only (no raw SQL except `$queryRaw` for full-text search)
- [ ] JWT required on all routes except `/register`, `/login`, `/reset-password`, public share view
- [ ] Response envelope: `{ success: true, data }` / `{ success: false, error }`

### Implementation

- [ ] All tasks checked off
- [ ] Branch: `feature/{domain}/AB-NNNN-name`
- [ ] Commits: `feat(scope): description AB#NNNN`
- [ ] Unit / integration tests cover every scenario in this spec
- [ ] CI passes (build + lint + test + coverage ≥ 80%)
