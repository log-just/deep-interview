# Deep Investigation & Single-File Animated HTML Report Blueprint

This blueprint governs **Phase 5 Option 1 (Recommended / Default)** and `--report` runs. Its goal is to turn the crystallized interview artifacts (`.deep-interview/{context,interviews,specs}/`) into a deeply researched, **mobile-first, animated-diagram single-file HTML report** at `.deep-interview/reports/deep-interview-{slug}.html`.

---

## Part A: Artifact-Grounded Deep Investigation Protocol

Before writing a single line of HTML, investigate deeply using the 3 interview artifacts as your binding research brief. **Stay strictly read-only on project application code.**

### 1. Investigation Inputs
Read all three crystallized artifacts:
- `.deep-interview/context/{slug}-{timestamp}.md`
- `.deep-interview/interviews/{slug}-{timestamp}.md`
- `.deep-interview/specs/deep-interview-{slug}.md`

### 2. Investigation Tracks (Parallelize via Read-Only Subagents When Available)
- **Brownfield Codebase Deep Dive** (when applicable):
  - Trace actual entrypoints, module boundaries, data structures, and control/state flows (`path:line` evidence).
  - Identify exact files/symbols impacted, implicit coupling, edge cases, and doc-vs-code discrepancies.
  - Validate or falsify assumptions surfaced during the interview against actual source code.
- **Greenfield / Architecture & External Best-Practice Research** (when web search/fetch is available):
  - Compare 2–3 concrete architectural or strategic approaches against the user's Constraints and Non-Goals.
  - Gather authoritative external documentation, version constraints, or domain benchmarks (`[from-research]` with explicit source URLs).
  - If web tools are unavailable, state clearly that external research was offline and rely on codebase + first-principles analysis.
- **Synthesis & Traceability**:
  - Map every major conclusion directly back to the spec's **Intent**, **In-Scope**, **Non-Goals**, **Decision Boundaries**, and **Acceptance Criteria**.
  - Tag claims consistently: `[from-code]`, `[from-research]`, `[from-user]`, `[inference]`.

---

## Part B: Mobile-First Single-File HTML Report Specification

Start from [templates/report-shell.html](../templates/report-shell.html) and customize every section, diagram, node payload, and step narrative to fit the actual investigation. Never leave placeholder copy.

### 1. Hard Technical Requirements (Verified by `di.mjs validate-report`)
- **Single `.html` file**: All custom CSS, Vanilla JS, and SVG diagrams MUST be inline in one file. **Never** link relative local files (`./style.css`, `./app.js`, `./img.png`).
- **CDN Policy**: Online HTTPS CDNs are allowed (e.g., `Pretendard Variable`, `Inter`, `JetBrains Mono` web fonts) and MUST always specify graceful system font fallbacks (`-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`).
- **Mobile Viewport**: `<meta name="viewport" content="width=device-width, initial-scale=1.0">` is mandatory.
- **Zero Horizontal Page Overflow**: Design mobile-first (`360px`–`430px` smartphone width first, scaling up cleanly to desktop `>= 1024px`). Keep root overflow contained; only individual wide tables/canvases may scroll horizontally if strictly necessary, with a visible scroll hint.
- **Motion Accessibility**: Include `@media (prefers-reduced-motion: reduce)` to disable continuous looping animations while preserving all interactive step controls and node inspection.

### 2. Mobile Readability & Editorial Craft
- **Typography**:
  - Body text `16px–17px`, line-height `1.7`, prose max-width `68ch`.
  - Apply `word-break: keep-all; overflow-wrap: anywhere;` so Korean and mixed English/code text wrap cleanly on narrow phone screens without ugly mid-word breaks.
- **Color & Contrast**:
  - Support both **Light Mode** (warm paper background `#f8f7f4`, crisp ink `#16181d`) and **Dark Mode** (`#0f1218` surface, `#e9edf5` ink) via `prefers-color-scheme` + an accessible top-bar toggle button.
  - Maintain WCAG AA contrast (`>= 4.5:1` for text, `>= 3:1` for diagram strokes/badges).
  - Use semantic accent colors consistently: Primary Flow (blue/indigo), Verified/In-Scope (emerald), Boundary/Warning (amber), Excluded/Risk (rose).
