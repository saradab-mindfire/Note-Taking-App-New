# /start

Load project context before any spec-driven work.

## Objective

Prepare complete context for a ticket/change by reading business truth (`docs/FRS.md`), design truth (`docs/SDS.md`), and current OpenSpec state.

## Inputs

- Ticket ID (example: `AB-1016`)
- Short intent (example: `playwright e2e stabilization`)

## Steps

1. Read `AGENTS.md` and root `CLAUDE.md`.
2. Read domain `CLAUDE.md` based on area (`apps/backend`, `apps/frontend`, `packages/shared`).
3. Read `docs/FRS.md` and map intent to FR IDs.
4. Read `docs/SDS.md` and identify affected architecture sections.
5. Read `openspec/project.md` and existing `openspec/specs/*/spec.md` for overlap.
6. Check if an active change already exists in `openspec/changes/<ticket-or-slug>/`.
7. Output a concise context summary.

## Output Format

```md
Context Summary

- Ticket: AB-xxxx
- Intent: ...
- FRS references: FR-x.y
- SDS references: <section names>
- Impacted capabilities: <openspec/specs/\*>
- Existing change found: yes/no
- Recommended next command: /spec | /plan | /tasks
```
