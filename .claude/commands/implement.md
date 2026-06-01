# /implement

Execute tasks strictly against approved OpenSpec artifacts.

## Objective

Implement only what is defined in the active change tasks/specs, with continuous quality gates.

## Preconditions

- `openspec/changes/<ticket-slug>/tasks.md` exists
- All implementation tasks are clearly defined

## Steps

1. Select next unchecked task from `tasks.md`.
2. Map task to concrete file edits.
3. Implement minimal code changes required by spec.
4. Run quality gates for affected scope (or root):
   - `pnpm build`
   - `pnpm lint --max-warnings 0`
   - `pnpm test`
5. Update task status after passing validation.
6. Repeat until all tasks complete.

## Guardrails

- Do not implement behavior not covered in spec deltas.
- Do not bypass shared schemas (`packages/shared`).
- Preserve API response envelope and soft-delete invariants.
