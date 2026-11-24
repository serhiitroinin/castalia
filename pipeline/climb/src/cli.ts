#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { collect, DEFAULT_JUDGES, formatCollect, judgeRoot, stageForJudges } from './dispatch.js';
import { fakeL2Verdict, fakeL3Verdict } from './fake.js';
import { formatTrajectories, trajectories, writeReview } from './history.js';
import { resolveIconFiles } from './icons.js';
import { ingest } from './ingest.js';
import { VerdictError, type L2Manifest, type L3Key, type Level } from './judging.js';
import { evaluate, prepare, type RoundMeta } from './prepare.js';
import { latestRound, readJson, roundDir, writeJson } from './runs.js';
import { score } from './score.js';

const USAGE = `castalia-climb — hill-climbing loop (see pipeline/climb/ORCHESTRATION.md)

  prepare --batch <name> [--icons <ids|glob>] [--round N] [--level l2|l3] [--only-changed [--assume-unchanged <ids>]]
      L1 checks + blind judge packet. L2 starts a new round; L3 reuses the latest round.
      --only-changed (L3): leave out icons whose last L3 result is a pass on an unchanged construction; score
      carries their pass forward. --assume-unchanged: treat these ids as unchanged when the passing round has no hashes.
  judge-prep --batch <name> [--round N] [--icons <ids|glob>] [--judges opus,codex,muse] [--only-changed [--assume-unchanged <ids>]] [--json]
      L3 prepare, then one blind, leak-checked copy of the packet per judge in $TMPDIR/castalia-judge-rNN/
      and the dispatch task for each (verdicts go to $TMPDIR/castalia-judge-rNN/out/l3-<judge>.json).
  collect --batch <name> --round N [--judges opus,codex,muse]
      Ingest every $TMPDIR/castalia-judge-rNN/out/l3-<judge>.json (needs at least 3), score at L3, print a compact table.
  ingest  --batch <name> --round N --judge <id> --file <verdict.json>
      Validate a judge's JSON verdict and unblind it with the round's key.
  score   --batch <name> [--round N] [--judges 3]
      Pass rule, merged feedback → round-NN/<level>/{report.md, feedback.json, score.json}, round-NN/briefs/<icon>.md.
  history --batch <name>
      Per-icon score trajectory + .runs/<batch>/review.html.
  l1      --icons <ids|glob>
      L1 checks only (no round, no packet). For implementers before handing back.
  fake-verdicts --batch <name> [--round N] --level l2|l3 [--judges a,b,c] --out <dir>
      Synthetic verdicts from the KEY (dry runs only — not blind, never a real judge).
`;

const rel = (f: string): string => relative(process.cwd(), f) || '.';
const log = (m: string): void => console.error(m);

function need(v: string | undefined, flag: string): string {
  if (!v) throw new VerdictError(`missing --${flag}\n\n${USAGE}`);
  return v;
}

const level = (v: string | undefined, fallback: Level): Level => {
  if (v === undefined) return fallback;
  if (v !== 'l2' && v !== 'l3') throw new VerdictError(`--level must be l2 or l3`);
  return v;
};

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

