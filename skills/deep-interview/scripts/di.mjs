#!/usr/bin/env node
import { randomUUID } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const PROFILE_DEFAULTS = {
  quick: { threshold: 0.30, maxRounds: 5 },
  standard: { threshold: 0.20, maxRounds: 12 },
  deep: { threshold: 0.15, maxRounds: 20 },
};

export const GREENFIELD_WEIGHTS = {
  intent: 0.30,
  outcome: 0.25,
  scope: 0.20,
  constraints: 0.15,
  success: 0.10,
};

export const BROWNFIELD_WEIGHTS = {
  intent: 0.25,
  outcome: 0.20,
  scope: 0.20,
  constraints: 0.15,
  success: 0.10,
  context: 0.10,
};

const STAGE_ORDER = [
  ['intent', 'outcome', 'scope'],
  ['constraints', 'success'],
  ['context'],
];

const VALID_CHALLENGE_MODES = new Set([
  'contrarian',
  'terminologist',
  'simplifier',
  'ontologist',
]);

const VALID_FACT_SOURCES = new Set([
  'from-code-auto',
  'from-code',
  'from-research',
]);

const VALID_ROUND_SOURCES = new Set([
  'from-user',
  'from-code',
  'from-research',
]);

const VALID_OUTCOMES = new Set([
  'crystallized',
  'early_exit',
  'hard_cap',
  'aborted',
  'blocked',
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

export function slugify(text) {
  const normalized = String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return normalized || 'task';
}

export function utcTimestamp(date = new Date()) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function normalizeProfile(value) {
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  return v in PROFILE_DEFAULTS ? v : undefined;
}

function normalizeThreshold(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1
    ? value
    : undefined;
}

function normalizeMaxRounds(value) {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : undefined;
}

export function loadRuntimeConfig({
  cwd = process.cwd(),
  profileOverride,
  homeDir = homedir(),
  warn = (msg) => process.stderr.write(`${msg}\n`),
} = {}) {
  const candidates = [
    join(resolve(cwd), '.deep-interview', 'config.json'),
    join(resolve(homeDir), '.config', 'deep-interview', 'config.json'),
  ];

  let table = {};
  let sourcePath = 'defaults';

  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    try {
      const parsed = JSON.parse(readFileSync(candidate, 'utf-8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        table = parsed.deepInterview && typeof parsed.deepInterview === 'object'
          ? parsed.deepInterview
          : parsed;
        sourcePath = candidate;
        break;
      }
      warn(`[deep-interview] warning: ignoring non-object config at ${candidate}`);
    } catch (err) {
      warn(`[deep-interview] warning: ignoring malformed config at ${candidate}: ${err.message}`);
    }
  }

  const profile =
    normalizeProfile(profileOverride) ??
    normalizeProfile(table.defaultProfile) ??
    'standard';

  const thresholdKey = `${profile}Threshold`;
  const maxRoundsKey = `${profile}MaxRounds`;
  const defaults = PROFILE_DEFAULTS[profile];

  return {
    profile,
    threshold: normalizeThreshold(table[thresholdKey]) ?? defaults.threshold,
    maxRounds: normalizeMaxRounds(table[maxRoundsKey]) ?? defaults.maxRounds,
    enableChallengeModes:
      typeof table.enableChallengeModes === 'boolean'
        ? table.enableChallengeModes
        : true,
    sourcePath,
  };
}

export function getWeights(type) {
  return type === 'brownfield' ? BROWNFIELD_WEIGHTS : GREENFIELD_WEIGHTS;
}

export function computeAmbiguity(type, scores) {
  const weights = getWeights(type);
  const normalized = {};
  let clarity = 0;

  for (const [dim, weight] of Object.entries(weights)) {
    const val = scores?.[dim];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 1) {
      throw new Error(
        `Invalid score for dimension "${dim}": expected number in [0.0, 1.0], got ${JSON.stringify(val)}`,
      );
    }
    normalized[dim] = round4(val);
    clarity += val * weight;
  }

  const ambiguity = round4(Math.max(0, Math.min(1, 1 - clarity)));
  const allDimsHigh = Object.values(normalized).every((v) => v >= 0.9);
  const weakestDimension = pickWeakestDimension(type, normalized);

  return {
    scores: normalized,
    clarity: round4(clarity),
    ambiguity,
    ambiguity_percent: Math.round(ambiguity * 100),
    all_dims_high: allDimsHigh,
    weakest_dimension: weakestDimension,
  };
}

function pickWeakestDimension(type, scores) {
  const weights = getWeights(type);
  for (const stageDims of STAGE_ORDER) {
    const active = stageDims.filter((d) => d in weights);
    if (active.length === 0) continue;
    const incomplete = active.filter((d) => (scores[d] ?? 0) < 0.8);
    if (incomplete.length > 0) {
      return incomplete.sort((a, b) => (scores[a] ?? 0) - (scores[b] ?? 0))[0];
    }
  }
  return Object.keys(weights).sort((a, b) => (scores[a] ?? 0) - (scores[b] ?? 0))[0];
}

function countConsecutiveSameDimFollowups(rounds) {
  let consecutiveSameDimFollowups = 0;
  let maxSameDimStreak = rounds.length > 0 ? 1 : 0;
  let currentStreak = rounds.length > 0 ? 1 : 0;
  for (let i = 1; i < rounds.length; i += 1) {
    if (rounds[i].target_dimension === rounds[i - 1].target_dimension) {
      consecutiveSameDimFollowups += 1;
      currentStreak += 1;
      if (currentStreak > maxSameDimStreak) maxSameDimStreak = currentStreak;
    } else {
      currentStreak = 1;
    }
  }
  return { consecutiveSameDimFollowups, maxSameDimStreak };
}

export function evaluateSession(state) {
  const rounds = Array.isArray(state.rounds) ? state.rounds : [];
  const gates = state.gates || {};
  const unmetGates = [];
  if (!gates.non_goals_explicit) unmetGates.push('non_goals');
  if (!gates.decision_boundaries_explicit) unmetGates.push('decision_boundaries');
  if (!gates.pressure_pass_complete) unmetGates.push('pressure_pass');
  if (!gates.closure_audit_passed) unmetGates.push('closure_audit');

  const belowThreshold = state.current_ambiguity <= state.threshold;
  const allDimsHigh = Boolean(state.all_dims_high);
  const hardCapReached = state.user_round_count >= state.max_rounds;
  const midpointRound = Math.ceil(state.max_rounds / 2);
  const midpointWarning = state.user_round_count >= midpointRound && !hardCapReached;

  const recentRounds = rounds.slice(-3);
  let stallDetected = false;
  if (recentRounds.length === 3) {
    const values = recentRounds.map((r) => r.ambiguity);
    const delta = Math.max(...values) - Math.min(...values);
    if (delta <= 0.05 && !(state.challenge_modes_used || []).includes('ontologist')) {
      stallDetected = true;
    }
  }

  const { consecutiveSameDimFollowups } = countConsecutiveSameDimFollowups(rounds);
  const followupGuardTriggered =
    rounds.length >= 2 &&
    consecutiveSameDimFollowups === 0 &&
    !gates.pressure_pass_complete;
  const recommendedFollowupDimension = followupGuardTriggered
    ? rounds[rounds.length - 1].target_dimension || state.weakest_dimension || 'intent'
    : null;

  const rhythmGuardTriggered = (state.consecutive_non_user_count || 0) >= 3;
  const earlyExitAllowed =
    state.user_round_count >= 4 &&
    Boolean(gates.assumption_probed) &&
    Boolean(gates.pressure_pass_complete);

  let recommendedAction = 'continue';
  if (state.oversized_summary_status === 'needed') {
    recommendedAction = 'request_oversized_summary';
  } else if (hardCapReached) {
    recommendedAction = 'hard_cap_warning';
  } else if ((belowThreshold || allDimsHigh) && unmetGates.length === 0) {
    recommendedAction = 'crystallize';
  } else if (
    (belowThreshold || allDimsHigh || state.current_ambiguity <= 0.10) &&
    unmetGates.length > 0
  ) {
    recommendedAction = 'final_closure_question';
  }

  return {
    ambiguity: state.current_ambiguity,
    ambiguity_percent: Math.round(state.current_ambiguity * 100),
    threshold: state.threshold,
    below_threshold: belowThreshold,
    all_dims_high: allDimsHigh,
    user_round_count: state.user_round_count,
    max_rounds: state.max_rounds,
    midpoint_warning: midpointWarning,
    hard_cap_reached: hardCapReached,
    early_exit_allowed: earlyExitAllowed,
    stall_detected: stallDetected,
    rhythm_guard_triggered: rhythmGuardTriggered,
    consecutive_non_user_count: state.consecutive_non_user_count || 0,
    consecutive_same_dim_followups: consecutiveSameDimFollowups,
    followup_guard_triggered: followupGuardTriggered,
    recommended_followup_dimension: recommendedFollowupDimension,
    unmet_gates: unmetGates,
    weakest_dimension: state.weakest_dimension || 'intent',
    recommended_action: recommendedAction,
  };
}

function getBaseDir(cwd) {
  return join(resolve(cwd), '.deep-interview');
}

function getStateDir(cwd) {
  return join(getBaseDir(cwd), 'state');
}

function ensureDirs(cwd) {
  const base = getBaseDir(cwd);
  for (const sub of ['context', 'interviews', 'specs', 'reports', 'state']) {
    mkdirSync(join(base, sub), { recursive: true });
  }
  return base;
}

function atomicWriteJson(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
  renameSync(tmpPath, filePath);
}

function resolveStatePath(cwd, id) {
  const stateDir = getStateDir(cwd);
  if (!id || id === 'latest') {
    const latestPath = join(stateDir, 'latest.json');
    if (!existsSync(latestPath)) {
      throw new Error(`No active deep-interview session found in ${stateDir}`);
    }
    const pointer = JSON.parse(readFileSync(latestPath, 'utf-8'));
    if (!pointer.interview_id) {
      throw new Error(`Malformed latest.json pointer in ${stateDir}`);
    }
    return join(stateDir, `${pointer.interview_id}.json`);
  }
  return join(stateDir, `${id}.json`);
}

function readState(cwd, id) {
  const statePath = resolveStatePath(cwd, id);
  if (!existsSync(statePath)) {
    throw new Error(`Session state not found: ${statePath}`);
  }
  return {
    statePath,
    state: JSON.parse(readFileSync(statePath, 'utf-8')),
  };
}

function saveState(cwd, statePath, state) {
  state.updated_at = new Date().toISOString();
  atomicWriteJson(statePath, state);
  atomicWriteJson(join(getStateDir(cwd), 'latest.json'), {
    interview_id: state.interview_id,
    slug: state.slug,
    active: state.active,
    current_phase: state.current_phase,
    state_path: statePath,
    updated_at: state.updated_at,
  });
}

export function initSession({
  cwd = process.cwd(),
  idea,
  profile,
  type = 'greenfield',
  slug,
  reportAuto = false,
  homeDir = homedir(),
}) {
  if (!idea || !String(idea).trim()) {
    throw new Error('Missing required --idea "<text>"');
  }
  if (type !== 'greenfield' && type !== 'brownfield') {
    throw new Error(`Invalid --type "${type}": expected "greenfield" or "brownfield"`);
  }

  ensureDirs(cwd);
  const cfg = loadRuntimeConfig({ cwd, profileOverride: profile, homeDir });
  const now = new Date();
  const ts = utcTimestamp(now);
  const finalSlug = slugify(slug || idea);
  const interviewId = randomUUID();
  const statePath = join(getStateDir(cwd), `${interviewId}.json`);

  const state = {
    version: 1,
    interview_id: interviewId,
    active: true,
    current_phase: 'deep-interview',
    slug: finalSlug,
    profile: cfg.profile,
    type,
    report_auto: Boolean(reportAuto),
    initial_idea: String(idea).trim(),
    threshold: cfg.threshold,
    max_rounds: cfg.maxRounds,
    enable_challenge_modes: cfg.enableChallengeModes,
    config_source: cfg.sourcePath,
    current_ambiguity: 1.0,
    all_dims_high: false,
    weakest_dimension: 'intent',
    latest_scores: null,
    user_round_count: 0,
    consecutive_non_user_count: 0,
    challenge_modes_used: [],
    oversized_summary_status: 'not_needed',
    gates: {
      non_goals_explicit: false,
      decision_boundaries_explicit: false,
      assumption_probed: false,
      pressure_pass_complete: false,
      closure_audit_passed: false,
    },
    paths: {
      context_snapshot: `.deep-interview/context/${finalSlug}-${ts}.md`,
      transcript: `.deep-interview/interviews/${finalSlug}-${ts}.md`,
      spec: `.deep-interview/specs/deep-interview-${finalSlug}.md`,
      report: `.deep-interview/reports/deep-interview-${finalSlug}.html`,
    },
    facts: [],
    rounds: [],
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
  };

  saveState(cwd, statePath, state);
  return { state_path: statePath, state, evaluation: evaluateSession(state) };
}

export function setGates({ cwd = process.cwd(), id = 'latest', updates }) {
  const { statePath, state } = readState(cwd, id);
  if (updates.oversizedSummary !== undefined) {
    if (!['not_needed', 'needed', 'recorded'].includes(updates.oversizedSummary)) {
      throw new Error(`Invalid --oversized-summary: ${updates.oversizedSummary}`);
    }
    state.oversized_summary_status = updates.oversizedSummary;
  }
  const map = {
    nonGoals: 'non_goals_explicit',
    decisionBoundaries: 'decision_boundaries_explicit',
    assumptionProbed: 'assumption_probed',
    pressurePass: 'pressure_pass_complete',
    closureAudit: 'closure_audit_passed',
  };
  for (const [k, field] of Object.entries(map)) {
    if (typeof updates[k] === 'boolean') {
      state.gates[field] = updates[k];
    }
  }
  saveState(cwd, statePath, state);
  return { state_path: statePath, state, evaluation: evaluateSession(state) };
}

export function recordFact({ cwd = process.cwd(), id = 'latest', source, summary, evidence }) {
  if (!VALID_FACT_SOURCES.has(source)) {
    throw new Error(
      `Invalid --source "${source}": expected one of ${[...VALID_FACT_SOURCES].join(', ')}`,
    );
  }
  if (!summary || !String(summary).trim()) {
    throw new Error('Missing required --summary "<text>"');
  }

  const { statePath, state } = readState(cwd, id);
  const entry = {
    id: `fact-${state.facts.length + 1}`,
    source,
    summary: String(summary).trim(),
    ...(evidence ? { evidence: String(evidence).trim() } : {}),
    recorded_at: new Date().toISOString(),
  };
  state.facts.push(entry);
  state.consecutive_non_user_count = (state.consecutive_non_user_count || 0) + 1;

  saveState(cwd, statePath, state);
  return {
    state_path: statePath,
    fact: entry,
    user_round_count: state.user_round_count,
    evaluation: evaluateSession(state),
  };
}

export function recordRound({ cwd = process.cwd(), id = 'latest', payload }) {
  const { statePath, state } = readState(cwd, id);
  if (state.oversized_summary_status === 'needed') {
    const err = new Error(
      'oversized_summary_pending: capture prompt-safe initial-context summary and call set-gate --oversized-summary recorded before scoring ambiguity.',
    );
    err.code = 'oversized_summary_pending';
    throw err;
  }

  const source = payload.source || 'from-user';
  if (!VALID_ROUND_SOURCES.has(source)) {
    throw new Error(
      `Invalid round source "${source}": expected one of ${[...VALID_ROUND_SOURCES].join(', ')}`,
    );
  }

  let challengeMode = null;
  if (payload.challenge_mode) {
    const normalized = String(payload.challenge_mode).trim().toLowerCase();
    if (!VALID_CHALLENGE_MODES.has(normalized)) {
      throw new Error(`Invalid challenge_mode "${payload.challenge_mode}"`);
    }
    if (!state.enable_challenge_modes) {
      throw new Error('Challenge modes are disabled in active config');
    }
    if (state.challenge_modes_used.includes(normalized)) {
      throw new Error(`Challenge mode "${normalized}" has already been used in this interview`);
    }
    challengeMode = normalized;
    state.challenge_modes_used.push(normalized);
  }

  const scored = computeAmbiguity(state.type, payload.scores);
  const roundNumber = state.user_round_count + 1;

  const roundRecord = {
    round: roundNumber,
    source,
    target_dimension: payload.target_dimension || state.weakest_dimension,
    question: String(payload.question || '').trim(),
    answer: String(payload.answer || '').trim(),
    scores: scored.scores,
    ambiguity: scored.ambiguity,
    ...(challengeMode ? { challenge_mode: challengeMode } : {}),
    ...(payload.notes ? { notes: String(payload.notes).trim() } : {}),
    recorded_at: new Date().toISOString(),
  };

  state.rounds.push(roundRecord);
  state.user_round_count = roundNumber;
  state.current_ambiguity = scored.ambiguity;
  state.all_dims_high = scored.all_dims_high;
  state.weakest_dimension = scored.weakest_dimension;
  state.latest_scores = scored.scores;

  if (source === 'from-user') {
    state.consecutive_non_user_count = 0;
  } else {
    state.consecutive_non_user_count = (state.consecutive_non_user_count || 0) + 1;
  }

  if (payload.gates && typeof payload.gates === 'object') {
    for (const key of [
      'non_goals_explicit',
      'decision_boundaries_explicit',
      'assumption_probed',
      'pressure_pass_complete',
      'closure_audit_passed',
    ]) {
      if (typeof payload.gates[key] === 'boolean') {
        state.gates[key] = payload.gates[key];
      }
    }
  }

  saveState(cwd, statePath, state);
  return {
    state_path: statePath,
    round: roundRecord,
    scored,
    evaluation: evaluateSession(state),
  };
}

export function closeSession({
  cwd = process.cwd(),
  id = 'latest',
  outcome,
  specPath,
  transcriptPath,
  reportPath,
  residualRisk,
}) {
  if (!VALID_OUTCOMES.has(outcome)) {
    throw new Error(
      `Invalid --outcome "${outcome}": expected one of ${[...VALID_OUTCOMES].join(', ')}`,
    );
  }
  const { statePath, state } = readState(cwd, id);
  state.active = false;
  state.current_phase = outcome;
  state.completed_at = new Date().toISOString();
  if (specPath) state.paths.spec = specPath;
  if (transcriptPath) state.paths.transcript = transcriptPath;
  if (reportPath) state.paths.report = reportPath;
  if (residualRisk) state.residual_risk = String(residualRisk).trim();

  saveState(cwd, statePath, state);
  return { state_path: statePath, state };
}

function inspectHtmlDepth(html) {
  const placeholderMatches = html.match(/\{\{[A-Z0-9_]+\}\}/g) || [];
  const templatePlaceholdersRemaining = placeholderMatches.length;
  const hasTapInspectOrStepper =
    /(?:data-step|data-node|data-layer|aria-pressed|addEventListener\(['"]click)/i.test(html) &&
    /(?:Prev|Next|Play|Pause|이전|다음|재생)/i.test(html);
  const hasEvidenceTags = /\[from-code\]|\[from-research\]|\[from-user\]/.test(html);
  const hasKeepAll = /word-break\s*:\s*keep-all/i.test(html);
  const hasOverflowX = /overflow-x/i.test(html);
  const hasTapTargets = /44px/i.test(html);

  const depthErrors = [];
  if (templatePlaceholdersRemaining > 0) {
    depthErrors.push(
      `Found ${templatePlaceholdersRemaining} unreplaced template placeholder(s): ${placeholderMatches.slice(0, 5).join(', ')}.`,
    );
  }
  if (!hasTapInspectOrStepper) {
    depthErrors.push('Missing interactive SVG stepper/filter/tap-to-inspect controls.');
  }
  if (!hasEvidenceTags) {
    depthErrors.push('Missing evidence traceability tags ([from-code], [from-research], [from-user]).');
  }
  if (!hasKeepAll) {
    depthErrors.push('Missing word-break: keep-all for CJK mobile readability.');
  }
  if (!hasOverflowX) {
    depthErrors.push('Missing explicit overflow-x handling to guard against mobile horizontal scroll leaks.');
  }
  if (!hasTapTargets) {
    depthErrors.push('Missing >= 44px mobile touch-target sizing.');
  }

  return {
    templatePlaceholdersRemaining,
    hasTapInspectOrStepper,
    hasEvidenceTags,
    hasKeepAll,
    hasOverflowX,
    hasTapTargets,
    depthErrors,
  };
}

export function validateReportFile(filePath, { strict = false } = {}) {
  const absPath = resolve(filePath);
  if (!existsSync(absPath)) {
    return {
      valid: false,
      file: absPath,
      strict: Boolean(strict),
      errors: [`Report file not found: ${absPath}`],
      warnings: [],
      metrics: null,
    };
  }

  const html = readFileSync(absPath, 'utf-8');
  const errors = [];
  const warnings = [];

  if (!/<!doctype\s+html>/i.test(html)) {
    errors.push('Missing <!DOCTYPE html> declaration.');
  }
  if (!/<title>[\s\S]*?\S[\s\S]*?<\/title>/i.test(html)) {
    errors.push('Missing non-empty <title> tag.');
  }
  if (!/<body\b[^>]*>[\s\S]*<\/body>/i.test(html)) {
    errors.push('Missing <body> element.');
  }

  const hasViewport =
    /<meta\b[^>]*name=["']viewport["'][^>]*content=["'][^"']*width=device-width[^"']*["'][^>]*>/i.test(html) ||
    /<meta\b[^>]*content=["'][^"']*width=device-width[^"']*["'][^>]*name=["']viewport["'][^>]*>/i.test(html);
  if (!hasViewport) {
    errors.push('Missing mobile viewport meta tag (width=device-width).');
  }

  const hasMediaQuery = /@media\s*\(/i.test(html);
  if (!hasMediaQuery) {
    errors.push('Missing responsive CSS @media rules for mobile adaptation.');
  }

  const hasReducedMotion = /prefers-reduced-motion/i.test(html);
  if (!hasReducedMotion) {
    errors.push('Missing @media (prefers-reduced-motion: reduce) accessibility guard.');
  }

  const localRefs = [];
  const attrRegex = /<(?:script|link|img)\b[^>]*(?:src|href)=["']([^"']+)["'][^>]*>/gi;
  const externalUrls = [];
  let match;
  while ((match = attrRegex.exec(html)) !== null) {
    const url = match[1].trim();
    if (!url || url.startsWith('#') || url.startsWith('data:')) continue;
    if (/^https?:\/\//i.test(url)) {
      externalUrls.push(url);
    } else {
      localRefs.push(url);
    }
  }
  if (localRefs.length > 0) {
    errors.push(
      `Single-file integrity violation: found local external asset references (${localRefs.join(', ')}). Inline all local styles/scripts/assets or use HTTPS CDN URLs.`,
    );
  }

  const svgMatches = html.match(/<svg\b[\s\S]*?<\/svg>/gi) || [];
  const svgCount = svgMatches.length;
  if (svgCount < 3) {
    errors.push(`Expected at least 3 inline <svg> diagrams, found ${svgCount}.`);
  }

  const hasAnimation =
    /@keyframes\b/i.test(html) ||
    /stroke-dashoffset/i.test(html) ||
    /<animate(?:Motion|Transform)?\b/i.test(html) ||
    /requestAnimationFrame/i.test(html);
  if (!hasAnimation) {
    errors.push('Missing diagram animation primitives (@keyframes, stroke-dashoffset, SMIL animate, or requestAnimationFrame).');
  }

  const buttonMatches = html.match(/<button\b/gi) || [];
  const hasScript = /<script\b[^>]*>[\s\S]*?\S[\s\S]*?<\/script>/i.test(html);
  if (buttonMatches.length < 2 || !hasScript) {
    errors.push('Missing interactive diagram controls (expected interactive <button> controls backed by inline <script>).');
  }

  const depth = inspectHtmlDepth(html);
  if (strict) {
    errors.push(...depth.depthErrors);
  } else {
    if (!depth.hasKeepAll) {
      warnings.push('Consider adding word-break: keep-all for optimal Korean/CJK mobile readability.');
    }
    if (!depth.hasOverflowX) {
      warnings.push('Consider explicit overflow-x handling to guard against mobile horizontal scroll leaks.');
    }
  }

  return {
    valid: errors.length === 0,
    file: absPath,
    strict: Boolean(strict),
    errors,
    warnings,
    metrics: {
      bytes: Buffer.byteLength(html, 'utf-8'),
      svgCount,
      interactiveButtons: buttonMatches.length,
      templatePlaceholdersRemaining: depth.templatePlaceholdersRemaining,
      externalUrls,
    },
  };
}

function resolveMaybeRelative(cwd, p) {
  if (!p) return null;
  return resolve(cwd, p);
}

function hasNonPlaceholderSection(markdown, headingPattern) {
  const rx = new RegExp(`^##\\s+${headingPattern}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s+|(?![\\s\\S]))`, 'im');
  const match = markdown.match(rx);
  if (!match) return false;
  const body = match[1]
    .replace(/\|[-:\s|]+\|/g, '')
    .replace(/[-*`|>\s]/g, '')
    .replace(/\.\.\./g, '')
    .trim();
  return body.length >= 12;
}

export function auditSession({
  cwd = process.cwd(),
  id = 'latest',
  specPath,
  transcriptPath,
  reportPath,
} = {}) {
  const { statePath, state } = readState(cwd, id);
  const rounds = Array.isArray(state.rounds) ? state.rounds : [];
  const gates = state.gates || {};

  const resolvedSpec = resolveMaybeRelative(cwd, specPath || state.paths?.spec);
  const resolvedTranscript = resolveMaybeRelative(cwd, transcriptPath || state.paths?.transcript);
  const resolvedReport = resolveMaybeRelative(cwd, reportPath || state.paths?.report);

  const specText = resolvedSpec && existsSync(resolvedSpec) ? readFileSync(resolvedSpec, 'utf-8') : null;
  const transcriptText =
    resolvedTranscript && existsSync(resolvedTranscript)
      ? readFileSync(resolvedTranscript, 'utf-8')
      : null;

  // Axis 1: Question count pressure
  const minExpectedRounds = state.profile === 'quick' ? 3 : 4;
  const qCountFindings = [];
  if (state.user_round_count < minExpectedRounds) {
    qCountFindings.push(
      `Only ${state.user_round_count} user-facing round(s) recorded (expected >= ${minExpectedRounds} for ${state.profile} profile).`,
    );
  }
  if (
    state.current_ambiguity <= state.threshold &&
    state.user_round_count < minExpectedRounds &&
    state.current_phase !== 'aborted'
  ) {
    qCountFindings.push(
      `Ambiguity reached ${Math.round(state.current_ambiguity * 100)}% before Round ${minExpectedRounds} (premature convergence risk).`,
    );
  }
  const questionCountAxis = {
    status: qCountFindings.length === 0 ? 'pass' : 'weak',
    metrics: {
      user_round_count: state.user_round_count,
      min_expected_rounds: minExpectedRounds,
      current_ambiguity: state.current_ambiguity,
    },
    findings: qCountFindings,
  };

  // Axis 2: Depth pressure (evidence, tradeoff, root-cause, boundaries)
  const depthFindings = [];
  const depthSignalRx =
    /why|evidence|example|counterexample|tradeoff|boundary|non-goal|defer|reject|root cause|근거|예시|트레이드오프|경계|비목표|제외|원인|증거/i;
  const roundsWithDepthSignals = rounds.filter(
    (r) => depthSignalRx.test(`${r.question || ''} ${r.notes || ''}`) || Boolean(r.challenge_mode),
  ).length;
  if (rounds.length > 0 && roundsWithDepthSignals < Math.min(2, rounds.length)) {
    depthFindings.push(
      `Only ${roundsWithDepthSignals}/${rounds.length} round(s) show explicit evidence, tradeoff, boundary, or root-cause probing.`,
    );
  }
  if (!gates.non_goals_explicit) depthFindings.push('Readiness gate non_goals_explicit is false.');
  if (!gates.decision_boundaries_explicit) {
    depthFindings.push('Readiness gate decision_boundaries_explicit is false.');
  }
  if (specText) {
    if (!hasNonPlaceholderSection(specText, 'Out-of-Scope')) {
      depthFindings.push('Spec Out-of-Scope / Non-Goals section is missing or placeholder-only.');
    }
    if (!hasNonPlaceholderSection(specText, 'Decision Boundaries')) {
      depthFindings.push('Spec Decision Boundaries section is missing or placeholder-only.');
    }
    if (!hasNonPlaceholderSection(specText, 'Pressure-Pass Findings')) {
      depthFindings.push('Spec Pressure-Pass Findings section is missing or placeholder-only.');
    }
  }
  const depthAxis = {
    status: depthFindings.length === 0 ? 'pass' : 'weak',
    metrics: {
      rounds_with_depth_signals: roundsWithDepthSignals,
      total_rounds: rounds.length,
      non_goals_explicit: Boolean(gates.non_goals_explicit),
      decision_boundaries_explicit: Boolean(gates.decision_boundaries_explicit),
    },
    findings: depthFindings,
  };

  // Axis 3: Assumption probing
  const assumptionFindings = [];
  const assumptionSignalRx = /assum|가정|전제|contrarian|belief|믿음/i;
  const hasContrarianOrAssumptionRound = rounds.some(
    (r) =>
      r.challenge_mode === 'contrarian' ||
      assumptionSignalRx.test(`${r.question || ''} ${r.notes || ''}`),
  );
  if (!gates.assumption_probed) {
    assumptionFindings.push('Readiness gate assumption_probed is false.');
  }
  if (!hasContrarianOrAssumptionRound) {
    assumptionFindings.push(
      'No contrarian challenge mode or explicit assumption probe detected in round records.',
    );
  }
  if (specText && !hasNonPlaceholderSection(specText, 'Assumptions Exposed')) {
    assumptionFindings.push('Spec Assumptions Exposed & Resolutions section is missing or placeholder-only.');
  }
  const assumptionAxis = {
    status: assumptionFindings.length === 0 ? 'pass' : 'weak',
    metrics: {
      assumption_probed_gate: Boolean(gates.assumption_probed),
      challenge_modes_used: state.challenge_modes_used || [],
      assumption_round_detected: hasContrarianOrAssumptionRound,
    },
    findings: assumptionFindings,
  };

  // Axis 4: Follow-up pressure (stay on seam vs 1-round-per-dimension rotation)
  const followupFindings = [];
  const { consecutiveSameDimFollowups, maxSameDimStreak } =
    countConsecutiveSameDimFollowups(rounds);
  if (!gates.pressure_pass_complete) {
    followupFindings.push('Readiness gate pressure_pass_complete is false.');
  }
  if (rounds.length >= 3 && consecutiveSameDimFollowups === 0) {
    followupFindings.push(
      'Zero consecutive same-dimension follow-ups detected (pure dimension rotation without staying on an unresolved seam).',
    );
  }
  const followupAxis = {
    status: followupFindings.length === 0 ? 'pass' : 'weak',
    metrics: {
      consecutive_same_dim_followups: consecutiveSameDimFollowups,
      max_same_dim_streak: maxSameDimStreak,
      dimension_sequence: rounds.map((r) => r.target_dimension),
      pressure_pass_complete: Boolean(gates.pressure_pass_complete),
    },
    findings: followupFindings,
  };

  // Axis 5: Phase 5 HTML visualization depth
  const htmlFindings = [];
  let reportValidation = null;

  if (!resolvedReport || !existsSync(resolvedReport)) {
    htmlFindings.push(
      `HTML report not found (${resolvedReport || 'no report path recorded'}).`,
    );
  } else {
    reportValidation = validateReportFile(resolvedReport, { strict: true });
    if (!reportValidation.valid) {
      htmlFindings.push(...reportValidation.errors);
    }
  }
  const depthInfo =
    resolvedReport && existsSync(resolvedReport)
      ? inspectHtmlDepth(readFileSync(resolvedReport, 'utf-8'))
      : null;
  const htmlAxis = {
    status: htmlFindings.length === 0 ? 'pass' : 'weak',
    metrics: {
      report_exists: Boolean(resolvedReport && existsSync(resolvedReport)),
      svg_count: reportValidation?.metrics?.svgCount ?? 0,
      interactive_buttons: reportValidation?.metrics?.interactiveButtons ?? 0,
      template_placeholders_remaining: depthInfo?.templatePlaceholdersRemaining ?? 0,
      has_tap_inspect_or_stepper: depthInfo?.hasTapInspectOrStepper ?? false,
      has_evidence_tags: depthInfo?.hasEvidenceTags ?? false,
    },
    findings: htmlFindings,
  };

  const axes = {
    question_count_pressure: questionCountAxis,
    depth_pressure: depthAxis,
    assumption_probing: assumptionAxis,
    followup_pressure: followupAxis,
    html_visualization_depth: htmlAxis,
  };

  const weakAxes = Object.entries(axes)
    .filter(([, result]) => result.status !== 'pass')
    .map(([name]) => name);

  return {
    state_path: statePath,
    interview_id: state.interview_id,
    slug: state.slug,
    profile: state.profile,
    type: state.type,
    current_phase: state.current_phase,
    artifacts: {
      spec_present: Boolean(specText),
      transcript_present: Boolean(transcriptText),
      report_present: Boolean(resolvedReport && existsSync(resolvedReport)),
    },
    axes,
    weak_axes: weakAxes,
    weak_axis_count: weakAxes.length,
    escalation_triggered: weakAxes.length >= 2,
    verdict:
      weakAxes.length >= 2 ? 'phase2_split_recommended' : 'single_skill_sufficient',
  };
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function parseBoolFlag(val) {
  if (val === undefined) return undefined;
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  throw new Error(`Expected boolean (true|false), got "${val}"`);
}

function readStdin() {
  return readFileSync(0, 'utf-8');
}

function runCli(argv = process.argv.slice(2)) {
  const { positional, flags } = parseArgs(argv);
  const cmd = positional[0];
  const cwd = flags.cwd ? String(flags.cwd) : process.cwd();

  if (!cmd || cmd === 'help' || flags.help) {
    process.stdout.write(
      [
        'deep-interview helper CLI (zero-dependency Node.js)',
        '',
        'Commands:',
        '  config          [--profile quick|standard|deep] [--cwd <dir>]',
        '  init            --idea <text> [--profile ...] [--type greenfield|brownfield] [--slug <slug>] [--report] [--cwd <dir>]',
        '  set-gate        [--id <id|latest>] [--oversized-summary not_needed|needed|recorded] [--non-goals true|false] [--decision-boundaries true|false] [--assumption-probed true|false] [--pressure-pass true|false] [--closure-audit true|false] [--cwd <dir>]',
        '  record-fact     [--id <id|latest>] --source from-code-auto|from-code|from-research --summary <text> [--evidence <text>] [--cwd <dir>]',
        '  record-round    [--id <id|latest>] --input <json> [--cwd <dir>]',
        '  status          [--id <id|latest>] [--cwd <dir>]',
        '  validate-report --file <html-path> [--strict]',
        '  audit           [--id <id|latest>] [--spec-path <p>] [--transcript-path <p>] [--report-path <p>] [--fail-on-escalation] [--cwd <dir>]',
        '  close           [--id <id|latest>] --outcome crystallized|early_exit|hard_cap|aborted|blocked [--spec-path <p>] [--transcript-path <p>] [--report-path <p>] [--residual-risk <text>] [--cwd <dir>]',
      ].join('\n') + '\n',
    );
    return 0;
  }

  switch (cmd) {
    case 'config': {
      const result = loadRuntimeConfig({
        cwd,
        profileOverride: typeof flags.profile === 'string' ? flags.profile : undefined,
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    case 'init': {
      const result = initSession({
        cwd,
        idea: flags.idea,
        profile: typeof flags.profile === 'string' ? flags.profile : undefined,
        type: typeof flags.type === 'string' ? flags.type : 'greenfield',
        slug: typeof flags.slug === 'string' ? flags.slug : undefined,
        reportAuto: Boolean(flags.report),
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    case 'set-gate': {
      const result = setGates({
        cwd,
        id: typeof flags.id === 'string' ? flags.id : 'latest',
        updates: {
          oversizedSummary:
            typeof flags['oversized-summary'] === 'string'
              ? flags['oversized-summary']
              : undefined,
          nonGoals: parseBoolFlag(flags['non-goals']),
          decisionBoundaries: parseBoolFlag(flags['decision-boundaries']),
          assumptionProbed: parseBoolFlag(flags['assumption-probed']),
          pressurePass: parseBoolFlag(flags['pressure-pass']),
          closureAudit: parseBoolFlag(flags['closure-audit']),
        },
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    case 'record-fact': {
      const result = recordFact({
        cwd,
        id: typeof flags.id === 'string' ? flags.id : 'latest',
        source: flags.source,
        summary: flags.summary,
        evidence: typeof flags.evidence === 'string' ? flags.evidence : undefined,
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    case 'record-round': {
      const raw = typeof flags.input === 'string' ? flags.input : readStdin();
      const payload = JSON.parse(raw);
      const result = recordRound({
        cwd,
        id: typeof flags.id === 'string' ? flags.id : 'latest',
        payload,
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    case 'status': {
      const { statePath, state } = readState(
        cwd,
        typeof flags.id === 'string' ? flags.id : 'latest',
      );
      process.stdout.write(
        `${JSON.stringify({ state_path: statePath, state, evaluation: evaluateSession(state) }, null, 2)}\n`,
      );
      return 0;
    }
    case 'validate-report': {
      const file = typeof flags.file === 'string' ? flags.file : positional[1];
      if (!file) throw new Error('Missing required --file <html-path>');
      const result = validateReportFile(file, { strict: Boolean(flags.strict) });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return result.valid ? 0 : 1;
    }
    case 'audit': {
      const result = auditSession({
        cwd,
        id: typeof flags.id === 'string' ? flags.id : 'latest',
        specPath: typeof flags['spec-path'] === 'string' ? flags['spec-path'] : undefined,
        transcriptPath:
          typeof flags['transcript-path'] === 'string' ? flags['transcript-path'] : undefined,
        reportPath: typeof flags['report-path'] === 'string' ? flags['report-path'] : undefined,
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      if (flags['fail-on-escalation'] && result.escalation_triggered) {
        return 1;
      }
      return 0;
    }
    case 'close': {
      const result = closeSession({
        cwd,
        id: typeof flags.id === 'string' ? flags.id : 'latest',
        outcome: flags.outcome,
        specPath: typeof flags['spec-path'] === 'string' ? flags['spec-path'] : undefined,
        transcriptPath:
          typeof flags['transcript-path'] === 'string' ? flags['transcript-path'] : undefined,
        reportPath:
          typeof flags['report-path'] === 'string' ? flags['report-path'] : undefined,
        residualRisk:
          typeof flags['residual-risk'] === 'string' ? flags['residual-risk'] : undefined,
      });
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      return 0;
    }
    default:
      throw new Error(`Unknown command "${cmd}". Run with --help for usage.`);
  }
}

const isMain = Boolean(
  process.argv[1] &&
    realpathSync(resolve(process.argv[1])) ===
      realpathSync(fileURLToPath(import.meta.url)),
);

if (isMain) {
  try {
    const code = runCli();
    process.exit(code);
  } catch (err) {
    process.stderr.write(
      `${JSON.stringify({ error: err.message, ...(err.code ? { code: err.code } : {}) })}\n`,
    );
    process.exit(1);
  }
}
