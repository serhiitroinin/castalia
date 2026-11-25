#!/usr/bin/env node
import { relative, resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { DEFAULT_JUDGES } from './config.js';
import { collect, formatCollect, judgeRoot, stageForJudges } from './dispatch.js';
import { fakeVerdict } from './fake.js';
import { formatTrajectories, trajectories } from './history.js';
import { resolveIconFiles } from './icons.js';
import { VerdictError, type NamingKey } from './naming.js';
import { evaluate, prepare } from './prepare.js';
import { latestRound, readJson, roundDir, writeJson } from './runs.js';
import { ingest, score } from './score.js';
import type { L1Result } from './l1.js';

const USAGE = `castalia-climb — checks and the blind meaning test (see pipeline/climb/ORCHESTRATION.md)

  l1         --icons <ids|glob>
      Automated checks only (lint, 16px pixel metrics, ink vs the seed set, near-copy). For implementers.
  judge-prep --batch <name> [--icons <ids|glob>] [--judges opus,codex,muse] [--json]
      New round: L1, then a blind naming packet (each icon alone, coded q-NN), one leak-checked copy per judge
      in $TMPDIR/naming-<hash>/<judge>/ and the task text for each.
  collect    --batch <name> [--round N] [--judges opus,codex,muse]
      Ingest every $TMPDIR/naming-<hash>/out/<judge>.json, score, print a table; writes report.md and briefs.
  prepare    --batch <name> [--icons <ids|glob>] [--round N]
      L1 + packet without staging judge copies.
  ingest     --batch <name> --round N --judge <id> --file <verdict.json>
  score      --batch <name> [--round N] [--judges 3] [--json]
  history    --batch <name>
  fake-verdicts --batch <name> [--round N] [--judges a,b,c] [--misread ids] --out <dir>
      Synthetic answers from the KEY (dry runs only — not blind, never a real judge).
`;

const rel = (f: string): string => relative(process.cwd(), f) || '.';
const log = (m: string): void => console.error(m);

function need(v: string | undefined, flag: string): string {
  if (!v) throw new VerdictError(`missing --${flag}\n\n${USAGE}`);
  return v;
}

const roundOf = (batch: string, v: string | undefined): number => {
  if (v !== undefined) {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1) throw new VerdictError(`--round must be a positive integer`);
    return n;
  }
  const r = latestRound(batch);
  if (r === null) throw new VerdictError(`batch ${batch} has no rounds yet`);
  return r;
};

const list = (v: string | undefined, fallback: readonly string[]): string[] =>
  v === undefined ? [...fallback] : v.split(',').map((s) => s.trim()).filter(Boolean);

function printL1(l1: readonly L1Result[], print: (m: string) => void, verbose: boolean): number {
  let failed = 0;
  for (const x of l1) {
    if (!x.ok) failed++;
    print(`${x.ok ? 'ok  ' : 'FAIL'} ${x.icon}`);
    if (!verbose && x.ok) continue;
    for (const f of x.failures) print(`  fail: ${f}`);
    if (verbose) for (const w of x.warnings) print(`  warn: ${w}`);
  }
  return failed;
}

