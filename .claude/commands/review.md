# /review

Run a compliance and regression review before creating a PR.

## Objective

Verify implementation matches approved specs, passes quality gates, and does not regress existing behavior.

## Review Checklist

1. Spec compliance:
   - Every completed task maps to a spec requirement/scenario.
   - No undocumented behavior added.
2. Code quality:
   - Build, lint, test pass.
   - Type safety maintained.
3. Architecture compliance:
   - Backend layering respected.
   - Shared schemas not duplicated.
   - Soft delete and auth invariants preserved.
4. Test coverage:
   - New behavior covered by unit/integration/e2e tests as appropriate.
5. Documentation:
   - Change artifacts updated and coherent.

## Output Format

```md
Review Findings

1. [severity] file/path:line - issue

Open Questions

- ...

Result

- Ready for PR: yes/no
```
