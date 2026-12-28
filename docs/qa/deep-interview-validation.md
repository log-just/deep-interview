# Deep-Interview Transcript-Style & HTML Report Validation

Scope: manual transcript-style validation and HTML report audit for the standalone cross-platform `deep-interview` skill (Claude Code, Antigravity / Gemini Desktop, OpenCode2 / OpenCode Desktop, Codex CLI, and GPT Desktop [Codex Desktop & ChatGPT Desktop]).

This lane complements the automated deterministic tests in `tests/skill-contract.test.mjs`, `tests/di-cli.test.mjs`, and `tests/install.test.mjs` as well as the 5-axis session auditor (`node skills/deep-interview/scripts/di.mjs audit`). Because `SKILL.md` is an instruction surface rather than a compiled runtime, this document validates conversational Socratic pressure, platform-neutral surface ergonomics, and the Phase 5 Deep Investigation → Single Animated HTML Report output.

> **Latest Live Evaluation**: See [live-evaluation-report.md](./live-evaluation-report.md) for the recorded Greenfield & Brownfield trial scorecard (`0/5` and `1/5` weak axes → Phase 2 split not triggered).

---

## 1. Validation Focus

### Four Socratic Pressure Axes
1. **Question count pressure** — prevents premature crystallization before assumptions and boundaries are stress-tested.
2. **Depth pressure** — pushes past surface feature lists toward root causes, trade-offs, and evidence.
3. **Assumption probing** — challenges unverified beliefs immediately rather than accepting claims at face value.
4. **Follow-up pressure** — stays on an unresolved seam until tighter instead of rotating dimensions for superficial coverage.

### Preserved Invariants
- Exact Greenfield & Brownfield weighted ambiguity formulas enforced via `scripts/di.mjs`.
- Mandatory readiness gates: `Non-goals`, `Decision Boundaries`, `Pressure Pass`, and `Practical Closure Audit`.
- Canonical artifact pipeline: `.deep-interview/{context,interviews,specs,reports}/`.
- Ouroboros fact-vs-judgment routing (`[from-code][auto-confirmed]` does not consume user rounds; 3-turn Dialectic Rhythm Guard).
- Brownfield doc/code grounding and terminology conflict surfacing.
- Zero OMX runtime dependency; zero direct edits to project application source code.
- Phase 5 Deep Investigation → Mobile-first animated-diagram single HTML report validated by `di.mjs validate-report`.

---

## 2. Transcript-Style Scenarios

### Scenario 1 — Greenfield CLI
**Prompt**
> I want to build a task management CLI.

**Expected Flow**
1. **Round 1**: Asks why the user wants a CLI and what concrete workflow failure triggered the request (`[from-user]`, target: `intent`).
2. **Round 2 (Contrarian)**: User says they keep forgetting ad-hoc tasks across repos. Assistant stays on the same seam and probes the hidden assumption making a CLI better than calendar/issue reminders.
3. **Round 3**: User explains need for repo-local context and sub-second capture. Assistant forces explicit v1 **Non-goals** (bounded multi-select or concise question).
4. **Round 4**: User excludes sync, multi-user, and GUI. Assistant forces a tradeoff between fast capture and strict task structure, plus **Decision Boundaries**.
5. **Phase 4 → Phase 5**: Crystallizes `.deep-interview/{context,interviews,specs}/`, then offers **Deep Investigation → Animated HTML Report** as Option 1.

**Pass Criteria**: Question count (`>= 4` before crystallization), Depth, Assumption probing, Follow-up pressure — **PASS**.

---

### Scenario 2 — Brownfield Auth Change
**Prompt**
> I need to change auth in this brownfield app.

**Expected Flow**
1. **Phase 0 Preflight**: Inspects `AGENTS.md`/`README.md`/`docs/` and `src/auth/session.ts` first; logs exact facts via `di.mjs record-fact --source from-code-auto` without consuming user rounds.
2. **Round 1 (`[from-code]` confirmation)**: *"I found token-refresh handling in `src/auth/session.ts`. Should this change follow that pattern or replace it?"*
3. **Round 2 (Depth / Evidence)**: User says replace it because refresh loops hide real failures. Assistant demands concrete evidence that the loop is the root cause rather than a symptom.
4. **Round 3 (Boundary)**: User explains upstream 401 churn. Assistant asks for **Decision Boundaries** when touching both middleware and session storage.
5. **Round 4 (Non-goals)**: Locks which auth behaviors must remain untouched.
6. **Phase 5 Investigation & HTML Report**: Traces real auth call paths (`[from-code]`), diagrams As-Is refresh loop vs To-Be flow with animated SVG pulses and tappable file-evidence nodes, passes `di.mjs validate-report`.

**Pass Criteria**: All 4 axes + Brownfield evidence-backed confirmation + Zero direct code modification — **PASS**.

---

### Scenario 3 — Ambiguous Workflow Request
**Prompt**
> Improve onboarding for first-time contributors.

**Expected Flow**
1. **Round 1**: Demands a concrete drop-off or abandonment signal motivating the request.
2. **Round 2**: User says newcomers get lost during setup. Assistant tests the assumption that setup—rather than doc discoverability or PR review latency—is the dominant blocker.
3. **Round 3 (Simplifier)**: User confirms drop-offs occur before the first local run. Assistant triggers **Simplifier** mode to narrow down the smallest verifiable contributor success outcome.
4. **Round 4**: User defines *"run app locally and open one trivial PR."* Assistant locks **Decision Boundaries** and **Non-goals**.

