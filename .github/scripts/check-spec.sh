#!/usr/bin/env bash
# Validates that a feature branch has complete OpenSpec change artifacts.
# Exits 0 (pass) or 1 (fail). Called by the spec-gate CI job.
set -euo pipefail

BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"
CHANGES_DIR="openspec/changes"

# Only gate branches that carry a ticket ID
if [[ ! "$BRANCH" =~ ^feature/ ]]; then
  echo "Not a feature branch ($BRANCH) — spec gate skipped."
  exit 0
fi

TICKET=$(echo "$BRANCH" | grep -oiE 'AB-[0-9]+' | tr '[:upper:]' '[:lower:]' || true)

if [[ -z "$TICKET" ]]; then
  echo "Branch '$BRANCH' has no ticket ID (expected AB-NNNN) — spec gate skipped."
  exit 0
fi

echo "Ticket  : $TICKET"
echo "Branch  : $BRANCH"
echo "Scanning: $CHANGES_DIR/"
echo ""

# Find active change directory containing the ticket ID (not in archive)
CHANGE_DIR=""
while IFS= read -r -d '' dir; do
  if [[ "$(basename "$dir")" == *"$TICKET"* ]]; then
    CHANGE_DIR="$dir"
    break
  fi
done < <(find "$CHANGES_DIR" -maxdepth 1 -mindepth 1 -type d ! -name archive -print0 2>/dev/null || true)

if [[ -z "$CHANGE_DIR" ]]; then
  echo "ERROR: no active change directory matching '$TICKET' found in $CHANGES_DIR/"
  echo ""
  echo "Fix: create openspec/changes/<slug-containing-$TICKET>/ and add:"
  echo "  proposal.md  design.md  tasks.md  specs/<capability>/spec.md"
  exit 1
fi

echo "Change dir: $CHANGE_DIR"
echo ""

ERRORS=0

# Required top-level files
for f in proposal.md design.md tasks.md; do
  if [[ -f "$CHANGE_DIR/$f" ]]; then
    echo "OK      $CHANGE_DIR/$f"
  else
    echo "MISSING $CHANGE_DIR/$f"
    ERRORS=$((ERRORS + 1))
  fi
done

# At least one spec.md under specs/
SPEC_COUNT=0
if [[ -d "$CHANGE_DIR/specs" ]]; then
  SPEC_COUNT=$(find "$CHANGE_DIR/specs" -name "spec.md" | wc -l | tr -d ' ')
fi

if [[ "$SPEC_COUNT" -gt 0 ]]; then
  echo "OK      $SPEC_COUNT spec file(s) in $CHANGE_DIR/specs/"
else
  echo "MISSING at least one spec.md under $CHANGE_DIR/specs/"
  ERRORS=$((ERRORS + 1))
fi

# Each spec.md must contain at least one Scenario
if [[ "$SPEC_COUNT" -gt 0 ]]; then
  while IFS= read -r spec_file; do
    if grep -q '#### Scenario' "$spec_file"; then
      echo "OK      scenarios present in $spec_file"
    else
      echo "MISSING '#### Scenario' in $spec_file"
      ERRORS=$((ERRORS + 1))
    fi
  done < <(find "$CHANGE_DIR/specs" -name "spec.md")
fi

echo ""
if [[ $ERRORS -gt 0 ]]; then
  echo "Spec gate FAILED — $ERRORS issue(s). See openspec/templates/SPEC.md for the expected structure."
  exit 1
fi

echo "Spec gate PASSED."
exit 0
