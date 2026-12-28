#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '..');
export const SOURCE_SKILL_DIR = join(REPO_ROOT, 'skills', 'deep-interview');

export const SUPPORTED_AGENTS = ['claude', 'antigravity', 'opencode', 'codex'];

export const AGENT_ALIASES = {
  'claude-code': 'claude',
  'gemini-desktop': 'antigravity',
  'opencode-desktop': 'opencode',
  'codex-cli': 'codex',
  'codex-desktop': 'codex',
  'gpt-desktop': 'codex',
};

export function normalizeAgentName(agent) {
  const key = String(agent || '').trim().toLowerCase();
  return AGENT_ALIASES[key] || key;
}

export function resolveInstallPath({
  agent,
  scope = 'project',
  targetDir = process.cwd(),
  homeDir = homedir(),
}) {
  const baseTarget = resolve(targetDir);
  const baseHome = resolve(homeDir);
  if (scope !== 'project' && scope !== 'global') {
    throw new Error(`Invalid --scope "${scope}": expected "project" or "global"`);
  }

  const canonicalAgent = normalizeAgentName(agent);
  switch (canonicalAgent) {
    case 'claude':
      return scope === 'project'
        ? join(baseTarget, '.claude', 'skills', 'deep-interview')
        : join(baseHome, '.claude', 'skills', 'deep-interview');
    case 'antigravity':
      return scope === 'project'
        ? join(baseTarget, '.agents', 'skills', 'deep-interview')
        : join(baseHome, '.gemini', 'config', 'skills', 'deep-interview');
    case 'opencode':
      return scope === 'project'
        ? join(baseTarget, '.opencode', 'skills', 'deep-interview')
        : join(baseHome, '.config', 'opencode', 'skills', 'deep-interview');
    case 'codex':
      return scope === 'project'
        ? join(baseTarget, '.codex', 'skills', 'deep-interview')
        : join(baseHome, '.codex', 'skills', 'deep-interview');
    default:
      throw new Error(
        `Invalid --agent "${agent}": expected one of ${SUPPORTED_AGENTS.join(', ')}, all (aliases: ${Object.keys(AGENT_ALIASES).join(', ')})`,
      );
  }
}

