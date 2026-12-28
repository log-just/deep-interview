---
name: deep-interview
description: >-
  Intent-first Socratic deep interview with mathematical ambiguity gating, brownfield
  grounding, and an integrated Deep Investigation to mobile-first animated-diagram
  single-HTML report pipeline. Use when a request is broad, ambiguous, or missing concrete
  acceptance criteria, or when the user says "deep interview", "interview me",
  "ask me everything", "don't assume", or "ouroboros".
argument-hint: "[--quick|--standard|--deep] [--report] <idea or vague description>"
---

# Deep Interview

<Purpose>
Deep Interview is an intent-first Socratic clarification loop executed before planning or implementation. It turns vague ideas into execution-ready specifications by probing why the user wants a change, how far it should go, what must stay out of scope, and what the agent may decide without confirmation. Once crystallized, its primary downstream workflow runs a deep investigation grounded in the interview artifacts and synthesizes a mobile-first, animated-diagram single-file HTML report.
</Purpose>

<Language_Rule>
Conduct the entire interview, write all artifacts (context snapshot, transcript summary, spec), and author the HTML investigation report in the **user's language**, while preserving canonical metadata labels (`[from-code][auto-confirmed]`, `[from-code]`, `[from-research]`, `[from-user]`) and file paths under `.deep-interview/`.
</Language_Rule>

<Use_When>
- The request is broad, ambiguous, or missing concrete acceptance criteria
- The user says "deep interview", "interview me", "ask me everything", "don't assume", or "ouroboros"
- The user wants to prevent misaligned implementation from underspecified requirements
- The user wants a deep, diagram-driven investigation report after clarifying requirements
</Use_When>

<Do_Not_Use_When>
- The request already has concrete file/symbol targets and unambiguous acceptance criteria
- The user explicitly asks to skip interviewing and implement immediately
- A complete, approved specification or PRD already exists and execution should start directly
</Do_Not_Use_When>

<Depth_Profiles>
- **Quick (`--quick`)**: fast pre-spec pass; target threshold `<= 0.30`; max rounds `5`
- **Standard (`--standard`, default)**: full requirement interview; target threshold `<= 0.20`; max rounds `12`
- **Deep (`--deep`)**: high-rigor exploration; target threshold `<= 0.15`; max rounds `20`

`max_rounds` is a **hard cap, not a target or quota**. Do not continue only to reach a numbered round count. Extra Socratic rigor does not override the active threshold unless the profile or config changes.

<Mode_Flags>
- **`--report`**: after Phases 0–4 pass readiness gates and crystallize `.deep-interview/{context,interviews,specs}/`, automatically proceed into Phase 5 Option 1 (Deep Investigation → Single Animated HTML Report) without asking for an intermediate handoff selection.
</Mode_Flags>
</Depth_Profiles>

