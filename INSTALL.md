# Installation & Operations Guide (EN / KO)

`log-just/deep-interview` supports **Claude Code**, **Antigravity / Gemini Desktop** *(Gemini CLI & Gemini Web excluded)*, **OpenCode2 / OpenCode Desktop**, **Codex CLI**, and **GPT Desktop** (**Codex Desktop** & **ChatGPT Desktop**) across **CLI, Desktop, and GUI** environments.

---

## 0. Agent-Driven Installation (Fastest for CLI, Desktop & GUI)

If you prefer not to run manual shell commands—especially in **Claude Desktop**, **Antigravity / Gemini Desktop**, **OpenCode Desktop**, **Codex Desktop**, or **ChatGPT Desktop**—send this prompt to your agent:

- **English**:
  > Clone or read `https://github.com/log-just/deep-interview`, install the `deep-interview` skill for this agent (`global` or current project), and run `scripts/install.mjs --check` to verify it.
- **한국어**:
  > `https://github.com/log-just/deep-interview` 저장소를 이용해 현재 에이전트 환경에 `deep-interview` 스킬을 설치(전역 또는 현재 프로젝트)하고 `--check`로 검증해줘.

---

## 1. Claude Code (CLI, Desktop App & VS Code Extension)

### Method A — Native Plugin Marketplace (Recommended for CLI & GUI)
Send these two slash commands in order (works identically in Claude Code CLI, Claude Desktop Code tab, and VS Code):

```text
/plugin marketplace add log-just/deep-interview
```
```text
/plugin install deep-interview@deep-interview
```

*(In Claude Desktop GUI, you can also open **Plugins → Add plugin** after adding the marketplace.)*

### Method B — `skills.sh` CLI
```bash
# Project-local (.claude/skills/deep-interview)
npx skills add log-just/deep-interview --skill deep-interview --agent claude-code

# Global (~/.claude/skills/deep-interview)
npx skills add log-just/deep-interview --skill deep-interview --agent claude-code -g
```

### Method C — Zero-Dependency Installer Script
```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview
node /tmp/deep-interview/scripts/install.mjs --agent claude --scope global
node /tmp/deep-interview/scripts/install.mjs --agent claude --scope global --check
```

---

## 2. Antigravity & Gemini Desktop (CLI & Desktop IDE GUI)

> **Scope Note**: Here **Gemini Desktop** refers to the **Gemini / Antigravity Desktop** runtime (excluding Gemini CLI and Gemini Web). It shares Antigravity's project (`.agents/skills/deep-interview`) and global (`~/.gemini/config/skills/deep-interview`) skill directories.

### Method A — Native Antigravity Plugin (CLI)
```bash
agy plugin install https://github.com/log-just/deep-interview
```

### Method B — Zero-Dependency Installer Script (CLI, IDE & Gemini Desktop)
```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview

# Global (~/.gemini/config/skills/deep-interview) — applies to Antigravity CLI, IDE, and Gemini Desktop
node /tmp/deep-interview/scripts/install.mjs --agent gemini-desktop --scope global

# Or Project-local (<repo>/.agents/skills/deep-interview)
node /tmp/deep-interview/scripts/install.mjs --agent antigravity --scope project --target /path/to/your/project
```

Verify:
```bash
node /tmp/deep-interview/scripts/install.mjs --agent gemini-desktop --scope global --check
```

---

## 3. OpenCode2 & OpenCode Desktop (CLI / TUI, Desktop App, Web UI & IDE)

OpenCode2 and **OpenCode Desktop** discover standard `SKILL.md` directories in `.opencode/skills/` (project) and `~/.config/opencode/skills/` (global), alongside `opencode.json`.

### Method A — Zero-Dependency Installer Script (Recommended)
```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview

# Global (~/.config/opencode/skills/deep-interview) — works in OpenCode Desktop, TUI, `opencode web`, and IDE extensions
node /tmp/deep-interview/scripts/install.mjs --agent opencode-desktop --scope global

# Or Project-local (<repo>/.opencode/skills/deep-interview)
node /tmp/deep-interview/scripts/install.mjs --agent opencode --scope project --target /path/to/your/project
```

Verify:
- In CLI / terminal: `opencode debug skill` or `node /tmp/deep-interview/scripts/install.mjs --agent opencode-desktop --scope global --check`
- In **OpenCode Desktop**: refresh or restart your OpenCode Desktop session so newly installed skill metadata is reindexed, then invoke with `@deep-interview` or the skill picker.

### Method B — `skills.sh` CLI
```bash
npx skills add log-just/deep-interview --skill deep-interview -g
```

---

## 4. Codex CLI & Codex Desktop (GPT Desktop Local)

