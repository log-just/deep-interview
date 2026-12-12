import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  closeSession,
  computeAmbiguity,
  initSession,
  loadRuntimeConfig,
  recordFact,
  recordRound,
  setGates,
  validateReportFile,
} from '../skills/deep-interview/scripts/di.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');
const diScript = join(repoRoot, 'skills', 'deep-interview', 'scripts', 'di.mjs');
const reportShellPath = join(
  repoRoot,
  'skills',
  'deep-interview',
  'templates',
  'report-shell.html',
);

const tempDirs = [];
function makeTempDir(prefix = 'di-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('di.mjs ambiguity scoring and config', () => {
  it('computes exact Greenfield and Brownfield weighted ambiguity scores', () => {
    const gf = computeAmbiguity('greenfield', {
      intent: 0.8,
      outcome: 0.8,
      scope: 0.8,
      constraints: 0.8,
      success: 0.8,
    });
    assert.equal(gf.ambiguity, 0.2);
    assert.equal(gf.ambiguity_percent, 20);
    assert.equal(gf.all_dims_high, false);

    const bf = computeAmbiguity('brownfield', {
      intent: 1.0,
      outcome: 0.9,
      scope: 0.9,
      constraints: 0.9,
      success: 0.9,
      context: 0.9,
    });
    // clarity = 0.25 + 0.18 + 0.18 + 0.135 + 0.09 + 0.09 = 0.925 -> ambiguity = 0.075
    assert.equal(bf.ambiguity, 0.075);
    assert.equal(bf.all_dims_high, true);
  });

  it('respects config precedence and fails soft on malformed config.json', () => {
    const projectDir = makeTempDir('di-proj-');
    const homeDir = makeTempDir('di-home-');

    mkdirSync(join(homeDir, '.config', 'deep-interview'), { recursive: true });
    writeFileSync(
      join(homeDir, '.config', 'deep-interview', 'config.json'),
      JSON.stringify({ defaultProfile: 'deep', deepThreshold: 0.12, deepMaxRounds: 18 }),
    );

    const fromHome = loadRuntimeConfig({ cwd: projectDir, homeDir });
    assert.equal(fromHome.profile, 'deep');
    assert.equal(fromHome.threshold, 0.12);
    assert.equal(fromHome.maxRounds, 18);

    // Project config overrides home config; explicit flag overrides defaultProfile
    mkdirSync(join(projectDir, '.deep-interview'), { recursive: true });
    writeFileSync(
      join(projectDir, '.deep-interview', 'config.json'),
      JSON.stringify({ defaultProfile: 'quick', quickThreshold: 0.28, standardMaxRounds: 9 }),
    );
    const fromProj = loadRuntimeConfig({ cwd: projectDir, homeDir });
    assert.equal(fromProj.profile, 'quick');
    assert.equal(fromProj.threshold, 0.28);

    const withOverride = loadRuntimeConfig({
      cwd: projectDir,
      homeDir,
      profileOverride: 'standard',
    });
    assert.equal(withOverride.profile, 'standard');
    assert.equal(withOverride.maxRounds, 9);

    // Malformed project config fails soft with warning and falls through to home config
    const warnings = [];
    writeFileSync(join(projectDir, '.deep-interview', 'config.json'), '{not-valid-json');
    const failSoft = loadRuntimeConfig({
      cwd: projectDir,
      homeDir,
      warn: (m) => warnings.push(m),
    });
    assert.equal(warnings.length, 1);
    assert.equal(failSoft.profile, 'deep');
  });
});

