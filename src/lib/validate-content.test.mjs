import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const projectRoot = process.cwd();
const validatorPath = path.join(projectRoot, 'scripts', 'validate-content.mjs');
const exportPath = path.join(projectRoot, 'docs', 'content-articles-export.json');

function runValidator(contentPath) {
  return spawnSync(process.execPath, [validatorPath, '--content', contentPath, '--profile=site'], {
    cwd: projectRoot,
    encoding: 'utf8',
  });
}

test('validate-content accepts the current export', () => {
  const result = runValidator(exportPath);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Errors: 0/);
});

test('validate-content rejects title over 60 and out-of-bounds descriptions', () => {
  const records = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
  const en = records.find((item) => item.locale === 'en');
  const zh = records.find((item) => item.locale === 'zh');
  assert.ok(en && zh);

  en.seoTitle = 'A'.repeat(61);
  en.seoDescription = 'Too short description';
  zh.seoDescription = '字'.repeat(91);

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-validate-'));
  const tempFile = path.join(tempDir, 'content.json');
  fs.writeFileSync(tempFile, JSON.stringify(records), 'utf8');

  try {
    const result = runValidator(tempFile);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /\[seo-title-length\].*required 1-60/);
    assert.match(result.stdout, /\[seo-description-length\].*required 120-160/);
    assert.match(result.stdout, /\[seo-description-length\].*required 70-90/);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
