import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

test('production build and canonical root are both required', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'auditbench-ga-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ['scripts/build-landing.mjs', 'landing']) {
    cpSync(new URL('../' + path, import.meta.url), join(cwd, path), { recursive: true });
  }
  const id = 'G-' + '0'.repeat(10);
  function build(CONTEXT, GA_MEASUREMENT_ID) {
    execFileSync(process.execPath, ['scripts/build-landing.mjs'], {
      cwd, env: { CONTEXT, GA_MEASUREMENT_ID },
    });
    return readFileSync(join(cwd, 'landing-dist/index.html'), 'utf8');
  }
  assert.doesNotMatch(build('deploy-preview', id), /analytics.js/);
  assert.doesNotMatch(build('production', ''), /analytics.js/);
  assert.doesNotMatch(build('production', 'invalid'), /analytics.js/);
  assert.ok(build('production', id).includes('data-id="' + id + '"'));
  const js = readFileSync(join(cwd, 'landing-dist/analytics.js'), 'utf8');
  const origin = 'https://auditbench.axvrma.com';
  const scripts = [];
  const window = {};
  const document = { currentScript: { dataset: { id } }, createElement: () => ({}),
    head: { appendChild: s => scripts.push(s) } };
  for (const location of [{origin, pathname:'/app'}, {origin:'https://preview.example', pathname:'/'}, {origin, pathname:'/'}]) {
    runInNewContext(js, { document, location, window });
  }
  assert.equal(scripts.length, 1);
  assert.equal(window.dataLayer[1][2].send_page_view, false);
  assert.equal(window.dataLayer[2][1], 'page_view');
  assert.equal(window.dataLayer[2][2].send_to, id);
});
