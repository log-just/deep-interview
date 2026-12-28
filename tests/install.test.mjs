import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { normalizeAgentName, resolveInstallPath, runInstall } from '../scripts/install.mjs';

const tempDirs = [];
function makeTempDir(prefix = 'di-install-') {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('cross-platform installer (Claude Code / Antigravity & Gemini Desktop / OpenCode2 & Desktop / Codex & GPT Desktop)', () => {
  it('installs, verifies, reinstalls idempotently, and uninstalls for project scope across all 4 canonical agents', () => {
    const targetDir = makeTempDir('proj-');
    const homeDir = makeTempDir('home-');

    const dry = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir, dryRun: true });
    assert.equal(dry.ok, true);
    assert.equal(dry.results.length, 4);
    assert.equal(existsSync(join(targetDir, '.claude', 'skills', 'deep-interview')), false);
    assert.equal(existsSync(join(targetDir, '.codex', 'skills', 'deep-interview')), false);

    const installed = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir });
    assert.equal(installed.ok, true);
    assert.equal(installed.results.length, 4);
    for (const r of installed.results) {
      assert.equal(r.verified, true);
      assert.ok(existsSync(join(r.path, 'SKILL.md')));
      assert.ok(existsSync(join(r.path, 'scripts', 'di.mjs')));
      assert.ok(existsSync(join(r.path, 'templates', 'report-shell.html')));
      const meta = JSON.parse(readFileSync(join(r.path, '.installed-from.json'), 'utf-8'));
      assert.equal(meta.name, 'deep-interview');
      assert.equal(meta.scope, 'project');
    }

    // Codex and Antigravity project paths remain isolated
    assert.ok(existsSync(join(targetDir, '.agents', 'skills', 'deep-interview', 'SKILL.md')));
    assert.ok(existsSync(join(targetDir, '.codex', 'skills', 'deep-interview', 'SKILL.md')));

    // Check command succeeds
    const checked = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir, check: true });
    assert.equal(checked.ok, true);

    // Reinstall is idempotent
    const reinstalled = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir });
    assert.equal(reinstalled.ok, true);

    // Uninstall removes cleanly
    const removed = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir, uninstall: true });
    assert.equal(removed.ok, true);
    assert.equal(existsSync(join(targetDir, '.claude', 'skills', 'deep-interview')), false);
    assert.equal(existsSync(join(targetDir, '.agents', 'skills', 'deep-interview')), false);
    assert.equal(existsSync(join(targetDir, '.opencode', 'skills', 'deep-interview')), false);
    assert.equal(existsSync(join(targetDir, '.codex', 'skills', 'deep-interview')), false);
  });

  it('maps global paths accurately for Claude, Antigravity, OpenCode2, and Codex', () => {
    const targetDir = makeTempDir('proj-g-');
    const homeDir = makeTempDir('home-g-');

    assert.equal(
      resolveInstallPath({ agent: 'claude', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.claude', 'skills', 'deep-interview'),
    );
    assert.equal(
      resolveInstallPath({ agent: 'antigravity', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.gemini', 'config', 'skills', 'deep-interview'),
    );
    assert.equal(
      resolveInstallPath({ agent: 'opencode', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.config', 'opencode', 'skills', 'deep-interview'),
    );
    assert.equal(
      resolveInstallPath({ agent: 'codex', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.codex', 'skills', 'deep-interview'),
    );

    const res = runInstall({ agent: 'all', scope: 'global', targetDir, homeDir });
    assert.equal(res.ok, true);
    const check = runInstall({ agent: 'all', scope: 'global', targetDir, homeDir, check: true });
    assert.equal(check.ok, true);
  });

  it('resolves desktop and CLI aliases without duplicating install targets', () => {
    const targetDir = makeTempDir('proj-alias-');
    const homeDir = makeTempDir('home-alias-');

    assert.equal(normalizeAgentName('gemini-desktop'), 'antigravity');
    assert.equal(normalizeAgentName('opencode-desktop'), 'opencode');
    assert.equal(normalizeAgentName('codex-cli'), 'codex');
    assert.equal(normalizeAgentName('codex-desktop'), 'codex');
    assert.equal(normalizeAgentName('gpt-desktop'), 'codex');

    assert.equal(
      resolveInstallPath({ agent: 'gemini-desktop', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.gemini', 'config', 'skills', 'deep-interview'),
    );
    assert.equal(
      resolveInstallPath({ agent: 'opencode-desktop', scope: 'project', targetDir, homeDir }),
      join(targetDir, '.opencode', 'skills', 'deep-interview'),
    );
    assert.equal(
      resolveInstallPath({ agent: 'gpt-desktop', scope: 'global', targetDir, homeDir }),
      join(homeDir, '.codex', 'skills', 'deep-interview'),
    );

    // Comma-separated aliases mapping to the same canonical target deduplicate cleanly
    const deduped = runInstall({
      agent: 'codex,codex-desktop,gpt-desktop,gemini-desktop,opencode-desktop',
      scope: 'project',
      targetDir,
      homeDir,
    });
    assert.equal(deduped.ok, true);
    assert.equal(deduped.results.length, 3);
    assert.deepEqual(
      deduped.results.map((r) => r.agent),
      ['codex', 'antigravity', 'opencode'],
    );
  });

  it('rejects empty --agent inputs and detects missing spec-template.md / state-schema.md on --check', () => {
    const targetDir = makeTempDir('proj-err-');
    const homeDir = makeTempDir('home-err-');

    assert.throws(() => runInstall({ agent: '', scope: 'project', targetDir, homeDir }), /Invalid --agent/);
    assert.throws(() => runInstall({ agent: ' , ', scope: 'project', targetDir, homeDir }), /Invalid --agent/);

    const installed = runInstall({ agent: 'codex', scope: 'project', targetDir, homeDir });
    assert.equal(installed.ok, true);

    rmSync(join(targetDir, '.codex', 'skills', 'deep-interview', 'references', 'spec-template.md'));
    const failedCheck = runInstall({ agent: 'codex', scope: 'project', targetDir, homeDir, check: true });
    assert.equal(failedCheck.ok, false);
    assert.ok(failedCheck.results[0].missing.some((p) => p.endsWith('spec-template.md')));
  });
});
