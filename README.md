# deep-interview

**Standalone, platform-agnostic Socratic deep interview skill with mathematical ambiguity gating, brownfield grounding, and a built-in Deep Investigation → Mobile-First Animated-Diagram Single HTML Report pipeline.**

Works on **Claude Code**, **Antigravity / Gemini Desktop** *(Gemini CLI & Web excluded)*, **OpenCode2 / OpenCode Desktop**, **Codex CLI**, and **GPT Desktop** (**Codex Desktop** & **ChatGPT Desktop**) across **CLI, Desktop, and GUI** surfaces—with zero external runtime dependencies (pure Node.js >= 18 stdlib helper + plain-file fallback).

> Inspired by the Socratic Ouroboros interview & ambiguity-gating methodology of [`Yeachan-Heo/oh-my-codex`](https://github.com/Yeachan-Heo/oh-my-codex), rebuilt as a clean, standalone, cross-agent skill with an integrated animated HTML report workflow.

---

## What It Does

```text
Vague Idea
  │
  ├─ Phase 0: Preflight Context Snapshot + Brownfield Docs/Code Grounding
  ├─ Phase 1-3: Socratic Loop (1 Q/round, Pressure Ladder, 4 Challenge Modes,
  │             Ouroboros Fact-vs-Judgment Routing, Quantitative Ambiguity Gate)
  ├─ Phase 4: Crystallize Artifacts -> .deep-interview/{context,interviews,specs}/
  └─ Phase 5: Deep Investigation (Codebase + Docs + Web Research)
              └─ Single-File Animated-Diagram HTML Report (Mobile-First)
                 -> .deep-interview/reports/deep-interview-{slug}.html
```

### Key Features
- **Mathematical Ambiguity Gating**: Greenfield & Brownfield weighted clarity formulas computed deterministically by `scripts/di.mjs`, plus 4 mandatory readiness gates (`Non-goals`, `Decision Boundaries`, `Pressure Pass`, `Practical Closure Audit`).
- **Ouroboros Fact-vs-Judgment Routing**: Auto-confirmed descriptive facts from code (`[from-code][auto-confirmed]`) never waste user rounds; a 3-turn **Dialectic Rhythm Guard** ensures direct human judgment stays at the center.
- **Mobile-First Animated HTML Investigation Report**: Phase 5 defaults to running a deep read-only investigation from the interview artifacts and synthesizing a single shareable `.html` report with:
  - Responsive mobile-first editorial layout (`360px` phone to desktop, `word-break: keep-all`, light/dark theme, zero horizontal overflow).
  - Interactive animated inline SVG diagrams (traveling flow pulses, `Prev / Play-Pause / Next` step controls, tap-to-inspect node cards, scope/boundary layer filters, As-Is vs To-Be comparison, `prefers-reduced-motion` support).
  - Deterministic quality check via `di.mjs validate-report` before delivery.
- **CLI, Desktop & GUI Native Surface Support**: Automatically adapts to Claude Code (`AskUserQuestion`), Antigravity / Gemini Desktop (`ask_question`), OpenCode2 / OpenCode Desktop (`question`), Codex CLI & Codex Desktop (`request_user_input` / plain-text), ChatGPT Desktop (Skills upload + plain-text/plain-file fallback), or concise single plain-text fallback.

---

## Quick Install (CLI & GUI)

### Option 1: Ask Your Agent Directly (Works in Every CLI, Desktop & GUI)
Paste this single sentence into **Claude Code (CLI/Desktop/VS Code)**, **Antigravity / Gemini Desktop**, **OpenCode2 (CLI/TUI/Desktop/Web/IDE)**, **Codex CLI**, or **GPT Desktop (Codex Desktop / ChatGPT Desktop)**:

```text
Install the deep-interview skill from https://github.com/log-just/deep-interview following its INSTALL.md for my current agent environment, and verify the installation.
```

### Option 2: Native One-Liners

| Platform | CLI, Desktop & GUI Install Command |
|---|---|
| **Universal (`skills.sh`)** | `npx skills add log-just/deep-interview` |
| **Claude Code (CLI / Desktop / VS Code)** | `/plugin marketplace add log-just/deep-interview` then `/plugin install deep-interview@deep-interview` |
| **Antigravity / Gemini Desktop** | `agy plugin install https://github.com/log-just/deep-interview` or `node scripts/install.mjs --agent gemini-desktop --scope global` |
| **OpenCode2 (CLI / TUI / Desktop / Web / IDE)** | `git clone https://github.com/log-just/deep-interview.git /tmp/di && node /tmp/di/scripts/install.mjs --agent opencode-desktop --scope global` |
| **Codex CLI & Codex Desktop (GPT Desktop Local)** | `git clone https://github.com/log-just/deep-interview.git /tmp/di && node /tmp/di/scripts/install.mjs --agent codex --scope global` |
| **ChatGPT Desktop (GPT Desktop Skills Upload)** | Zip or select `skills/deep-interview/` and upload via the **Skills / Plugins** sidebar (see [INSTALL.md](./INSTALL.md)) |

See [INSTALL.md](./INSTALL.md) for full project/global installation, GUI steps, configuration overrides, and uninstall commands.

---

## Usage

Trigger naturally or invoke the skill with optional flags:

```text
/deep-interview [--quick|--standard|--deep] [--report] <your vague idea or problem>
```

- `--quick`: threshold `<= 0.30`, max 5 rounds
- `--standard` *(default)*: threshold `<= 0.20`, max 12 rounds
- `--deep`: threshold `<= 0.15`, max 20 rounds
- `--report`: automatically proceed into Phase 5 Deep Investigation + Single Animated HTML Report once interview gates pass

### Generated Artifacts
```text
.deep-interview/
├── context/{slug}-{timestamp}.md          # Phase 0 preflight snapshot
├── interviews/{slug}-{timestamp}.md       # Phase 4 transcript summary
├── specs/deep-interview-{slug}.md         # Phase 4 execution-ready spec
├── reports/deep-interview-{slug}.html     # Phase 5 mobile-first animated HTML report
├── state/{interview-id}.json              # Resumable state (gitignored by default)
└── config.json                            # Optional project overrides
```

---

## Verification & QA

Run the zero-dependency automated contract, CLI helper, report-validator, and installer test suite:

```bash
npm test
```

See [docs/qa/deep-interview-validation.md](./docs/qa/deep-interview-validation.md) for the manual transcript-style validation suite (4 pressure axes, 4 scenarios, 6 CLI/GUI surfaces, and HTML report QA checklist).

---

## 한국어 가이드

**`deep-interview`**는 구현 전 모호한 아이디어를 **소크라테스식 질문 루프 + 정량적 모호성 게이팅**으로 명확화하고, 그 산출물(`.deep-interview/{context,interviews,specs}/`)을 바탕으로 **심층조사 → 모바일 최적화·애니메이션 다이어그램 중심 단일 HTML 보고서**(`.deep-interview/reports/deep-interview-{slug}.html`)까지 완성하는 독립형 스킬입니다.

### 에이전트로 바로 설치하기 (CLI / Desktop / GUI 공통)
Claude Code(CLI/데스크톱/VS Code), Antigravity / Gemini Desktop, OpenCode2(CLI/TUI/데스크톱/Web/IDE), Codex CLI, GPT Desktop(Codex Desktop / ChatGPT Desktop) 채팅창에 아래 한 문장을 그대로 입력하세요:

```text
https://github.com/log-just/deep-interview 의 INSTALL.md를 참고해서 현재 에이전트 환경에 deep-interview 스킬을 설치하고 정상 동작 여부를 검증해줘.
```

### 주요 사용 예시
- 기본 인터뷰 후 선택(1순위 추천: 심층조사 + 단일 HTML 보고서 생성):
  - `"deep interview로 인증 구조 개편 요구사항을 정리해줘"`
- 인터뷰 완료 후 단일 HTML 보고서까지 원스톱 진행:
  - `"/deep-interview --standard --report 신규 온보딩 흐름 개선"`
- 빠른 사전 명확화(최대 5라운드):
  - `"/deep-interview --quick CLI 작업 관리 도구 아이디어 정리"`

자세한 플랫폼별(CLI/GUI) 설치·설정·제거 방법은 [INSTALL.md](./INSTALL.md)를 참고하세요.