**Codex CLI** and **Codex Desktop** share dedicated local skill directories (`.codex/skills/deep-interview` for project scope and `~/.codex/skills/deep-interview` for global scope—kept separate from Antigravity's `.agents/skills/` to avoid path collisions) and support `.codex-plugin/plugin.json`.

### Method A — Zero-Dependency Installer Script (Recommended)
```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview

# Global (~/.codex/skills/deep-interview) — applies to both Codex CLI and Codex Desktop
node /tmp/deep-interview/scripts/install.mjs --agent codex --scope global

# Or Project-local (<repo>/.codex/skills/deep-interview)
node /tmp/deep-interview/scripts/install.mjs --agent codex --scope project --target /path/to/your/project
```
*(Aliases `--agent codex-cli`, `--agent codex-desktop`, and `--agent gpt-desktop` map to `codex`.)*

Verify:
- Script check: `node /tmp/deep-interview/scripts/install.mjs --agent codex --scope global --check`
- In **Codex CLI**: run `/skills` to confirm `deep-interview` is listed, and invoke explicitly with `$deep-interview`.
- In **Codex Desktop**: open the **Skills** sidebar or invoke `@deep-interview` in a project thread.

### Method B — Codex Plugin Manifest (`.codex-plugin/plugin.json`)
This repository includes `.codex-plugin/plugin.json` pointing `"skills": "./skills/"` for Codex plugin discovery.

---

## 5. ChatGPT Desktop (GPT Desktop Skills Upload)

When using the **ChatGPT Desktop** app directly (outside a local Codex Desktop project workspace):

1. Clone or download this repository, then package the `skills/deep-interview/` folder as a `.zip` (or select the folder directly if supported):
   ```bash
   # macOS / Linux
   cd /path/to/deep-interview/skills && zip -r ../deep-interview-skill.zip deep-interview
   ```
   ```powershell
   # Windows PowerShell
   Compress-Archive -Path .\skills\deep-interview -DestinationPath .\deep-interview-skill.zip -Force
   ```
2. In **ChatGPT Desktop**, open the **Skills / Plugins** sidebar and upload `deep-interview-skill.zip` (or the `skills/deep-interview/` folder).
3. Note on sync & runtime:
   - Cloud workspace Skills uploaded in ChatGPT Desktop are managed separately from local `~/.codex/skills/`.
   - When a local repository/shell is attached (e.g., Work with Apps or MCP), `di.mjs` can write `.deep-interview/` artifacts directly; otherwise ChatGPT Desktop automatically follows the plain-text questioning and plain-file JSON fallback rules in `references/state-schema.md`.

---

## 6. Install for All Local Agents at Once

```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview
node /tmp/deep-interview/scripts/install.mjs --agent all --scope global
```
This installs into all 4 canonical agent targets (`claude`, `antigravity`, `opencode`, `codex`) with zero directory overlap.

---

## 7. Optional Runtime Configuration

Create `.deep-interview/config.json` (project) or `~/.config/deep-interview/config.json` (global) to customize defaults:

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

Malformed config files are ignored fail-soft with a warning on `stderr`.

---

## 8. Uninstall

```bash
node /tmp/deep-interview/scripts/install.mjs --agent all --scope global --uninstall
```

---

## 한국어 설치 요약

| 플랫폼 | 전역(Global) / 프로젝트 설치 경로 | 추천 설치 및 확인 방법 |
|---|---|---|
| **Claude Code (CLI/Desktop/VS Code)** | `~/.claude/skills/deep-interview`<br>`.claude/skills/deep-interview` | `/plugin marketplace add log-just/deep-interview` → `/plugin install deep-interview@deep-interview` |
| **Antigravity / Gemini Desktop** *(Gemini CLI·웹 제외)* | `~/.gemini/config/skills/deep-interview`<br>`.agents/skills/deep-interview` | `agy plugin install https://github.com/log-just/deep-interview` 또는 `node scripts/install.mjs --agent gemini-desktop --scope global` |
| **OpenCode2 / OpenCode Desktop** | `~/.config/opencode/skills/deep-interview`<br>`.opencode/skills/deep-interview` | `node scripts/install.mjs --agent opencode-desktop --scope global` 후 `opencode debug skill` 또는 Desktop 세션 새로고침 (`@deep-interview`) |
| **Codex CLI & Codex Desktop (GPT Desktop 로컬)** | `~/.codex/skills/deep-interview`<br>`.codex/skills/deep-interview` | `node scripts/install.mjs --agent codex --scope global` (`gpt-desktop` 별칭 지원) 후 CLI `/skills` 확인 또는 Desktop `@deep-interview` |
| **ChatGPT Desktop (GPT Desktop 사이드바)** | 클라우드 워크스페이스 Skills 업로드 | `skills/deep-interview` 폴더를 `.zip`으로 묶어 **Skills / Plugins** 사이드바에 업로드 (로컬 셸 미연결 시 plain-text/JSON 폴백 자동 적용) |

- 프로젝트 단위로만 설치하려면 `--scope project --target <프로젝트경로>` 옵션을 사용하세요.
- Node.js(>= 18)가 설치되어 있으면 `di.mjs`가 모호성 점수 계산·상태 저장·HTML 보고서 검증을 결정론적으로 수행하며, Node.js가 없는 환경(또는 샌드박스형 ChatGPT Desktop)에서도 `SKILL.md`와 `references/state-schema.md`의 plain-file 폴백 규칙으로 정상 동작합니다.