describe('di.mjs session lifecycle, gates, rhythm guard, and stall detection', () => {
  it('enforces oversized summary blocking gate, fact routing, rhythm guard, challenge dedup, and readiness gates', () => {
    const cwd = makeTempDir('di-session-');
    const homeDir = makeTempDir('di-session-home-');

    const init = initSession({
      cwd,
      homeDir,
      idea: 'Refactor auth session handling',
      type: 'brownfield',
      profile: 'standard',
      reportAuto: true,
    });
    assert.equal(init.state.active, true);
    assert.equal(init.state.report_auto, true);
    assert.equal(init.state.user_round_count, 0);

    // Oversized summary blocks scoring
    setGates({ cwd, updates: { oversizedSummary: 'needed' } });
    assert.throws(
      () =>
        recordRound({
          cwd,
          payload: {
            source: 'from-user',
            question: 'Q1',
            answer: 'A1',
            scores: {
              intent: 0.7,
              outcome: 0.6,
              scope: 0.5,
              constraints: 0.5,
              success: 0.4,
              context: 0.8,
            },
          },
        }),
      /oversized_summary_pending/,
    );
    setGates({ cwd, updates: { oversizedSummary: 'recorded' } });

    // Auto-confirmed facts do NOT increment user_round_count, but advance rhythm guard
    recordFact({ cwd, source: 'from-code-auto', summary: 'Found session.ts' });
    recordFact({ cwd, source: 'from-code-auto', summary: 'Found JWT TTL 15m' });
    const f3 = recordFact({ cwd, source: 'from-research', summary: 'RFC 6749 refresh rotation' });
    assert.equal(f3.user_round_count, 0);
    assert.equal(f3.evaluation.rhythm_guard_triggered, true);

    // User round resets rhythm guard and applies challenge mode
    const r1 = recordRound({
      cwd,
      payload: {
        source: 'from-user',
        challenge_mode: 'contrarian',
        question: 'Why replace refresh loops?',
        answer: 'They hide 401 churn.',
        scores: {
          intent: 0.8,
          outcome: 0.7,
          scope: 0.6,
          constraints: 0.6,
          success: 0.5,
          context: 0.8,
        },
        gates: { assumption_probed: true },
      },
    });
    assert.equal(r1.round.round, 1);
    assert.equal(r1.evaluation.rhythm_guard_triggered, false);

    // Duplicate challenge mode is rejected
    assert.throws(
      () =>
        recordRound({
          cwd,
          payload: {
            source: 'from-user',
            challenge_mode: 'contrarian',
            question: 'Again?',
            answer: 'No',
            scores: {
              intent: 0.8,
              outcome: 0.7,
              scope: 0.6,
              constraints: 0.6,
              success: 0.5,
              context: 0.8,
            },
          },
        }),
      /already been used/,
    );

    // Below threshold with unmet readiness gates -> final_closure_question (NOT crystallize)
    const r2 = recordRound({
      cwd,
      payload: {
        source: 'from-user',
        question: 'What is out of scope?',
        answer: 'No OAuth provider changes.',
        scores: {
          intent: 0.9,
          outcome: 0.9,
          scope: 0.85,
          constraints: 0.85,
          success: 0.8,
          context: 0.9,
        },
        gates: { non_goals_explicit: true },
      },
    });
    assert.equal(r2.evaluation.below_threshold, true);
    assert.equal(r2.evaluation.recommended_action, 'final_closure_question');
    assert.ok(r2.evaluation.unmet_gates.includes('decision_boundaries'));

    // Satisfying remaining gates -> crystallize
    const gated = setGates({
      cwd,
      updates: {
        decisionBoundaries: true,
        pressurePass: true,
        closureAudit: true,
      },
    });
    assert.equal(gated.evaluation.recommended_action, 'crystallize');

    const closed = closeSession({
      cwd,
      outcome: 'crystallized',
      reportPath: '.deep-interview/reports/deep-interview-auth.html',
    });
    assert.equal(closed.state.active, false);
    assert.equal(closed.state.current_phase, 'crystallized');
    assert.equal(closed.state.paths.report, '.deep-interview/reports/deep-interview-auth.html');
  });

  it('detects 3-round ambiguity stall (+/- 0.05) to trigger Ontologist', () => {
    const cwd = makeTempDir('di-stall-');
    const homeDir = makeTempDir('di-stall-home-');
    initSession({ cwd, homeDir, idea: 'Improve onboarding', type: 'greenfield' });

    const scores = { intent: 0.5, outcome: 0.5, scope: 0.5, constraints: 0.5, success: 0.5 };
    recordRound({ cwd, payload: { question: 'Q1', answer: 'A1', scores } });
    recordRound({
      cwd,
      payload: { question: 'Q2', answer: 'A2', scores: { ...scores, intent: 0.55 } },
    });
    const r3 = recordRound({
      cwd,
      payload: { question: 'Q3', answer: 'A3', scores: { ...scores, intent: 0.58 } },
    });
    assert.equal(r3.evaluation.stall_detected, true);
  });
});

describe('di.mjs validate-report gate', () => {
  it('passes the bundled mobile-first animated report-shell.html with zero errors and warnings', () => {
    const res = validateReportFile(reportShellPath);
    assert.equal(res.valid, true, `Expected valid shell, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.warnings.length, 0);
    assert.ok(res.metrics.svgCount >= 3);

    // Also test CLI invocation exit code 0
    const out = execFileSync(process.execPath, [diScript, 'validate-report', '--file', reportShellPath], {
      encoding: 'utf-8',
    });
    const parsed = JSON.parse(out);
    assert.equal(parsed.valid, true);
  });

  it('rejects broken HTML missing viewport, animations, inline SVGs, or using local relative assets', () => {
    const dir = makeTempDir('di-bad-html-');
    const badPath = join(dir, 'bad.html');
    writeFileSync(
      badPath,
      '<html><head><link rel="stylesheet" href="./local.css"><script src="./app.js"></script></head><body><p>Plain wall of text</p></body></html>',
    );
    const res = validateReportFile(badPath);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => /viewport/i.test(e)));
    assert.ok(res.errors.some((e) => /local external asset/i.test(e)));
    assert.ok(res.errors.some((e) => /inline <svg>/i.test(e)));
    assert.ok(res.errors.some((e) => /animation/i.test(e)));
    assert.ok(res.errors.some((e) => /prefers-reduced-motion/i.test(e)));
  });
});
