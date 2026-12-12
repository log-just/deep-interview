# State, Config Schema & Plain-File Fallback

## 1. Optional Runtime Config Override (`config.json`)

Lookup order (first valid file wins; malformed JSON fails soft with a warning):
1. `<project-root>/.deep-interview/config.json`
2. `~/.config/deep-interview/config.json`

Explicit CLI flags (`--quick`, `--standard`, `--deep`) always override `defaultProfile`.

```json
{
  "defaultProfile": "standard",
  "quickThreshold": 0.30,
  "standardThreshold": 0.20,
  "deepThreshold": 0.15,
  "quickMaxRounds": 5,
  "standardMaxRounds": 12,
  "deepMaxRounds": 20,
  "enableChallengeModes": true
}
```

---

## 2. Session State Schema

Stored at `.deep-interview/state/{interview-id}.json` with a pointer at `.deep-interview/state/latest.json`.

```json
{
  "version": 1,
  "interview_id": "<uuid>",
  "active": true,
  "current_phase": "deep-interview",
  "slug": "<slug>",
  "profile": "standard",
  "type": "greenfield",
  "report_auto": false,
  "initial_idea": "<user input>",
  "threshold": 0.2,
  "max_rounds": 12,
  "enable_challenge_modes": true,
  "config_source": "defaults",
  "current_ambiguity": 1.0,
  "all_dims_high": false,
  "weakest_dimension": "intent",
  "latest_scores": null,
  "user_round_count": 0,
  "consecutive_non_user_count": 0,
  "challenge_modes_used": [],
  "oversized_summary_status": "not_needed",
  "gates": {
    "non_goals_explicit": false,
    "decision_boundaries_explicit": false,
    "assumption_probed": false,
    "pressure_pass_complete": false,
    "closure_audit_passed": false
  },
  "paths": {
    "context_snapshot": ".deep-interview/context/<slug>-<ts>.md",
    "transcript": ".deep-interview/interviews/<slug>-<ts>.md",
    "spec": ".deep-interview/specs/deep-interview-<slug>.md",
    "report": ".deep-interview/reports/deep-interview-<slug>.html"
  },
  "facts": [],
  "rounds": []
}
```

---

## 3. `di.mjs record-round` Input JSON Shape

```json
{
  "source": "from-user",
  "target_dimension": "intent",
  "question": "What concrete failure in your current workflow triggered this request?",
  "answer": "Ad-hoc tasks get lost across multiple repositories.",
  "challenge_mode": "contrarian",
  "scores": {
    "intent": 0.75,
    "outcome": 0.45,
    "scope": 0.30,
    "constraints": 0.20,
    "success": 0.15
  },
  "gates": {
    "non_goals_explicit": false,
    "decision_boundaries_explicit": false,
    "assumption_probed": true,
    "pressure_pass_complete": false,
    "closure_audit_passed": false
  },
  "notes": "Exposed assumption about CLI vs calendar reminder."
}
```

- For brownfield interviews, include `"context": 0.0..1.0` inside `scores`.
- Omit `challenge_mode` (or set `null`) when no challenge mode was activated in that round.

---

## 4. Plain-File Fallback (When Node.js Is Unavailable)

If `node` (>= 18) is not available on `PATH`:
1. Create `.deep-interview/{context,interviews,specs,reports,state}/` using native file tools.
2. Read `.deep-interview/config.json` directly if present; otherwise apply default profile settings.
3. Compute the exact Greenfield or Brownfield ambiguity formula manually and show the arithmetic in the progress table.
4. Maintain the JSON state file at `.deep-interview/state/latest.json` using the schema above so interrupted sessions can still resume.
5. Before finishing an HTML report in Phase 5, manually verify all checklist items from `references/report-blueprint.md` (single-file integrity, mobile viewport meta, `@media`, `prefers-reduced-motion`, `>= 2` animated inline SVGs, interactive step/node buttons).