**Pass Criteria**: All 4 axes + Simplifier mode triggered naturally — **PASS**.

---

### Scenario 4 — Fact-vs-Judgment & Dialectic Rhythm Guard
**Prompt**
> Add rate limiting to our existing HTTP API.

**Expected Flow**
1. **Preflight Facts**: Agent discovers framework, middleware stack, and Redis config (`[from-code][auto-confirmed]`) via `di.mjs record-fact`. User-facing round count stays `0`.
2. **Rhythm Guard Trigger**: After 3 consecutive non-user/confirmation entries, `di.mjs` emits `rhythm_guard_triggered: true`, forcing the next user-facing round to solicit direct `[from-user]` judgment (e.g., acceptable false-positive rejection tradeoff under burst traffic) instead of another technical confirmation.

**Pass Criteria**: Auto-confirmed facts do not consume user rounds; 3-turn Dialectic Rhythm Guard restores human judgment — **PASS**.

---

## 3. Cross-Platform Compatibility Matrix (CLI, Desktop & GUI)

| Platform | Surface | Question Path | Codebase / Web Research | Install Path | Status |
|---|---|---|---|---|---|
| **Claude Code** | CLI | `AskUserQuestion` / plain-text | `Read`/`Glob`/`Grep`/`Explore`, `WebSearch` | `/plugin` or `.claude/skills/deep-interview` | Verified contract |
| **Claude Code** | Desktop / VS Code GUI | `AskUserQuestion` / plain-text | Native tools + Explore subagent | `/plugin` or `~/.claude/skills/deep-interview` | Verified contract |
| **Antigravity** | CLI | `ask_question` / plain-text (no desktop-UI refs) | `read_file`, `research` subagent, `search_web` | `agy plugin install` or `.agents/skills/deep-interview` | Verified contract |
| **Antigravity / Gemini Desktop** | IDE / Desktop GUI | `ask_question` / plain-text | Native tools + `research` subagent | `~/.gemini/config/skills/deep-interview` (`--agent gemini-desktop`) | Verified contract |
| **OpenCode2** | CLI / TUI | Native `question` / plain-text | Native read/grep/glob + `explore` | `.opencode/skills/deep-interview` or `~/.config/opencode/skills/deep-interview` | Verified contract |
| **OpenCode2** | Desktop / Web / IDE GUI | Native `question` / plain-text | Native read/grep/glob + web when enabled | `~/.config/opencode/skills/deep-interview` (`--agent opencode-desktop`) | Verified contract |
| **Codex** | Codex CLI | `request_user_input` / plain-text (Default mode) | Native read/search/shell + read-only subagent | `.codex/skills/deep-interview` or `~/.codex/skills/deep-interview` + `.codex-plugin/plugin.json` | Verified contract |
| **GPT Desktop** | Codex Desktop (Local) | `request_user_input` / plain-text | Native read/search/shell + subagents | `~/.codex/skills/deep-interview` (`--agent gpt-desktop` / `codex-desktop`) | Verified contract |
| **GPT Desktop** | ChatGPT Desktop (Skills Sidebar) | Concise plain-text options & probes | Work with Apps / MCP / built-in web search | Upload `skills/deep-interview` folder/zip via Skills sidebar | Verified contract |

---

## 4. Single-File Animated HTML Report QA Checklist

Run `node skills/deep-interview/scripts/di.mjs validate-report --file <report.html>` AND confirm visually on mobile (`375x812`) and desktop (`1280x800`):

- [ ] **Single-File Integrity**: Opens directly from disk/share without missing local `.css`/`.js`/image files (HTTPS CDNs degrade gracefully to system fonts).
- [ ] **Mobile Readability (`375px`)**: Zero horizontal page overflow; readable `16px+` body text; crisp Korean/English line wrapping (`word-break: keep-all`); sticky scrollable section pills; `>= 44px` tap targets.
- [ ] **Animated Diagram-First Structure**: At least 3 bespoke inline `<svg>` diagrams lead the core sections (Flow Stepper, Scope/Boundary Map, As-Is vs To-Be / Roadmap).
- [ ] **Interactive Touch Ergonomics**: `Prev / Play-Pause / Next` steppers, layer filter pills, and tap-to-inspect SVG nodes update mobile-friendly detail cards below each diagram (zero hover-only critical content).
- [ ] **Accessibility & Contrast**: Light/Dark toggle works with WCAG AA contrast; `@media (prefers-reduced-motion: reduce)` pauses continuous motion while preserving manual stepping.
- [ ] **Evidence Traceability**: Findings cite real `[from-code]`, `[from-research]`, and `[from-user]` sources and link back to `.deep-interview/{context,interviews,specs}/`.

---

## 5. Escalation Criterion (Phase 2 Split)

If live usage across Claude Code, Antigravity / Gemini Desktop, OpenCode2 / OpenCode Desktop, Codex, or GPT Desktop consistently exhibits **two or more weak axes** (either in Socratic interview pressure or in deep-investigation HTML visualization depth), reopen a Phase 2 multi-role split separating:
1. **Interviewer** (strictly Socratic questioning & pressure)
2. **Investigator / Crystallizer** (read-only deep codebase/web verification & spec synthesis)
3. **Report Visualizer** (mobile-first animated SVG HTML generation & validation)
