# Platform Adapters (Claude Code / Antigravity & Gemini Desktop / OpenCode2 & Desktop / Codex / GPT Desktop)

Deep Interview is designed to run identically across **Claude Code**, **Antigravity / Gemini Desktop** *(Gemini CLI and Gemini Web are excluded)*, **OpenCode2 / OpenCode Desktop**, **Codex CLI & Codex Desktop**, and **ChatGPT Desktop (GPT Desktop)**. Use this adapter guide to map abstract interview operations onto the host agent's native tools.

---

## 1. Tool Mapping Matrix

| Capability | Claude Code (`CLI / Desktop / VS Code`) | Antigravity / Gemini Desktop (`CLI / IDE / Desktop GUI`) | OpenCode2 (`CLI / TUI / Desktop / Web / IDE`) | Codex (`Codex CLI / Codex Desktop`) | ChatGPT Desktop (`GPT Desktop` Skills / App) | Universal Fallback |
|---|---|---|---|---|---|---|
| **Structured Question (Bounded Choices)** | `AskUserQuestion` (`multiSelect: false\|true`, 1 question per call) | `ask_question` (`is_multi_select: false\|true`, 1 question per call) | Native `question` tool (1 question per call) | `request_user_input` when available (1 question per call); concise plain-text in Default mode | 1 concise plain-text question with crisp numbered/bulleted options | Exactly 1 concise plain-text question and wait for reply |
| **Open-Ended Socratic Probe** | Concise plain-text question (or `AskUserQuestion` with freeform option when helpful) | Concise plain-text question | Concise plain-text question (or `question` freeform) | Concise plain-text question | Concise plain-text question | Concise plain-text question |
| **Read-Only Codebase Inspection** | `Read`, `Glob`, `Grep`, or read-only `Explore` subagent | `read_file`, read-only `research` subagent, read-only shell commands | Native `read`, `glob`, `grep`, or `explore` subagent | Native read/search/shell read-only tools or read-only subagent | Work with Apps / attached workspace / MCP read-only tools (or prompt-safe user summary) | Standard read-only file/search tools |
| **External Research (`[from-research]`)** | `WebSearch` / `WebFetch` (when available) | `search_web` (when available) | Native web search / fetch (when permitted) | Native web search (when enabled) | Built-in web search (`[from-research]`) | State clearly when offline/web-disabled |
| **State & Math Helper** | `Bash`: `node <skill-dir>/scripts/di.mjs ...` | `run_command`: `node <skill-dir>/scripts/di.mjs ...` | `bash`: `node <skill-dir>/scripts/di.mjs ...` | Shell: `node <skill-dir>/scripts/di.mjs ...` | Plain-file JSON fallback (`references/state-schema.md`) or `di.mjs` when local shell/runtime is connected | Plain-file JSON fallback (`references/state-schema.md`) |
| **Plan Handoff** | Plan Mode / `/plan` | `/plan` | Plan agent (`Tab` / Plan mode) | Plan mode / collaboration plan workflow | Crystallized spec handoff (or switch to Codex Desktop / Codex CLI) | Write plan from `.deep-interview/specs/...` |
| **Parallel Execution Handoff** | Subagents / Agent Teams | `invoke_subagent` / `/teamwork` | Parallel subagents | Multi-agent / parallel subagent workers | Delegate via Codex Desktop / Codex CLI | Sequential execution from spec |

---

## 2. Choosing Question Format (CLI, Desktop & GUI Ergonomics)

Never flatten a Socratic interview into a leading multiple-choice quiz. Choose the questioning mode by what the round is probing:

### Use **Single-Select** (`multiSelect: false` / `is_multi_select: false`) when:
- Exactly one choice drives the next branch (mutually exclusive options).
- Examples:
  - Phase 5 handoff lane selection (`Deep Investigation → HTML Report`, `Plan`, `Implement`, `Parallel`, `Refine`, `Save Only`).
  - Brownfield confirmation between two concrete discovered patterns ("Follow `src/auth/session.ts` vs replace it").
  - Resolving a doc-vs-code terminology conflict ("Which meaning governs?").
- Keep options bounded (2–4 crisp choices) and place the recommended default first when appropriate.
- On surfaces without a structured single-select widget (e.g., Codex Default mode or ChatGPT Desktop chat), present the 2–4 options concisely in plain text and wait for the user's pick.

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

## 3. CLI, Desktop & GUI Surface Hygiene

- **Antigravity / Gemini Desktop (`CLI / IDE / Desktop GUI`)**:
  - In Antigravity CLI, do not mention desktop-only UI elements (such as a "Proceed" button or side panel).
  - In Antigravity IDE / Gemini Desktop GUI, provide clickable `file://` links for saved artifacts and HTML reports.
  - Scope note: Gemini Desktop maps to Antigravity / Gemini Desktop skill paths (`.agents/skills/deep-interview` and `~/.gemini/config/skills/deep-interview`); Gemini CLI and Gemini Web are excluded.
- **Claude Code (`CLI / Desktop / VS Code`)**:
  - Never batch multiple interview rounds into a single `AskUserQuestion` call's `questions[]` array—1 interview round = 1 question.
- **OpenCode2 (`CLI / TUI / Desktop / Web / IDE`)**:
  - OpenCode Desktop shares `.opencode/skills/deep-interview` (project) and `~/.config/opencode/skills/deep-interview` (global) with OpenCode CLI/TUI/Web/IDE.
  - Trigger manually via `@deep-interview` or the skill picker, and refresh/restart the Desktop session after installing so metadata reindexes cleanly.
  - Respect permission prompts cleanly; if the `question` tool is denied or unavailable in headless runs, fall back smoothly to a single plain-text question or surface a clear `blocked` state (`di.mjs close --outcome blocked`) rather than fabricating user answers.
- **Codex (`Codex CLI / Codex Desktop`)**:
  - Uses dedicated `.codex/skills/deep-interview` (project) and `~/.codex/skills/deep-interview` (global) paths (avoiding overlap with Antigravity's `.agents/skills/`), plus `.codex-plugin/plugin.json`.
  - Verify installation in CLI with `/skills`; invoke explicitly via `$deep-interview` (CLI) or `@deep-interview` / Skills sidebar (Codex Desktop).
  - If `request_user_input` is unavailable in Default execution mode, immediately fall back to 1 concise plain-text question without stalling or switching modes unexpectedly.
- **ChatGPT Desktop (`GPT Desktop` Skills / App)**:
  - Install by uploading the `skills/deep-interview` folder or `.zip` bundle in the **Skills / Plugins** sidebar (note that cloud workspace skills do not auto-sync with local `.codex/skills/`).
  - When a local repository or Node.js shell is connected (e.g., Work with Apps, MCP, or Codex Desktop), use `di.mjs` and write `.deep-interview/` artifacts directly; otherwise apply the plain-file JSON fallback from [state-schema.md](./state-schema.md) and deliver the crystallized spec + single-file HTML report cleanly as chat/downloadable artifacts.
- **HTML Report Delivery (CLI, Desktop & GUI)**:
  - After `di.mjs validate-report` passes, report the exact path (`.deep-interview/reports/deep-interview-{slug}.html`) and a one-line command to open it locally (`open <path>` on macOS, `xdg-open <path>` on Linux, `start <path>` on Windows) alongside a clickable `file://` link for Desktop/GUI environments.