<Execution_Policy>
- **One question per round**: ask exactly ONE focused question per round; never batch multiple interview rounds into a single multi-question form.
- **Intent before implementation**: clarify why, desired outcome, scope, non-goals, and decision boundaries before implementation detail.
- **Weakest-dimension targeting**: after applying stage priority, target the lowest-scoring active clarity dimension.
- **Every answer is a claim to pressure-test**: before moving on, normally demand evidence or concrete examples, expose a hidden assumption, force a boundary or tradeoff, or reframe symptom vs root cause.
- **Depth over premature breadth**: do not rotate to a new clarity dimension just for coverage while the current answer is still vague; stay on the same thread until one layer deeper, one assumption clearer, or one boundary tighter. Even in fast-converging brownfield interviews, honor `followup_guard_triggered` from `di.mjs` (`recommended_followup_dimension`) and complete at least one consecutive same-dimension follow-up before setting `pressure_pass_complete`.
- **Mandatory pressure pass**: before crystallizing, revisit at least one earlier answer with a deeper evidence-, assumption-, or tradeoff-focused follow-up.
- **Preflight first**: always run Phase 0 Preflight Context Intake before asking the first interview question.
- **Brownfield doc/context grounding**: before user-facing questions on an existing repo, inspect applicable repo instructions and docs (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README*`, relevant `docs/` contracts/plans/ADRs, existing `.deep-interview/context/` snapshots, and local glossaries such as `CONTEXT.md` or `CONTEXT-MAP.md`).
- **Evidence, not silent authority**: treat repo wording as evidence, not silent authority. If a user term is fuzzy, overloaded, or conflicts with docs/code, cite both sources and ask which meaning governs. If docs and code disagree, name both and ask the user instead of choosing silently.
- **Scenario-based edge-case grilling**: when relationships, boundaries, or handoffs remain unclear, invent one concrete stress scenario and ask one focused question about the expected outcome.
- **Opt-in durable docs**: durable repo docs, glossaries, or ADR updates are opt-in and public-safe only. Recommend them in the spec/report, never dump private transcripts into public repo docs automatically.
- **Oversized initial-context blocking gate**: if initial input or loaded context is oversized for safe prompt use, do NOT paste or forward the raw payload. The first round must request a concise prompt-safe summary preserving goals, constraints, success criteria, non-goals, decision boundaries, and references to full source documents. Wait for that summary before scoring ambiguity, crystallizing artifacts, or handing off.
- **Prompt-budget hygiene**: keep retained history within a safe prompt budget by summarizing older rounds while preserving newest and highest-signal answers.
- **Reduce user effort**: never ask the user for codebase facts you can inspect directly using native read-only tools or a read-only explore/research subagent. For brownfield work, prefer evidence-backed confirmation questions ("I found X in Y. Should this change follow that pattern or replace it?").
- **Ouroboros fact-vs-judgment routing**: before asking a user-facing round, classify whether the needed information is a discoverable fact, a fact needing confirmation, or a human judgment:
  - `[from-code][auto-confirmed]` — exact, high-confidence descriptive facts from manifests, configs, or direct source code, with no prescription attached. Record via `di.mjs record-fact --source from-code-auto`; do **not** ask the user and do **not** increment the user-facing round counter.
  - `[from-code]` — inferred, pattern-based, or medium-confidence codebase findings that require a confirmation-style user-facing round before being treated as settled.
  - `[from-research]` — externally sourced facts (official docs, API limits, version behavior) gathered via web search/fetch when available; facts only, never decisions.
  - `[from-user]` — goals, preferences, business logic, scope, non-goals, acceptance criteria, tradeoffs, and any decision-bearing interpretation.
- **Auto-confirm descriptive facts only**: if a finding implies what the feature should do, which pattern to follow, which tradeoff to accept, or what stays in/out of scope, route the decision-bearing question to the user as `[from-user]`.
- **Dialectic Rhythm Guard**: track consecutive non-user fact discoveries and confirmation-style answers (`[from-code][auto-confirmed]`, `[from-code]`, `[from-research]`). After **3 consecutive** non-user/confirmation turns, the next material user-facing round MUST solicit direct human judgment (`[from-user]`) unless the closure audit says the interview is ready to crystallize.
- **Surface-aware questioning (CLI, Desktop & GUI)**: read [references/platform-adapters.md](./references/platform-adapters.md) and use the host platform's native structured question tool (`AskUserQuestion` in Claude Code, `ask_question` in Antigravity / Gemini Desktop, `question` in OpenCode2 / OpenCode Desktop, `request_user_input` when available in Codex CLI / Codex Desktop) for bounded choices, or exactly one concise plain-text question for open-ended Socratic probing, ChatGPT Desktop, and fallback surfaces.
- **Single-writer deterministic state**: persist state and compute scores via `node <skill-dir>/scripts/di.mjs` whenever Node.js (>= 18) is available. If Node.js is unavailable, follow the plain-file JSON fallback in [references/state-schema.md](./references/state-schema.md).
- **Stop when clear**: once ambiguity is at or below threshold, stop ordinary questioning and run the practical closure audit. Crystallize when readiness gates pass; otherwise ask only a final closure question naming the unmet gate.
- **No direct implementation**: Deep Interview is strictly a requirements and investigation mode. Never modify application source code inside this skill.
</Execution_Policy>

<Steps>

## Phase 0: Preflight Context Intake

1. Parse arguments (`--quick|--standard|--deep`, `--report`, and the user's idea) and derive a short slug.
2. Check `.deep-interview/context/{slug}-*.md` for an existing snapshot to resume/reuse.
3. Check whether the initial input or loaded context is oversized. If oversized, mark `oversized_summary_status: "needed"` (`di.mjs set-gate --oversized-summary needed`) and make Round 1 a blocking summary request before any scoring.
4. For brownfield tasks, inspect nearby authoritative repo docs and rules before the first user-facing question:
   - governing `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`
   - `README*` and relevant `docs/` contracts, plans, and ADRs
   - existing `.deep-interview/context/` or `.deep-interview/specs/` artifacts
   - local glossaries such as `CONTEXT.md` or `CONTEXT-MAP.md`
5. Record exact, high-confidence descriptive codebase facts with `[from-code][auto-confirmed]`.
6. Write the preflight context snapshot to `.deep-interview/context/{slug}-{timestamp}.md` (UTC `YYYYMMDDTHHMMSSZ`) using [references/spec-template.md](./references/spec-template.md).

## Phase 1: Initialize

1. Detect **brownfield** (existing codebase target) vs **greenfield** using native read-only repo inspection (or a read-only explore/research subagent).
2. Resolve config overrides (`.deep-interview/config.json` → `~/.config/deep-interview/config.json` → defaults) and initialize state:
   ```bash
   node <skill-dir>/scripts/di.mjs init \
     --idea "<user idea>" \
     --profile <quick|standard|deep> \
     --type <greenfield|brownfield> \
     --slug <slug> [--report]
   ```
   (Fallback without Node.js: see [references/state-schema.md](./references/state-schema.md).)
3. Announce kickoff with active profile, ambiguity threshold, max rounds (cap), context type, and initial ambiguity (`100%`).

## Phase 2: Socratic Interview Loop

Repeat until `ambiguity <= threshold` (or all active dimensions `>= 0.90`), all readiness gates pass, the user exits with warning, or `max_rounds` is reached. Below threshold, do not open a new ordinary interview branch.

### 2a) Generate Next Question
- If `oversized_summary_status === "needed"`, ask ONLY for the prompt-safe initial-context summary. Do not score ambiguity or advance until recorded.
- Target the lowest-scoring dimension while respecting **Stage Priority**:
  - **Stage 1 — Intent-first**: `intent`, `outcome`, `scope` (+ mandatory `Non-goals` & `Decision Boundaries`)
  - **Stage 2 — Feasibility**: `constraints`, `success`
  - **Stage 3 — Brownfield grounding**: `context` (brownfield only)
- Apply the **6-step Follow-up Pressure Ladder**:
  1. Demand a concrete example, counterexample, or evidence signal behind the latest claim.
  2. Probe the hidden assumption, dependency, or belief making the claim true.
  3. Force a boundary or tradeoff: what will you explicitly NOT do, defer, or reject?
  4. Challenge fuzzy or conflicting terms against repo docs and current code behavior.
  5. Stress-test an ambiguous boundary with one concrete edge-case scenario.
  6. If the answer still describes symptoms, reframe toward essence / root cause before moving on.
- Maintain a **Breadth Ledger** (scope, constraints, outputs, verification, brownfield integration, user-mentioned deliverables) as a guard—not a forced rotation rule. Stay deep on the current thread until pressure-tested, then zoom out only when another material track remains unresolved.
- Maintain a **Docs/Terminology Ledger** for brownfield interviews (inspected doc paths, canonical repo terms, conflicting user terms, doc/code mismatches, opt-in durable doc follow-ups).

### 2b) Ask the Question (CLI & GUI Surface-Aware)
Follow [references/platform-adapters.md](./references/platform-adapters.md) to pick the right mode (single-select vs multi-select vs open-ended plain text) and native tool (`AskUserQuestion` / `ask_question` / `question` / plain text). Always prefix the visible prompt with:

```text
Round {n} | Target: {weakest_dimension} | Ambiguity: {score}%

{question}
```

### 2c) Score Ambiguity & Check Readiness Gates
Score each active dimension in `[0.0, 1.0]` with brief justification + remaining gap.

- **Greenfield**: `ambiguity = 1 - (intent × 0.30 + outcome × 0.25 + scope × 0.20 + constraints × 0.15 + success × 0.10)`
- **Brownfield**: `ambiguity = 1 - (intent × 0.25 + outcome × 0.20 + scope × 0.20 + constraints × 0.15 + success × 0.10 + context × 0.10)`

Persist and compute deterministically via:
```bash
node <skill-dir>/scripts/di.mjs record-round --input '<json>'
```

**Mandatory Readiness Gates** (all 4 must pass before crystallization):
1. `Non-goals` are explicit.
2. `Decision Boundaries` (what the agent may decide autonomously vs escalate) are explicit.
3. **Pressure pass** is complete (at least one earlier answer revisited with an evidence, assumption, or tradeoff follow-up).
4. **Practical closure audit** passes (another question would materially change execution, not merely polish wording or chase a narrow edge case).

**Strict Closure Rule**:
- When `ambiguity <= threshold` (or `<= 0.10`), stop ordinary questioning.
- If all readiness gates pass → crystallize immediately.
- If any gate is unresolved → ask ONLY a single final closure question naming the unmet gate.

### 2d) Report Progress & Controls
- After each round, display a concise weighted breakdown table, readiness-gate status, and next target dimension.
- If `di.mjs` reports `followup_guard_triggered: true` (zero consecutive same-dimension follow-ups so far), stay on `recommended_followup_dimension` for a deeper evidence/assumption/tradeoff follow-up rather than rotating every round.
- Do not offer early exit before Round 4 AND before at least one explicit assumption probe + persistent follow-up have occurred.
- Soft warning at profile midpoint (`3 / 6 / 10`).
- If ambiguity stalls within `±0.05` across 3 consecutive rounds, force **Ontologist** mode once.
- If user says stop/cancel/abort → run `di.mjs close --outcome aborted` and stop.

## Phase 3: Challenge Modes (Each Used At Most Once)

Normal escalation tools (tracked in `challenge_modes_used` to prevent repetition):
- **Contrarian** (round 2+ or immediately when an answer rests on an untested assumption): challenge core assumptions.
- **Terminologist** (brownfield, whenever a key term is fuzzy, overloaded, or conflicts with repo docs/code): force a canonical meaning against repo language.
- **Simplifier** (round 4+ or when scope expands faster than outcome clarity): probe minimal viable scope.
- **Ontologist** (round 5+ and ambiguity `> 0.25`, symptom-only answers, or 3-round stall): ask for essence-level reframing.

## Phase 4: Crystallize Interview Artifacts

When threshold + readiness gates pass (or early exit with warning / hard cap):
1. Write transcript summary to `.deep-interview/interviews/{slug}-{timestamp}.md`.
2. Write execution-ready specification to `.deep-interview/specs/deep-interview-{slug}.md` using [references/spec-template.md](./references/spec-template.md).
3. Preserve all evidence tags (`[from-code][auto-confirmed]`, `[from-code]`, `[from-research]`, `[from-user]`), exposed assumptions, pressure-pass findings, brownfield Docs/Terminology Ledger, edge-case scenarios, and any residual-risk warning.

## Phase 5: Deep Investigation & Execution Bridge

Treat `.deep-interview/specs/deep-interview-{slug}.md` (plus its context snapshot and transcript) as the single source of truth. Present the handoff options below using the platform's single-choice question tool (unless `--report` was specified, in which case enter Option 1 directly):

### 1. Deep Investigation → Single Animated HTML Report **(Recommended / Default)**
- **Purpose**: Turn the clarified interview artifacts into a deeply researched, mobile-first, animated-diagram single-file HTML report (`.deep-interview/reports/deep-interview-{slug}.html`) that makes the full system picture, evidence, tradeoffs, and roadmap immediately understandable on both smartphones and desktops.
- **Procedure**:
  1. Read [references/report-blueprint.md](./references/report-blueprint.md) and [templates/report-shell.html](./templates/report-shell.html).
  2. Conduct **artifact-grounded deep investigation** (read-only on project source code; parallel read-only subagents encouraged for large repos or external research):
     - **Brownfield**: trace real entrypoints, call paths, affected files/symbols, data/control flows, integration seams, doc/code mismatches, regression/migration risks, and concrete architectural tradeoffs.
     - **Greenfield**: evaluate competing architectural options, design concrete domain/system flows, run external official-docs / best-practice web research when available (`[from-research]` with citations), and define failure modes and a phased roadmap.
     - Trace every finding explicitly back to the interview's Intent, In-Scope, Non-Goals, Decision Boundaries, Assumptions, and Acceptance Criteria.
  3. Author `.deep-interview/reports/deep-interview-{slug}.html` as a **single HTML file** (online CDN fonts/icons allowed with system fallbacks; **zero** local sibling CSS/JS dependencies) anchored by **at least 3 responsive, interactive animated inline SVG diagrams** (animated flow pulses, Play/Pause/Prev/Next step controls, tap-to-inspect node detail panels, light/dark toggle, `prefers-reduced-motion` support, mobile `375px` readability).
  4. Deterministically validate the generated HTML before presenting it:
     ```bash
     node <skill-dir>/scripts/di.mjs validate-report --strict --file .deep-interview/reports/deep-interview-{slug}.html
     ```
     If any error is reported, fix the HTML and re-run until `valid: true`.
  5. Close session state via `di.mjs close --outcome crystallized --spec-path ... --transcript-path ... --report-path ...` (preserving `--residual-risk` if applicable) and share the clickable file paths. If `di.mjs audit` is run for QA verification, report any non-pass `weak_axes` verbatim in the final summary without omitting them.
  6. After delivering the report, offer optional next actions (Plan, Implement, Refine, or Done).

### 2. Plan / Architecture Review
- **Best When**: Requirements are solid and you want a formal architecture/implementation plan before writing code.
- **Action**: Hand off `.deep-interview/specs/deep-interview-{slug}.md` (and optional HTML report) to the host platform's native planning workflow (Claude Plan Mode, Antigravity / Gemini Desktop `/plan`, OpenCode Plan agent, or Codex Plan mode). Do not repeat requirement discovery.

### 3. Implement Directly
- **Best When**: Requirements and boundaries are crisp enough for immediate implementation.
- **Action**: Close deep-interview mode (`di.mjs close`) and begin execution using `.deep-interview/specs/deep-interview-{slug}.md` as binding constraints.

### 4. Parallel / Multi-Agent Execution
- **Best When**: The clarified scope spans multiple independent lanes or modules.
- **Action**: Close deep-interview mode and delegate parallel lanes using platform-native subagents/teams with `.deep-interview/specs/deep-interview-{slug}.md` as the shared contract.

### 5. Refine Further
- **Best When**: Residual ambiguity or risk warning feels too high.
- **Action**: Re-enter Phase 2 targeting the highest-leverage remaining uncertainty.

### 6. Save Artifacts Only
- **Best When**: You only want the crystallized spec/transcript/context saved for later use.
- **Action**: Close session state cleanly and summarize saved artifact paths.

**Residual-Risk Rule**: If the interview ended via early exit, hard-cap completion, or above-threshold proceed-with-warning, display a prominent residual-risk warning in both the spec/handoff and the top of the HTML report.

**IMPORTANT**: Never modify project application source code while `deep-interview` is active.

</Steps>

<Final_Checklist>
- [ ] Phase 0 context snapshot saved under `.deep-interview/context/{slug}-{timestamp}.md`
- [ ] Oversized initial context, if present, summarized before ambiguity scoring or handoff
- [ ] Ambiguity score and weighted breakdown shown each round
- [ ] Intent-first stage priority and weakest-dimension targeting enforced
- [ ] At least one explicit assumption probe and one persistent pressure-pass follow-up completed
- [ ] Challenge modes applied appropriately without repetition
- [ ] Facts routed before judgment (`[from-code][auto-confirmed]` did not consume user rounds; 3-turn Dialectic Rhythm Guard honored)
- [ ] Brownfield preflight inspected repo docs/rules/context and challenged conflicting terminology
- [ ] Transcript saved to `.deep-interview/interviews/{slug}-{timestamp}.md` and spec saved to `.deep-interview/specs/deep-interview-{slug}.md`
- [ ] Phase 5 handoff presented with Deep Investigation → Single Animated HTML Report as the recommended default (and `di.mjs validate-report --strict` passed if generated; any `di.mjs audit` `weak_axes` reported verbatim if audited)
- [ ] No direct application code edits performed inside deep-interview mode
</Final_Checklist>
