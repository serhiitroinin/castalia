// Phase 0 research pipeline. Usage: node run.mjs [fetch|harvest|usage|build]  (no argument = all stages)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fetchAll, DL } from './lib/fetch.mjs';
import { harvestAll } from './lib/harvest.mjs';
import { scanUsage } from './lib/usage.mjs';
import { build } from './lib/build.mjs';

const stage = process.argv[2] || 'all';
const USAGE_CACHE = `${DL}usage-hits.json`;
const run = (s) => stage === 'all' || stage === s;

if (run('fetch')) await fetchAll();
if (run('harvest')) harvestAll();
let usage;
if (run('usage') || (run('build') && !existsSync(USAGE_CACHE))) {
  usage = scanUsage();
  writeFileSync(USAGE_CACHE, JSON.stringify(usage));
  console.log(`[usage] ${usage.filesScanned} files, ${usage.hits.length} icon imports`);
}
if (run('build')) build(usage || JSON.parse(readFileSync(USAGE_CACHE, 'utf8')));
