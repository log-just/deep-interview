import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');

function read(relPath) {
  return readFileSync(join(repoRoot, relPath), 'utf-8');
}

const skillMd = read('skills/deep-interview/SKILL.md');
const platformAdapters = read('skills/deep-interview/references/platform-adapters.md');
const specTemplate = read('skills/deep-interview/references/spec-template.md');
const stateSchema = read('skills/deep-interview/references/state-schema.md');
const reportBlueprint = read('skills/deep-interview/references/report-blueprint.md');
const reportShell = read('skills/deep-interview/templates/report-shell.html');
const qaDoc = read('docs/qa/deep-interview-validation.md');

describe('deep-interview standalone skill contract', () => {
  it('has valid SKILL.md frontmatter with name, description, and argument-hint', () => {
    assert.match(skillMd, /^---\n[\s\S]*?\n---/);
    assert.match(skillMd, /^name:\s*deep-interview$/m);
    assert.match(skillMd, /^description:/m);
    assert.match(skillMd, /--quick\|--standard\|--deep.*--report/);
  });

  it('preserves exact Greenfield and Brownfield ambiguity math and readiness gates', () => {
    assert.match(skillMd, /Greenfield.*ambiguity = 1 - \(intent × 0\.30 \+ outcome × 0\.25 \+ scope × 0\.20 \+ constraints × 0\.15 \+ success × 0\.10\)/);
    assert.match(skillMd, /Brownfield.*ambiguity = 1 - \(intent × 0\.25 \+ outcome × 0\.20 \+ scope × 0\.20 \+ constraints × 0\.15 \+ success × 0\.10 \+ context × 0\.10\)/);
    assert.match(skillMd, /Non-goals/i);
    assert.match(skillMd, /Decision Boundaries/i);
    assert.match(skillMd, /Pressure pass/i);
    assert.match(skillMd, /Practical closure audit/i);
    assert.match(skillMd, /hard cap, not a target/i);
    assert.match(skillMd, /<= 0\.10/);
  });

  it('preserves all 4 Socratic pressure axes, 4 challenge modes, and Ouroboros fact-vs-judgment routing', () => {
    assert.match(skillMd, /Every answer is a claim to pressure-test/i);
    assert.match(skillMd, /6-step Follow-up Pressure Ladder/i);
    assert.match(skillMd, /Breadth Ledger/i);
    assert.match(skillMd, /Docs\/Terminology Ledger/i);
    assert.match(skillMd, /Contrarian/);
    assert.match(skillMd, /Terminologist/);
    assert.match(skillMd, /Simplifier/);
    assert.match(skillMd, /Ontologist/);
    assert.match(skillMd, /\[from-code\]\[auto-confirmed\]/);
    assert.match(skillMd, /\[from-code\]/);
    assert.match(skillMd, /\[from-research\]/);
    assert.match(skillMd, /\[from-user\]/);
    assert.match(skillMd, /Dialectic Rhythm Guard/i);
    assert.match(skillMd, /3 consecutive/i);
    assert.match(skillMd, /oversized_summary_status/i);
    assert.match(skillMd, /Never modify project application source code/i);
  });

  it('documents Phase 5 Deep Investigation to mobile-first animated HTML report as recommended default', () => {
    assert.match(skillMd, /Deep Investigation → Single Animated HTML Report/i);
    assert.match(skillMd, /\.deep-interview\/reports\/deep-interview-\{slug\}\.html/);
    assert.match(skillMd, /di\.mjs validate-report --strict/);
    assert.match(skillMd, /followup_guard_triggered/);
    assert.match(skillMd, /Residual-Risk Rule/i);
    assert.match(reportBlueprint, /di\.mjs validate-report --strict/);
    assert.match(reportBlueprint, /prefers-reduced-motion/i);
    assert.match(reportBlueprint, /word-break:\s*keep-all/i);
    assert.match(reportBlueprint, /at least 3 bespoke interactive animated SVG diagrams/i);
  });

  it('covers Claude Code, Antigravity / Gemini Desktop, OpenCode2 / Desktop, Codex, and GPT Desktop surfaces', () => {
    assert.match(platformAdapters, /AskUserQuestion/);
    assert.match(platformAdapters, /ask_question/);
    assert.match(platformAdapters, /Native `question` tool/i);
    assert.match(platformAdapters, /request_user_input/);
    assert.match(platformAdapters, /Claude Code.*CLI.*Desktop/i);
    assert.match(platformAdapters, /Antigravity.*Gemini Desktop/i);
    assert.match(platformAdapters, /OpenCode2.*CLI.*Desktop.*Web.*IDE/i);
    assert.match(platformAdapters, /Codex CLI.*Codex Desktop/i);
    assert.match(platformAdapters, /ChatGPT Desktop.*GPT Desktop/i);
  });

  it('has ZERO OMX runtime or workflow leakage inside skill, scripts, templates, and references', () => {
    const surfaces = [
      ['SKILL.md', skillMd],
      ['platform-adapters.md', platformAdapters],
      ['spec-template.md', specTemplate],
      ['state-schema.md', stateSchema],
      ['report-blueprint.md', reportBlueprint],
      ['report-shell.html', reportShell],
      ['di.mjs', read('skills/deep-interview/scripts/di.mjs')],
      ['install.mjs', read('scripts/install.mjs')],
      ['.codex-plugin/plugin.json', read('.codex-plugin/plugin.json')],
    ];

    const forbiddenPatterns = [
      /\bomx\s+(?:question|state|explore|sparkshell|quality-gates)\b/i,
      /\.omx\//i,
      /\$ultragoal\b/i,
      /\$ralplan\b/i,
      /\$ralph\b/i,
      /\$autopilot\b/i,
      /\$team\b/i,
      /\$autoresearch\b/i,
      /\$performance-goal\b/i,
      /OMX_QUESTION_RETURN_PANE/,
      /qualityGates/i,
      /--autoresearch\b/i,
      /execution_contract_required/,
    ];

    for (const [name, content] of surfaces) {
      for (const rx of forbiddenPatterns) {
        assert.doesNotMatch(
          content,
          rx,
          `OMX leakage detected in ${name}: matched ${rx}`,
        );
      }
    }
  });

  it('includes valid cross-platform manifests and QA documentation', () => {
    const pkg = JSON.parse(read('package.json'));
    const agyPlugin = JSON.parse(read('plugin.json'));
    const claudePlugin = JSON.parse(read('.claude-plugin/plugin.json'));
    const claudeMarket = JSON.parse(read('.claude-plugin/marketplace.json'));
    const codexPlugin = JSON.parse(read('.codex-plugin/plugin.json'));
    const opencodeCfg = JSON.parse(read('opencode.json'));

    assert.equal(pkg.type, 'module');
    assert.ok(pkg.files.includes('.codex-plugin/'));
    assert.equal(agyPlugin.name, 'deep-interview');
    assert.equal(claudePlugin.name, 'deep-interview');
    assert.equal(claudeMarket.name, 'deep-interview');
    assert.equal(claudeMarket.plugins[0].name, 'deep-interview');
    assert.equal(claudeMarket.plugins[0].source, './');
    assert.equal(codexPlugin.name, 'deep-interview');
    assert.equal(codexPlugin.skills, './skills/');
    assert.match(opencodeCfg.$schema, /opencode\.ai/);

    assert.ok(existsSync(join(repoRoot, 'INSTALL.md')));
    assert.match(qaDoc, /Four Socratic Pressure Axes/i);
    assert.match(qaDoc, /Single-File Animated HTML Report QA Checklist/i);
  });
});
