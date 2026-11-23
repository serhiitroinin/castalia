import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseVerdict, unblindL2, unblindL3, VerdictError, type Judgement, type L2Manifest, type L3Key, type Level } from './judging.js';
import { readJson, roundDir, write, writeJson } from './runs.js';
import type { L2Verdict, L3Verdict } from './schema.js';

export interface IngestOptions {
  readonly batch: string;
  readonly round: number;
  readonly judge: string;
  readonly file: string;
  readonly level?: Level;
}

/** Validate a judge's verdict, unblind it and store it under round-NN/verdicts/<level>/<judge>.json. */
export function ingest(o: IngestOptions): { level: Level; judgements: Judgement[]; stored: string } {
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(o.judge)) throw new VerdictError(`judge id "${o.judge}": use letters, digits, . _ -`);
  const dir = roundDir(o.batch, o.round);
  if (!existsSync(dir)) throw new VerdictError(`no round ${o.round} for batch ${o.batch}`);
  const text = readFileSync(o.file, 'utf8');
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  } catch (err) {
    throw new VerdictError(`${o.file}: not JSON (${(err as Error).message})`);
  }
  const level = o.level ?? ((json as { level?: unknown })?.level === 'l3' ? 'l3' : 'l2');
  const verdict = parseVerdict(json, level);
  let judgements: Judgement[];
  if (level === 'l2') {
    const mf = join(dir, 'l2', 'manifest.json');
    if (!existsSync(mf)) throw new VerdictError(`round ${o.round} has no L2 packet (run prepare --level l2)`);
    judgements = unblindL2(verdict as L2Verdict, readJson<L2Manifest>(mf), o.judge);
  } else {
    const kf = join(dir, 'l3', 'key.json');
    if (!existsSync(kf)) throw new VerdictError(`round ${o.round} has no L3 key (run prepare --level l3)`);
    judgements = unblindL3(verdict as L3Verdict, readJson<L3Key>(kf), o.judge);
  }
  const vdir = join(dir, 'verdicts', level);
  write(join(vdir, `${o.judge}.raw.json`), text);
  const stored = join(vdir, `${o.judge}.json`);
  writeJson(stored, judgements);
  return { level, judgements, stored };
}

/** All stored (unblinded) judgements of a round and level. */
export function loadJudgements(batch: string, round: number, level: Level): Judgement[] {
  const vdir = join(roundDir(batch, round), 'verdicts', level);
  if (!existsSync(vdir)) return [];
  return readdirSync(vdir)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.raw.json'))
    .sort()
    .flatMap((f) => readJson<Judgement[]>(join(vdir, f)));
}
