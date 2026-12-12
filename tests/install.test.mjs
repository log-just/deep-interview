import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { resolveInstallPath, runInstall } from '../scripts/install.mjs';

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

describe('cross-platform installer (Claude Code / Antigravity / OpenCode2)', () => {
  it('installs, verifies, reinstalls idempotently, and uninstalls for project scope across all 3 agents', () => {
    const targetDir = makeTempDir('proj-');
    const homeDir = makeTempDir('home-');

    const dry = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir, dryRun: true });
    assert.equal(dry.ok, true);
    assert.equal(dry.results.length, 3);
    assert.equal(existsSync(join(targetDir, '.claude', 'skills', 'deep-interview')), false);

    const installed = runInstall({ agent: 'all', scope: 'project', targetDir, homeDir });
    assert.equal(installed.ok, true);
    for (const r of installed.results) {
      assert.equal(r.verified, true);
      assert.ok(existsSync(join(r.path, 'SKILL.md')));
      assert.ok(existsSync(join(r.path, 'scripts', 'di.mjs')));
      assert.ok(existsSync(join(r.path, 'templates', 'report-shell.html')));
      const meta = JSON.parse(readFileSync(join(r.path, '.installed-from.json'), 'utf-8'));
      assert.equal(meta.name, 'deep-interview');
      assert.equal(meta.scope, 'project');
    }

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
  });

  it('maps global paths accurately for Claude, Antigravity, and OpenCode2', () => {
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

    const res = runInstall({ agent: 'all', scope: 'global', targetDir, homeDir });
    assert.equal(res.ok, true);
    const check = runInstall({ agent: 'all', scope: 'global', targetDir, homeDir, check: true });
    assert.equal(check.ok, true);
  });
});
