import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateResults } from '../../scripts/lib/validate-link-building-results.mjs';

const validRecord = {
  timestamp: '2026-12-29T00:00:00Z',
  site_url: 'https://example.org',
  donor_type: 'directory',
  action: 'product_submission',
  target_url: 'https://www.generatepasswordto.me/en',
  status: 'candidate',
};

test('valid record passes validation', () => {
  assert.deepEqual(validateResults([validRecord]), []);
});

test('required fields are enforced', () => {
  const errors = validateResults([{ ...validRecord, status: undefined }]);
  assert.ok(errors.some((error) => error.includes('missing required field "status"')));
});

test('unknown status is rejected', () => {
  const errors = validateResults([{ ...validRecord, status: 'verified' }]);
  assert.ok(errors.some((error) => error.includes('invalid status')));
});

test('non-absolute URLs are rejected', () => {
  const errors = validateResults([
    { ...validRecord, site_url: '/relative', target_url: 'not-a-url', posted_url: 'still-not-a-url' },
  ]);
  assert.equal(errors.filter((error) => error.includes('absolute http(s) URL')).length, 3);
});

test('timestamp, link_rel and score constraints are enforced', () => {
  const errors = validateResults([
    {
      ...validRecord,
      timestamp: '2026-12-29',
      link_rel: 'follow',
      http_status: 99,
      relevance_score: 11,
    },
  ]);
  assert.ok(errors.some((error) => error.includes('timestamp')));
  assert.ok(errors.some((error) => error.includes('link_rel')));
  assert.ok(errors.some((error) => error.includes('http_status')));
  assert.ok(errors.some((error) => error.includes('relevance_score')));
});

test('root must be an array', () => {
  assert.deepEqual(validateResults({}), ['Root value must be an array']);
});

test('repository log is valid and has selected candidates', () => {
  const logPath = fileURLToPath(new URL('../../link_building_results.json', import.meta.url));
  const data = JSON.parse(fs.readFileSync(logPath, 'utf8'));
  assert.deepEqual(validateResults(data), []);
  assert.ok(data.filter((record) => record.status === 'candidate').length >= 12);
  assert.ok(data.some((record) => record.status === 'success' && record.link_rel === 'dofollow'));
});
