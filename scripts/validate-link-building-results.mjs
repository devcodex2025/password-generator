#!/usr/bin/env node
/**
 * Validate link_building_results.json against the link-building skill schema.
 *
 * Usage: node scripts/validate-link-building-results.mjs [path-to-json]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { summarizeResults, validateResults } from './lib/validate-link-building-results.mjs';

const file = process.argv[2] || 'link_building_results.json';
const abs = path.resolve(process.cwd(), file);

if (!fs.existsSync(abs)) {
  console.error(`File not found: ${file}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(abs, 'utf8'));
} catch (error) {
  console.error(`Invalid JSON in ${file}: ${error.message}`);
  process.exit(1);
}

const errors = validateResults(data);
const summary = summarizeResults(data);
if (errors.length > 0) {
  console.error(`Validation failed for ${file}: ${errors.length} issue(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Validation passed: ${file} (${summary.total} records; statuses: ${JSON.stringify(summary.byStatus)}; rel: ${JSON.stringify(summary.byRel)})`,
);
