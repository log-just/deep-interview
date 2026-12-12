# Artifact Templates (Phase 0 & Phase 4)

Write all artifacts in the **user's language** while preserving canonical section headings and evidence tags (`[from-code][auto-confirmed]`, `[from-code]`, `[from-research]`, `[from-user]`).

---

## 1. Phase 0 Preflight Context Snapshot

Path: `.deep-interview/context/{slug}-{timestamp}.md` (UTC `YYYYMMDDTHHMMSSZ`)

```markdown
# Context Snapshot: {Title}

- **Slug**: `{slug}`
- **Timestamp (UTC)**: `{timestamp}`
- **Project Type**: `greenfield | brownfield`
- **Oversized Initial-Context Summary Status**: `not_needed | needed | recorded`

## Task Statement
{Raw or concise task statement}

## Desired Outcome
{Initial desired end state}

## Stated Solution vs Probable Intent Hypothesis
- **Stated solution (what the user asked for)**: ...
- **Probable intent hypothesis (why they likely want it)**: ...

## Known Facts & Evidence
- `[from-code][auto-confirmed]` ...
- `[from-code]` ...
- `[from-research]` ...

## Constraints
- ...

## Unknowns & Open Questions
- ...

## Decision-Boundary Unknowns
- ...

## Likely Codebase Touchpoints (Brownfield)
- `path/to/file` — role / observation

## Repo Docs / Rules / Context Inspected (Brownfield)
- `AGENTS.md` / `CLAUDE.md` / `README.md` / `docs/...` — key governing rules

## Terminology or Doc/Code Conflicts Found
- Term / source conflict (if any)

## Prompt-Safe Initial-Context Summary (when oversized)
- Full source reference(s): ...
- Concise summary preserving goals, constraints, success criteria, non-goals, and decision boundaries: ...
```

---

## 2. Phase 4 Interview Transcript Summary

Path: `.deep-interview/interviews/{slug}-{timestamp}.md`

```markdown
# Deep Interview Transcript: {Title}

- **Interview ID**: `{interview_id}`
- **Profile**: `{profile}` (threshold: `{threshold}`, cap: `{max_rounds}`)
- **Project Type**: `{greenfield|brownfield}`
- **User-Facing Rounds**: `{user_round_count}`
- **Final Ambiguity**: `{ambiguity_percent}%`
- **Outcome**: `{crystallized|early_exit|hard_cap}`

## Auto-Confirmed & Non-User Facts
- `[from-code][auto-confirmed]` ...
- `[from-research]` ...

## Rounds
### Round 1 — Target: `{dimension}` | Source: `{[from-user]|[from-code]}` | Ambiguity: `{pct}%`
- **Challenge Mode**: `none | contrarian | terminologist | simplifier | ontologist`
- **Q**: ...
- **A**: ...
- **Scoring Note**: ...
```

---

## 3. Phase 4 Execution-Ready Specification

Path: `.deep-interview/specs/deep-interview-{slug}.md`

```markdown
# Specification: {Title}

## Metadata
- **Interview ID**: `{interview_id}`
- **Profile**: `{profile}` | **Rounds**: `{user_round_count}/{max_rounds}` | **Final Ambiguity**: `{ambiguity_percent}%` (threshold `{threshold_percent}%`)
- **Project Type**: `{greenfield|brownfield}`
- **Context Snapshot**: `.deep-interview/context/{slug}-{timestamp}.md`
- **Transcript**: `.deep-interview/interviews/{slug}-{timestamp}.md`
- **Residual Risk**: `None` *(or explicit warning if early exit / hard cap / above-threshold)*

## Clarity Breakdown
| Dimension | Weight | Score | Key Evidence / Remaining Gap |
|---|---:|---:|---|
| Intent | 30% / 25% | 0.00 | ... |
| Outcome | 25% / 20% | 0.00 | ... |
| Scope | 20% / 20% | 0.00 | ... |
| Constraints | 15% / 15% | 0.00 | ... |
| Success Criteria | 10% / 10% | 0.00 | ... |
| Context (brownfield) | — / 10% | 0.00 | ... |

## Intent (Why)
...

## Desired Outcome
...

## In-Scope
- ...

## Out-of-Scope / Non-Goals
- ...

## Decision Boundaries
- **Agent May Decide Autonomously**:
  - ...
- **Requires Explicit User Approval**:
  - ...

## Constraints
- ...

## Testable Acceptance Criteria
- [ ] ...

## Assumptions Exposed & Resolutions
| Assumption | Challenge / Probe | Resolution |
|---|---|---|
| ... | ... | ... |

## Pressure-Pass Findings
- **Revisited Round / Claim**: ...
- **What Changed**: ...

## Scenario & Edge-Case Findings
- **Scenario**: ... → **Expected Outcome**: ...

## Brownfield Evidence vs Inference Notes (if applicable)
- `[from-code][auto-confirmed]` ...
- `[from-code]` (user-confirmed) ...

## Docs / Terminology Ledger (if applicable)
- **Inspected Sources**: ...
- **Canonical Terms**: ...
- **Resolved Conflicts (Docs vs Code / User Terms)**: ...
- **Opt-In Durable Documentation Recommendations (Public-Safe Only)**: ...

## Technical Context Findings
- ...
```