async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  const { values: a } = parseArgs({
    args: rest,
    options: {
      batch: { type: 'string' },
      icons: { type: 'string' },
      round: { type: 'string' },
      level: { type: 'string' },
      judge: { type: 'string' },
      judges: { type: 'string' },
      file: { type: 'string' },
      out: { type: 'string' },
      json: { type: 'boolean' },
      'only-changed': { type: 'boolean' },
      'assume-unchanged': { type: 'string' },
    },
    strict: true,
  });
  // pnpm runs scripts from the package dir; resolve user paths against the caller's cwd.
  const cwd = process.env.INIT_CWD ?? process.cwd();
  const userPath = (p: string): string => resolve(cwd, p);
  const carryOpts = (): { onlyChanged?: boolean; assumeUnchanged?: string[] } => {
    if (a['assume-unchanged'] && !a['only-changed']) throw new VerdictError('--assume-unchanged needs --only-changed');
    if (!a['only-changed']) return {};
    return { onlyChanged: true, assumeUnchanged: (a['assume-unchanged'] ?? '').split(',').map((s) => s.trim()).filter(Boolean) };
  };
  const printCarried = (carried: Readonly<Record<string, number>>, print: (m: string) => void): void => {
    const ids = Object.keys(carried);
    if (ids.length) print(`carried forward (unchanged passes, not re-judged): ${ids.map((id) => `${id} (r${carried[id]})`).join(', ')}`);
  };

  switch (cmd) {
    case 'prepare': {
      const batch = need(a.batch, 'batch');
      const lv = level(a.level, 'l2');
      if (a['only-changed'] && lv !== 'l3') throw new VerdictError('--only-changed applies to --level l3');
      const r = await prepare({ batch, ...(a.icons ? { icons: a.icons } : {}), ...(a.round ? { round: roundOf(batch, a.round) } : {}), level: lv, ...carryOpts(), log });
      const ok = r.l1.filter((x) => x.ok).length;
      console.log(`round ${r.round}: L1 ${ok}/${r.l1.length} pass`);
      for (const x of r.l1) console.log(`  ${x.ok ? 'ok  ' : 'FAIL'} ${x.icon}${x.failures.length ? ` — ${x.failures.join(' | ')}` : ''}${x.warnings.length ? `  (warn: ${x.warnings.join(' | ')})` : ''}`);
      printCarried(r.carried, console.log);
      if (r.packet) console.log(`packet (give ONLY this folder to judges): ${rel(r.packet)}\n${lv === 'l3' ? 'key' : 'manifest'} (never give to judges): ${rel(r.key!)}`);
      return 0;
    }
    case 'judge-prep': {
      const batch = need(a.batch, 'batch');
      const judges = (a.judges ?? DEFAULT_JUDGES.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
      const r = await prepare({ batch, ...(a.icons ? { icons: a.icons } : {}), ...(a.round ? { round: roundOf(batch, a.round) } : {}), level: 'l3', ...carryOpts(), log });
      const failed = r.l1.filter((x) => !x.ok);
      log(`round ${r.round}: L1 ${r.l1.length - failed.length}/${r.l1.length} pass`);
      for (const x of failed) log(`  FAIL ${x.icon} — ${x.failures.join(' | ')}`);
      printCarried(r.carried, log);
      const slots = r.packet ? stageForJudges(r.packet, judgeRoot(r.round), judges) : [];
      if (a.json) {
        console.log(JSON.stringify({ round: r.round, judges: slots }, null, 2));
        return 0;
      }
      if (!slots.length) {
        console.log(`round ${r.round}: nothing to judge`);
        return 0;
      }
      console.log(`round ${r.round}: dispatch ${slots.length} judges in parallel, each with only its own task below`);
      for (const s of slots) console.log(`\n## ${s.judge}\noutput: ${s.out}\ntask:\n${s.task}`);
      return 0;
    }
    case 'collect': {
      const batch = need(a.batch, 'batch');
      const judges = (a.judges ?? DEFAULT_JUDGES.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
      const r = collect({ batch, round: roundOf(batch, need(a.round, 'round')), judges });
      for (const m of r.missing) log(`missing ${m.judge}: ${m.file}`);
      console.log(formatCollect(r.score));
      console.log(`report: ${rel(r.reportFile)}\nbriefs: ${rel(r.briefsDir)}`);
      return 0;
    }
    case 'ingest': {
      const batch = need(a.batch, 'batch');
      const r = ingest({ batch, round: roundOf(batch, need(a.round, 'round')), judge: need(a.judge, 'judge'), file: userPath(need(a.file, 'file')), ...(a.level ? { level: level(a.level, 'l2') } : {}) });
      console.log(`ingested ${r.level} verdict from ${a.judge}: ${r.judgements.length} icon(s) → ${rel(r.stored)}`);
      for (const j of r.judgements) console.log(`  ${j.icon.padEnd(14)} ${j.rank !== null ? `rank ${j.rank}/${j.entrants}  ` : ''}${Object.entries(j.scores).map(([k, v]) => `${k} ${v}`).join(', ')}`);
      return 0;
    }
    case 'score': {
      const batch = need(a.batch, 'batch');
      const round = roundOf(batch, a.round);
      const r = score({ batch, round, ...(a.level ? { level: level(a.level, 'l2') } : {}), ...(a.judges ? { expectedJudges: Number(a.judges) } : {}) });
      if (a.json) {
        console.log(JSON.stringify(r.score, null, 2));
        return 0;
      }
      console.log(`round ${round} (${r.score.level}), judges: ${r.score.judges.join(', ') || 'none'}`);
      for (const i of r.score.icons)
        console.log(`  ${i.status.padEnd(8)} ${i.icon.padEnd(14)} ${i.carried !== undefined ? `carried from r${i.carried}` : i.score !== null ? i.score.toFixed(2) : '  – '}${i.delta !== null ? ` (${i.delta > 0 ? '+' : ''}${i.delta.toFixed(2)})` : ''}${i.result?.medianRank != null ? `  median rank ${i.result.medianRank}` : ''}${i.plateau ? '  PLATEAU' : ''}`);
      for (const f of r.score.flags) console.log(`  flag: ${f}`);
      console.log(`report: ${rel(r.reportFile)}\nbriefs: ${r.briefs.length ? r.briefs.map(rel).join(', ') : 'none (all passed)'}`);
      console.log(r.score.batchPasses ? 'BATCH PASSES' : r.score.confirmationPending ? 'batch passes pending a full confirmation round' : 'batch not passing yet');
      return 0;
    }
    case 'history': {
      const batch = need(a.batch, 'batch');
      console.log(formatTrajectories(trajectories(batch)));
      console.log(`review: ${rel(writeReview(batch))}`);
      return 0;
    }
    case 'l1': {
      const files = resolveIconFiles(need(a.icons, 'icons'));
      const ev = await evaluate(files, log);
      let failed = 0;
      for (const x of ev.l1) {
        if (!x.ok) failed++;
        console.log(`${x.ok ? 'ok  ' : 'FAIL'} ${x.icon}`);
        for (const f of x.failures) console.log(`  fail: ${f}`);
        for (const w of x.warnings) console.log(`  warn: ${w}`);
      }
      return failed ? 1 : 0;
    }
    case 'fake-verdicts': {
      const batch = need(a.batch, 'batch');
      const round = roundOf(batch, a.round);
      const lv = level(need(a.level, 'level'), 'l2');
      const out = userPath(need(a.out, 'out'));
      const judges = (a.judges ?? (lv === 'l2' ? 'fake-a' : 'fake-a,fake-b,fake-c')).split(',').filter(Boolean);
      const dir = roundDir(batch, round);
      const meta = readJson<RoundMeta>(join(dir, 'meta.json'));
      for (const j of judges) {
        const file = join(out, `${lv}-${j}.json`);
        if (lv === 'l2') {
          const mf = join(dir, 'l2', 'manifest.json');
          if (!existsSync(mf)) throw new VerdictError(`round ${round} has no L2 manifest`);
          writeJson(file, fakeL2Verdict(readJson<L2Manifest>(mf), j, round));
        } else {
          writeJson(file, fakeL3Verdict(readJson<L3Key>(join(dir, 'l3', 'key.json')), j, round, meta.parts));
        }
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
