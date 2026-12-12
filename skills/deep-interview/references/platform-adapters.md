# Platform Adapters (Claude Code / Antigravity / OpenCode2 — CLI & GUI)

Deep Interview is designed to run identically across **Claude Code**, **Antigravity**, and **OpenCode2** on both **CLI** and **GUI** surfaces. Use this adapter guide to map abstract interview operations onto the host agent's native tools.

---

## 1. Tool Mapping Matrix

| Capability | Claude Code (CLI / Desktop / VS Code) | Antigravity (CLI / IDE GUI) | OpenCode2 (CLI / TUI / Web / IDE) | Universal Fallback |
|---|---|---|---|---|
| **Structured Question (Bounded Choices)** | `AskUserQuestion` (`multiSelect: false\|true`, 1 question per call) | `ask_question` (`is_multi_select: false\|true`, 1 question per call) | Native `question` tool (1 question per call) | Exactly 1 concise plain-text question and wait for reply |
| **Open-Ended Socratic Probe** | Concise plain-text question (or `AskUserQuestion` with freeform option when helpful) | Concise plain-text question | Concise plain-text question (or `question` freeform) | Concise plain-text question |
| **Read-Only Codebase Inspection** | `Read`, `Glob`, `Grep`, or read-only `Explore` subagent | `read_file`, read-only `research` subagent, read-only shell commands | Native `read`, `glob`, `grep`, or explore subagent | Standard read-only file/search tools |
| **External Research (`[from-research]`)** | `WebSearch` / `WebFetch` (when available) | `search_web` (when available) | Native web search / fetch (when permitted) | State clearly when offline/web-disabled |
| **State & Math Helper** | `Bash`: `node <skill-dir>/scripts/di.mjs ...` | `run_command`: `node <skill-dir>/scripts/di.mjs ...` | `bash`: `node <skill-dir>/scripts/di.mjs ...` | Plain-file JSON fallback (`references/state-schema.md`) |
| **Plan Handoff** | Plan Mode / `/plan` | `/plan` | Plan agent (`Tab` / Plan mode) | Write plan from `.deep-interview/specs/...` |
| **Parallel Execution Handoff** | Subagents / Agent Teams | `invoke_subagent` / `/teamwork` | Parallel subagents | Sequential execution from spec |

---

## 2. Choosing Question Format (CLI & GUI Ergonomics)

Never flatten a Socratic interview into a leading multiple-choice quiz. Choose the questioning mode by what the round is probing:

### Use **Single-Select** (`multiSelect: false` / `is_multi_select: false`) when:
- Exactly one choice drives the next branch (mutually exclusive options).
- Examples:
  - Phase 5 handoff lane selection (`Deep Investigation → HTML Report`, `Plan`, `Implement`, `Parallel`, `Refine`, `Save Only`).
  - Brownfield confirmation between two concrete discovered patterns ("Follow `src/auth/session.ts` vs replace it").
  - Resolving a doc-vs-code terminology conflict ("Which meaning governs?").
- Keep options bounded (2–4 crisp choices) and place the recommended default first when appropriate.

### Use **Multi-Select** (`multiSelect: true` / `is_multi_select: true`) when:
- Multiple coexisting items can all be true simultaneously without requiring immediate branching per item.
- Examples:
  - Selecting all explicit **Non-goals** for v1.
  - Selecting all **Constraints** or **Acceptance Checks** that must hold together.
- Do **not** hide a branching interview tree inside an overloaded multi-select prompt; if one chosen item immediately requires disambiguating others, ask a single-select or open-ended question instead.

### Use **Open-Ended Plain Text** (exactly ONE question, wait for reply) when:
- Probing root cause, motivation, hidden assumptions, or evidence (`Contrarian`, `Ontologist`, or Pressure Ladder steps 1–2) where predefined options would bias or lead the user.
- Asking for a prompt-safe summary of an oversized initial context.
- Running in a headless CLI, chat channel, or permission-restricted environment where structured question widgets are unavailable.

---

## 3. CLI vs GUI Surface Hygiene

- **Antigravity CLI**: Do not mention desktop-only UI elements (such as a "Proceed" button or side panel). Always provide clickable `file://` links for saved artifacts and HTML reports.
- **Claude Code CLI / Desktop / VS Code**: Never batch multiple interview rounds into a single `AskUserQuestion` call's `questions[]` array—1 interview round = 1 question.
- **OpenCode2 TUI / Web / IDE**: Respect permission prompts cleanly; if `question` tool is denied or unavailable in headless `opencode run`, fall back smoothly to a single plain-text question or surface a clear `blocked` state (`di.mjs close --outcome blocked`) rather than fabricating user answers.
- **HTML Report Delivery (CLI & GUI)**: After `di.mjs validate-report` passes, report the exact path (`.deep-interview/reports/deep-interview-{slug}.html`) and a one-line command to open it locally (`open <path>` on macOS, `xdg-open <path>` on Linux, `start <path>` on Windows) alongside a clickable file link for GUI environments.