function readPackageVersion() {
  try {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf-8'));
    return pkg.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

export function checkInstallation(destDir) {
  const required = [
    join(destDir, 'SKILL.md'),
    join(destDir, 'scripts', 'di.mjs'),
    join(destDir, 'references', 'platform-adapters.md'),
    join(destDir, 'references', 'report-blueprint.md'),
    join(destDir, 'references', 'spec-template.md'),
    join(destDir, 'references', 'state-schema.md'),
    join(destDir, 'templates', 'report-shell.html'),
  ];
  const missing = required.filter((p) => !existsSync(p));
  if (missing.length > 0) {
    return { ok: false, path: destDir, missing };
  }

  try {
    const out = execFileSync(
      process.execPath,
      [join(destDir, 'scripts', 'di.mjs'), 'config'],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const parsed = JSON.parse(out);
    return {
      ok: Boolean(parsed && parsed.profile),
      path: destDir,
      missing: [],
      di_profile: parsed.profile,
    };
  } catch (err) {
    return {
      ok: false,
      path: destDir,
      missing: [],
      error: err.message,
    };
  }
}

export function runInstall({
  agent = 'all',
  scope = 'project',
  targetDir = process.cwd(),
  homeDir = homedir(),
  check = false,
  uninstall = false,
  dryRun = false,
} = {}) {
  const agents =
    agent === 'all'
      ? SUPPORTED_AGENTS
      : [
          ...new Set(
            String(agent ?? '')
              .split(',')
              .map((a) => normalizeAgentName(a))
              .filter(Boolean),
          ),
        ];

  if (agents.length === 0) {
    throw new Error(
      `Invalid --agent "${agent}": expected one of ${SUPPORTED_AGENTS.join(', ')}, all (aliases: ${Object.keys(AGENT_ALIASES).join(', ')})`,
    );
  }

  for (const a of agents) {
    if (!SUPPORTED_AGENTS.includes(a)) {
      throw new Error(
        `Invalid --agent "${a}": expected one of ${SUPPORTED_AGENTS.join(', ')}, all (aliases: ${Object.keys(AGENT_ALIASES).join(', ')})`,
      );
    }
  }

  const version = readPackageVersion();
  const results = [];

  for (const a of agents) {
    const dest = resolveInstallPath({ agent: a, scope, targetDir, homeDir });

    if (check) {
      results.push({ agent: a, scope, action: 'check', ...checkInstallation(dest) });
      continue;
    }

    if (uninstall) {
      const existed = existsSync(dest);
      if (!dryRun && existed) {
        rmSync(dest, { recursive: true, force: true });
      }
      results.push({
        agent: a,
        scope,
        action: dryRun ? 'dry-run-uninstall' : 'uninstall',
        path: dest,
        removed: existed,
      });
      continue;
    }

    if (!existsSync(SOURCE_SKILL_DIR)) {
      throw new Error(`Source skill directory missing: ${SOURCE_SKILL_DIR}`);
    }

    if (dryRun) {
      results.push({
        agent: a,
        scope,
        action: 'dry-run-install',
        source: SOURCE_SKILL_DIR,
        path: dest,
      });
      continue;
    }

    mkdirSync(dirname(dest), { recursive: true });
    if (existsSync(dest)) {
      rmSync(dest, { recursive: true, force: true });
    }
    cpSync(SOURCE_SKILL_DIR, dest, { recursive: true, force: true });
    writeFileSync(
      join(dest, '.installed-from.json'),
      `${JSON.stringify(
        {
          name: 'deep-interview',
          version,
          repository: 'https://github.com/log-just/deep-interview',
          agent: a,
          scope,
          installed_at: new Date().toISOString(),
        },
        null,
        2,
      )}\n`,
      'utf-8',
    );

    const verification = checkInstallation(dest);
    results.push({
      agent: a,
      scope,
      action: 'install',
      path: dest,
      verified: verification.ok,
      ...(verification.ok ? {} : { verification }),
    });
  }

  const ok = results.every((r) => {
    if (r.action === 'check') return r.ok;
    if (r.action === 'install') return r.verified;
    return true;
  });

  return { ok, version, results };
}

function parseArgs(argv) {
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
    }
  }
  return flags;
}

const isMain = Boolean(
  process.argv[1] &&
    realpathSync(resolve(process.argv[1])) ===
      realpathSync(fileURLToPath(import.meta.url)),
);

if (isMain) {
  const flags = parseArgs(process.argv.slice(2));
  if (flags.help) {
    process.stdout.write(
      [
        'deep-interview cross-platform skill installer',
        '',
        'Usage:',
        '  node scripts/install.mjs [--agent claude|antigravity|opencode|codex|all] [--scope project|global] [--target <dir>] [--check] [--uninstall] [--dry-run]',
        '',
        'Aliases:',
        '  claude-code      -> claude',
        '  gemini-desktop   -> antigravity',
        '  opencode-desktop -> opencode',
        '  codex-cli        -> codex',
        '  codex-desktop    -> codex',
        '  gpt-desktop      -> codex (Codex Desktop local path; see INSTALL.md for ChatGPT Desktop bundle upload)',
      ].join('\n') + '\n',
    );
    process.exit(0);
  }

  try {
    const summary = runInstall({
      agent: typeof flags.agent === 'string' ? flags.agent : 'all',
      scope: typeof flags.scope === 'string' ? flags.scope : 'project',
      targetDir: typeof flags.target === 'string' ? flags.target : process.cwd(),
      homeDir: typeof flags.home === 'string' ? flags.home : homedir(),
      check: Boolean(flags.check),
      uninstall: Boolean(flags.uninstall),
      dryRun: Boolean(flags['dry-run']),
    });
    process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
    process.exit(summary.ok ? 0 : 1);
  } catch (err) {
    process.stderr.write(`${JSON.stringify({ ok: false, error: err.message })}\n`);
    process.exit(1);
  }
}
