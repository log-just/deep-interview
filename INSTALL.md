# Installation & Operations Guide (EN / KO)

`log-just/deep-interview` supports **Claude Code**, **Antigravity**, and **OpenCode2** across both **CLI** and **GUI** environments.

---

## 0. Agent-Driven Installation (Fastest for Both GUI & CLI)

If you prefer not to run manual shell commands—especially in **Claude Desktop**, **Antigravity IDE**, or **OpenCode Web/IDE**—send this prompt to your agent:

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

## 2. Antigravity (CLI & Desktop IDE GUI)

### Method A — Native Antigravity Plugin (CLI)
```bash
agy plugin install https://github.com/log-just/deep-interview
```

### Method B — Zero-Dependency Installer Script (CLI & IDE GUI)
Antigravity discovers project skills in `.agents/skills/` and global skills in `~/.gemini/config/skills/`:

```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview

# Global (~/.gemini/config/skills/deep-interview) — applies to both CLI and IDE GUI
node /tmp/deep-interview/scripts/install.mjs --agent antigravity --scope global

# Or Project-local (<repo>/.agents/skills/deep-interview)
node /tmp/deep-interview/scripts/install.mjs --agent antigravity --scope project --target /path/to/your/project
```

Verify:
```bash
node /tmp/deep-interview/scripts/install.mjs --agent antigravity --scope global --check
```

---

## 3. OpenCode2 (CLI / TUI, Web UI & IDE Extension)

OpenCode2 discovers standard `SKILL.md` directories in `.opencode/skills/` (project) and `~/.config/opencode/skills/` (global), as well as shared `.agents/skills/`.

### Method A — Zero-Dependency Installer Script (Recommended)
```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview

# Global (~/.config/opencode/skills/deep-interview) — works in TUI, `opencode web`, and IDE extensions
node /tmp/deep-interview/scripts/install.mjs --agent opencode --scope global

# Or Project-local (<repo>/.opencode/skills/deep-interview)
node /tmp/deep-interview/scripts/install.mjs --agent opencode --scope project --target /path/to/your/project
```

Verify in OpenCode2:
```bash
opencode debug skill
```
(Or run `node /tmp/deep-interview/scripts/install.mjs --agent opencode --scope global --check`.)

### Method B — `skills.sh` CLI
```bash
npx skills add log-just/deep-interview --skill deep-interview -g
```

---

## 4. Install for All Three Agents at Once

```bash
git clone https://github.com/log-just/deep-interview.git /tmp/deep-interview
node /tmp/deep-interview/scripts/install.mjs --agent all --scope global
```

---

## 5. Optional Runtime Configuration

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

## 6. Uninstall

```bash
node /tmp/deep-interview/scripts/install.mjs --agent all --scope global --uninstall
```

---

## 한국어 설치 요약

| 플랫폼 | 전역(Global) 설치 경로 | 추천 설치 방법 |
|---|---|---|
| **Claude Code (CLI/GUI)** | `~/.claude/skills/deep-interview` | `/plugin marketplace add log-just/deep-interview` → `/plugin install deep-interview@deep-interview` |
| **Antigravity (CLI/GUI)** | `~/.gemini/config/skills/deep-interview` | `agy plugin install https://github.com/log-just/deep-interview` 또는 `node scripts/install.mjs --agent antigravity --scope global` |
| **OpenCode2 (TUI/Web/IDE)** | `~/.config/opencode/skills/deep-interview` | `node scripts/install.mjs --agent opencode --scope global` 후 `opencode debug skill` 확인 |

- 프로젝트 단위로만 설치하려면 `--scope project --target <프로젝트경로>` 옵션을 사용하세요.
- Node.js(>= 18)가 설치되어 있으면 `di.mjs`가 모호성 점수 계산·상태 저장·HTML 보고서 검증을 결정론적으로 수행하며, Node.js가 없는 환경에서도 `SKILL.md`의 plain-file 폴백 규칙으로 정상 동작합니다.