- **Navigation & Touch Ergonomics**:
  - Sticky compact header with report title + theme toggle + horizontally scrollable section pill bar on mobile.
  - Minimum `44x44px` tap targets on all buttons, pills, and diagram step controls.
  - **No hover-only information**: every diagram node MUST work on mobile tap/click and update a dedicated, legible detail panel directly beneath the SVG.

### 3. Animated Diagram-First Storytelling (Core Requirement)
**Lead every major section with an animated inline SVG diagram, then follow with brief, high-signal explanation cards.** Avoid dense walls of text.

Include **at least 3 bespoke interactive animated SVG diagrams** tailored to the investigation:

1. **Diagram 1 — System / Domain Flow & Architecture (Animated Stepper)**
   - Visualizes the core end-to-end architecture, data/control flow, or problem-to-solution mechanism uncovered by deep investigation.
   - **Animations**: animated dashed flow edges (`stroke-dashoffset`), traveling signal pulse along the active path, active-node halo pulse, smooth opacity/emphasis transitions per step.
   - **Controls**: `Prev`, `Play / Pause`, `Next`, step counter (`Step 1 / N`), and tappable SVG nodes that populate a mobile-readable detail card below the diagram (showing file paths, evidence tags, and why it matters).
   - **Mobile SVG geometry**: design clean, uncluttered `viewBox` proportions with large labels (`font-size >= 13px`), vertical (`TD`) or compact 2-column stacked layouts so labels stay sharp on `375px` phone screens without squinting.

2. **Diagram 2 — Scope, Non-Goals & Decision Boundaries Map (Interactive Filter)**
   - Visually separates **In-Scope Core**, **Explicit Non-Goals (Out of Scope)**, and **Decision Boundaries** (Agent-Autonomous vs Requires Human Approval).
   - **Animations & Controls**: interactive filter pills (`All` / `In-Scope` / `Non-Goals` / `Approval Gates`) smoothly highlighting the active layer with animated boundary strokes and updating summary bullets below.

3. **Diagram 3 — Tradeoff / As-Is vs To-Be / Phased Roadmap (Interactive State Toggle or Timeline)**
   - Either toggles smoothly between **Current (As-Is) vs Target (To-Be)** / **Option A vs Option B** OR animates a **Phased Execution Roadmap** showing milestones, risk checkpoints, and testable acceptance criteria.
   - **Animations & Controls**: toggle/phase buttons animating node states, risk badges, and path highlights.

### 4. Recommended Report Section Order
1. **Executive Hero**: Report title, project type badge (`Brownfield`/`Greenfield`), animated ambiguity reduction bar (`100% → X%`), and 3–4 scannable key takeaway cards. *(If residual risk exists from early exit / hard cap, show a prominent warning banner here.)*
2. **Section 1 — Intent Clarity & Assumptions Exposed**: Compact visual timeline/cards showing how Socratic pressure refined the initial idea and what hidden assumptions were resolved.
3. **Section 2 — Deep Investigation: Architecture & Animated Flow** *(Diagram 1 + evidence cards citing real files/URLs)*.
4. **Section 3 — Scope & Decision Boundaries** *(Diagram 2 + explicit autonomous vs approval-required matrix)*.
5. **Section 4 — Tradeoffs, Risks & Execution Roadmap** *(Diagram 3 + risk mitigation table + testable acceptance criteria checklist)*.
6. **Section 5 — Collapsible Traceability Appendix** (`<details>` accordions for mobile cleanliness): Docs/Terminology Ledger, full Evidence Sources (`[from-code]` / `[from-research]` / `[from-user]`), opt-in durable doc recommendations, and references to `.deep-interview/{context,interviews,specs}/`.

---

## Part C: Mandatory Pre-Delivery Validation

Always run:
```bash
node <skill-dir>/scripts/di.mjs validate-report --strict --file .deep-interview/reports/deep-interview-{slug}.html
```
Fix every reported error before presenting the report to the user.