async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  const { values: a } = parseArgs({
    args: rest,
    options: {
      batch: { type: 'string' },
      icons: { type: 'string' },
      round: { type: 'string' },
      judge: { type: 'string' },
      judges: { type: 'string' },
      misread: { type: 'string' },
      file: { type: 'string' },
      out: { type: 'string' },
      json: { type: 'boolean' },
    },
    strict: true,
  });
  // pnpm runs scripts from the package dir; resolve user paths against the caller's cwd.
  const cwd = process.env.INIT_CWD ?? process.cwd();
  const userPath = (p: string): string => resolve(cwd, p);

  switch (cmd) {
    case 'l1': {
      const ev = await evaluate(resolveIconFiles(need(a.icons, 'icons')), log);
      return printL1(ev.l1, console.log, true) ? 1 : 0;
    }
    case 'prepare':
    case 'judge-prep': {
      const batch = need(a.batch, 'batch');
      const r = await prepare({ batch, ...(a.icons ? { icons: a.icons } : {}), ...(a.round ? { round: roundOf(batch, a.round) } : {}), log });
      const print = cmd === 'prepare' ? console.log : log;
      print(`round ${r.round}: L1 ${r.l1.filter((x) => x.ok).length}/${r.l1.length} pass`);
      printL1(r.l1, print, cmd === 'prepare');
      if (!r.packet) {
        console.log(`round ${r.round}: nothing to judge`);
        return 0;
      }
      if (cmd === 'prepare') {
        console.log(`packet (give ONLY a copy of this folder to judges): ${rel(r.packet)}\nkey (never give to judges): ${rel(join(r.dir, 'key.json'))}`);
        return 0;
      }
      const slots = stageForJudges(r.packet, judgeRoot(batch, r.round), list(a.judges, DEFAULT_JUDGES), r.l1.map((x) => x.icon));
      if (a.json) {
        console.log(JSON.stringify({ round: r.round, judges: slots }, null, 2));
        return 0;
      }
      console.log(`round ${r.round}: dispatch ${slots.length} judges in parallel, each with only its own task below`);
      for (const s of slots) console.log(`\n## ${s.judge}\noutput: ${s.out}\ntask:\n${s.task}`);
      return 0;
    }
    case 'collect': {
      const batch = need(a.batch, 'batch');
      const r = collect({ batch, round: roundOf(batch, a.round), judges: list(a.judges, DEFAULT_JUDGES) });
      for (const m of r.missing) log(`missing ${m.judge}: ${m.file}`);
      console.log(formatCollect(r.score));
      console.log(`report: ${rel(r.reportFile)}\nbriefs: ${rel(r.briefsDir)}`);
      return 0;
    }
    case 'ingest': {
      const batch = need(a.batch, 'batch');
      const r = ingest({ batch, round: roundOf(batch, need(a.round, 'round')), judge: need(a.judge, 'judge'), file: userPath(need(a.file, 'file')) });
      console.log(`ingested ${r.answers.length} answer(s) from ${a.judge} → ${rel(r.stored)}`);
      for (const x of r.answers) console.log(`  ${x.icon.padEnd(16)} ${x.guesses.join(', ')}`);
      return 0;
    }
    case 'score': {
      const batch = need(a.batch, 'batch');
      const round = roundOf(batch, a.round);
      const r = score({ batch, round, ...(a.judges ? { expected: Number(a.judges) } : {}) });
      if (a.json) {
        console.log(JSON.stringify(r.score, null, 2));
        return 0;
      }
      console.log(formatCollect(r.score));
      console.log(`report: ${rel(r.reportFile)}\nbriefs: ${r.briefs.length ? r.briefs.map(rel).join(', ') : 'none'}`);
      return 0;
    }
    case 'history': {
      console.log(formatTrajectories(trajectories(need(a.batch, 'batch'))));
      return 0;
    }
    case 'fake-verdicts': {
      const batch = need(a.batch, 'batch');
      const round = roundOf(batch, a.round);
      const out = userPath(need(a.out, 'out'));
      const key = readJson<NamingKey>(join(roundDir(batch, round), 'key.json'));
      const misread = list(a.misread, []);
      for (const j of list(a.judges, ['fake-a', 'fake-b', 'fake-c'])) {
        const file = join(out, `${j}.json`);
        writeJson(file, fakeVerdict(key, j, misread));
        console.log(rel(file));
      }
      return 0;
    }
    case undefined:
    case 'help':
    case '--help':
      console.log(USAGE);
      return 0;
    default:
      throw new VerdictError(`unknown command "${cmd}"\n\n${USAGE}`);
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err: unknown) => {
    console.error(err instanceof VerdictError ? `error: ${err.message}` : err);
    process.exit(err instanceof VerdictError ? 2 : 1);
  },
);
