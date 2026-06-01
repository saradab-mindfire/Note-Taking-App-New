# /pr

Generate a pull request summary from completed spec-driven work.

## Objective

Prepare a high-quality PR description that links code changes to requirements, tests, and risks.

## Inputs

- Ticket ID
- Branch name
- Completed `tasks.md`
- Review output

## PR Content

1. Problem and intent summary
2. Linked FRS references
3. Linked OpenSpec change path
4. What changed (backend/frontend/shared/docs)
5. Test evidence (commands + key results)
6. Risks and rollback notes
7. Checklist

## Output Template

```md
## Summary

...

## Spec Traceability

- FRS: FR-x.y
- OpenSpec change: openspec/changes/<ticket-slug>/

## Changes

- ...

## Validation

- pnpm build
- pnpm lint --max-warnings 0
- pnpm test

## Risks

- ...

## Checklist

- [ ] Spec complete
- [ ] Tasks complete
- [ ] Review complete
- [ ] Tests passing
```
