# /spec

Create or update OpenSpec change artifacts from validated context.

## Objective

Produce a spec-first change proposal with clear capability deltas and requirement scenarios before implementation.

## Template

`openspec/templates/SPEC.md` — copy to `openspec/changes/<ticket-slug>/` as the starting point.
Split capability specs into `specs/<capability>/spec.md` for multi-capability changes.

## CI Gate

`.github/workflows/spec-gate.yml` runs on every PR targeting master. It calls
`.github/scripts/check-spec.sh`, which verifies:
- `proposal.md`, `design.md`, `tasks.md` exist in the change directory
- At least one `specs/<capability>/spec.md` exists
- Every spec.md contains at least one `#### Scenario`

The gate is skipped for branches without an `AB-NNNN` ticket ID.

## Inputs

- Ticket ID and title
- Scope statement (in/out)
- FRS references
- SDS references

## Steps

1. Create or open `openspec/changes/<ticket-slug>/`.
2. Write `proposal.md` with:
   - business intent
   - user/problem statement
   - explicit `docs/FRS.md` references
   - acceptance summary
3. Write `design.md` with:
   - architecture choices
   - data/API/UI impact
   - risks and mitigations
   - explicit `docs/SDS.md` references
4. Add capability deltas under `specs/<capability>/spec.md` using OpenSpec format:
   - `## ADDED Requirements`
   - `## MODIFIED Requirements`
   - `## REMOVED Requirements`
5. Each requirement must include at least one `#### Scenario`.
6. Ensure delta does not duplicate unchanged system behavior.

## Output Checklist

- `openspec/changes/<ticket-slug>/proposal.md`
- `openspec/changes/<ticket-slug>/design.md`
- `openspec/changes/<ticket-slug>/specs/<capability>/spec.md`
- All statements trace to `FRS` and `SDS`
