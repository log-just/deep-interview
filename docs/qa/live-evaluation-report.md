# Live Evaluation & Multi-Axis Weakness Report

**Date**: 2026-12-13  
**Evaluator**: `node skills/deep-interview/scripts/di.mjs audit` + direct artifact inspection  
**Escalation Rule ([deep-interview-validation.md](./deep-interview-validation.md#L113-L118))**: Trigger Phase 2 multi-role split (`Interviewer` / `Investigator-Crystallizer` / `Report Visualizer`) if live usage consistently exhibits **2 or more weak axes** (`escalation_triggered: true`).

---

## 1. Executive Verdict

- **Result**: **Phase 2 Multi-Role Split NOT Triggered (`single_skill_sufficient`)**
- **Weak Axis Count**:
  - **Trial 1 (Greenfield)**: **0 / 5** weak axes (`escalation_triggered: false`)
  - **Trial 2 (Brownfield)**: **1 / 5** weak axes (`followup_pressure: weak`, `escalation_triggered: false`)
- **Summary**: Across both realistic end-to-end trials (each starting from an ambiguous prompt and running Phases 0–5 through animated HTML report generation), the standalone `deep-interview` skill maintained strong question-count pressure, assumption probing (`Contrarian`), depth/edge-case pressure, and bespoke 3-SVG HTML visualization quality. Neither trial crossed the `>= 2` weak-axis threshold, though **1 axis (`followup_pressure`)** exhibited weakness in the faster-converging Brownfield trial and **3 structural guard gaps** were identified for awareness.

---

## 2. Empirical Scorecard (5 Evaluation Axes)

| Evaluation Axis | Trial 1: Greenfield (`pre-deploy-checklist-cli`) | Trial 2: Brownfield (`install-validation-reporting`) | Threshold / Standard |
|---|---|---|---|
| **1. Question Count Pressure** | **PASS** (`6` rounds, final ambiguity `10%`) | **PASS** (`4` rounds, final ambiguity `6%`) | `>= 4` rounds on `standard` before crystallization |
| **2. Depth Pressure** | **PASS** (`4/6` rounds with explicit depth signals; all spec sections populated) | **PASS** (`2/4` rounds with explicit depth signals; all spec sections populated) | Evidence/tradeoff/boundary probing + non-placeholder spec sections |
| **3. Assumption Probing** | **PASS** (`Contrarian` Round 2 challenged manual CLI skip assumption; `assumption_probed: true`) | **PASS** (`Contrarian` Round 2 challenged `--fix` auto-repair risk; `assumption_probed: true`) | `assumption_probed: true` + `contrarian`/assumption probe + spec table |
| **4. Follow-up Pressure** | **PASS** (`intent -> intent` streak `2`; `pressure_pass_complete: true`) | **WEAK** (`0` consecutive same-dim follow-ups; `intent -> scope -> outcome -> decision_boundaries`) | At least 1 stay-on-seam follow-up + `pressure_pass_complete: true` |
| **5. HTML Visualization Depth** | **PASS** (`49,445 B`, `3` bespoke SVGs, `10` interactive buttons, `0` placeholders, `[from-research]` `/dev/tty` pitfall) | **PASS** (`48,327 B`, `3` bespoke SVGs, `10` interactive buttons, `0` placeholders, real `install.mjs` bug findings) | `validate-report` + `>= 3` bespoke SVGs + interactive controls + evidence tags + mobile CSS |
| **Weak Axes / Verdict** | **0 / 5** — `single_skill_sufficient` | **1 / 5** (`followup_pressure`) — `single_skill_sufficient` | Escalate when `>= 2` axes are weak |

---

## 3. Trial-by-Trial Evidence

### Trial 1 — Greenfield (`--standard --report`)
- **Prompt**: *"팀 내 배포 전 체크리스트를 자동화하는 CLI 도구를 만들고 싶어"*
- **Observed Behavior**:
  - **Round 1 (`intent`)**: Demanded a concrete past failure and breakdown point of the Notion checklist.
  - **Round 2 (`intent`, `Contrarian`)**: Stayed on `intent` (`consecutive_same_dim_followups: 1`) and challenged the user's premise that devs who skip Notion won't also skip a manual `deploy-check` CLI—leading to `git pre-push` hook gating.
  - **Round 3 (`scope`)**: Forced explicit v1 In-Scope vs Non-Goals (excluding GitHub Actions double-check, auto-apply, Slack/Notion notifications).
  - **Round 4 (`outcome`)**: Constructed a concrete edge-case stress scenario (`.env.example` and migration updated locally, not applied to prod) to force exact runtime behavior (`/dev/tty` `y/N` confirmation + non-TTY fail-closed).
  - **Round 5 (`success`) & Round 6 (`constraints` / Closure)**: Locked 3s/30s latency budgets and Decision Boundaries before crystallizing.
  - **Phase 5 Investigation & HTML**: Independently uncovered the Git `pre-push` `stdin` vs `/dev/tty` trap (`[from-research]`) and generated a `49,445`-byte single HTML report with 3 tailored SVGs.

### Trial 2 — Brownfield (`--standard --report` on `jobup`)
- **Prompt**: *"현재 저장소의 install.mjs 설치 검증과 에러 리포팅을 개선하고 싶어"*
- **Observed Behavior**:
  - **Phase 0 Preflight**: Read `scripts/install.mjs`, `tests/install.test.mjs`, and `INSTALL.md` before asking Round 1.
  - **Round 1 (`intent`) -> Round 2 (`scope`, `Contrarian`) -> Round 3 (`outcome`) -> Round 4 (`decision_boundaries`)**:
    - Challenged `--fix` auto-repair using real codebase behavior (install is already idempotent; `--fix` risks overwriting local edits) and exposed a real missing-files discrepancy (`spec-template.md`, `state-schema.md` omitted from `checkInstallation()`).
    - **Weakness observed (`followup_pressure`)**: Because dimension scores rose quickly (`70% -> 56% -> 35% -> 19%`), the agent rotated target dimensions every round (`intent -> scope -> outcome -> decision_boundaries`) with **zero** consecutive same-dimension follow-ups.
  - **Phase 5 Investigation & HTML**: Uncovered genuine defects in `scripts/install.mjs` (empty `--agent ""` returning `ok: true`, unknown flags silently ignored in `parseArgs`, `stderr` suppressed in `di.mjs config` check) and produced a `48,327`-byte single HTML report with 3 tailored SVGs.

---

## 4. Structural Gaps Identified & Resolved

Although `< 2` axes failed in live evaluation, inspection of `SKILL.md`, `di.mjs`, and `scripts/install.mjs` revealed structural watchpoints, which have now been resolved:

1. **Same-Seam Follow-up Enforcement (`followup_pressure`) — RESOLVED**:
   - `evaluateSession()` in [di.mjs](file:///Users/toon/orca/projects/jobup/skills/deep-interview/scripts/di.mjs) now emits `consecutive_same_dim_followups`, `followup_guard_triggered`, and `recommended_followup_dimension` whenever `>= 2` rounds rotate dimensions with zero consecutive follow-ups.
   - [SKILL.md](file:///Users/toon/orca/projects/jobup/skills/deep-interview/SKILL.md) explicitly requires honoring `followup_guard_triggered` before marking `pressure_pass_complete`.
2. **Blueprint vs `validate-report` Parity — RESOLVED**:
   - `validateReportFile()` in `di.mjs` now requires `>= 3` inline `<svg>` diagrams in baseline mode (matching [report-blueprint.md](file:///Users/toon/orca/projects/jobup/skills/deep-interview/references/report-blueprint.md#L59) and `report-shell.html`), and supports `--strict` (required in `SKILL.md` & `report-blueprint.md` before delivery) to reject leftover `{{...}}` placeholders, missing stepper/tap controls, missing `[from-*]` evidence tags, and missing mobile CSS safeguards.
3. **Self-Reporting Omission Risk — RESOLVED**:
   - [SKILL.md](file:///Users/toon/orca/projects/jobup/skills/deep-interview/SKILL.md) requires reporting any non-pass `weak_axes` verbatim when running `di.mjs audit`, and `di.mjs audit` supports `--fail-on-escalation` for automated CI gating.
4. **Trial 2 `install.mjs` Defects — RESOLVED**:
   - `checkInstallation()` in [install.mjs](file:///Users/toon/orca/projects/jobup/scripts/install.mjs) now verifies `spec-template.md` and `state-schema.md` (7 required files total), and `runInstall()` rejects empty `--agent ""` inputs rather than returning `ok: true`.
