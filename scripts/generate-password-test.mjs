import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const root = fileURLToPath(new URL('..', import.meta.url));
const runner = join(root, 'scripts', 'generate-password.mjs');

function run(args) {
  try {
    const stdout = execFileSync(process.execPath, [runner, ...args], { encoding: 'utf8' });
    return { code: 0, stdout };
  } catch (e) {
    return { code: e.status ?? 1, stdout: e.stdout ?? '' };
  }
}

function tmp() {
  const dir = join(tmpdir(), `gp-test-${randomUUID()}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

test('default output is redacted and contains no passwords', () => {
  const r = run(['--length', '12', '--count', '2', '--standard', 'nist', '--sets', 'A-Z,a-z,0-9,#$%']);
  assert.equal(r.code, 0);
  assert.match(r.stdout, /Redacted/);
  assert.ok(!/[A-Za-z0-9]{12}/.test(r.stdout));
});

test('--plaintext prints passwords explicitly (opt-in)', () => {
  const r = run(['--length', '10', '--count', '1', '--standard', 'custom', '--sets', 'A-Z,0-9', '--plaintext']);
  assert.equal(r.code, 0);
  const parts = r.stdout.trim().split('\n');
  assert.equal(parts.length, 1);
  assert.match(parts[0], /^[A-Z0-9]{10}$/);
});

test('--out writes a local file and refuses to overwrite by default', () => {
  const dir = tmp();
  const out = join(dir, 'secrets.txt');
  const r = run(['--length', '10', '--count', '1', '--standard', 'custom', '--sets', 'A-Z,0-9', '--out', out]);
  assert.equal(r.code, 0);
  assert.ok(existsSync(out));
  assert.match(readFileSync(out, 'utf8'), /^[A-Z0-9]{10}$/);
  const r2 = run(['--length', '10', '--count', '1', '--standard', 'custom', '--sets', 'A-Z,0-9', '--out', out]);
  assert.equal(r2.code, 1);
  const r3 = run(['--length', '10', '--count', '1', '--standard', 'custom', '--sets', 'A-Z,0-9', '--out', out, '--force']);
  assert.equal(r3.code, 0);
  rmSync(dir, { recursive: true, force: true });
});

test('validation errors exit with code 1 (policy rejection)', () => {
  assert.equal(run(['--length', '5', '--standard', 'pci', '--sets', 'A-Z']).code, 1);
});

test('bounded inputs rejected with code 2 for usage errors', () => {
  assert.equal(run(['--length', '0']).code, 2);
  assert.equal(run(['--count', '0']).code, 2);
});

test('words mode works with explicit list', () => {
  const r = run(['--mode', 'words', '--length', '3', '--words', 'alpha,beta,gamma', '--separator', '-', '--plaintext']);
  assert.equal(r.code, 0);
  assert.equal(r.stdout.trim().split('-').length, 3);
});

test('words mode requires a wordlist', () => {
  assert.equal(run(['--mode', 'words', '--length', '3']).code, 1);
});

test('pin mode produces digits', () => {
  const r = run(['--mode', 'pin', '--length', '6', '--plaintext']);
  assert.equal(r.code, 0);
  assert.match(r.stdout.trim(), /^[0-9]{6}$/);
});

test('unknown option is a usage error', () => {
  assert.equal(run(['--bogus']).code, 2);
});
