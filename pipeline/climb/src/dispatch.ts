import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { categories } from './config.js';
import { ingest } from './ingest.js';
import { VerdictError } from './judging.js';
import { roundDir } from './runs.js';
import { score, type RoundScore } from './score.js';

/** Judge ids of the L3 council (ORCHESTRATION.md: the same ids every round). */
export const DEFAULT_JUDGES = ['opus', 'codex', 'muse'] as const;

/** Names a judge must never see: arena libraries and our own. Matched case-insensitively. */
export const LEAK_WORDS = ['lucide', 'phosphor', 'tabler', 'material', 'iconoir', 'castalia'] as const;

/** Files that unblind a round; they must never sit in a judge's folder. */
const KEY_FILES = new Set(['key.json', 'manifest.json', 'meta.json', 'l1.json']);

/**
 * `$TMPDIR/arena-<hash>`: where a round's judge copies and verdicts live. The path is part of every
 * judge's task text, so it must not name the project or the round: an opaque hash of the round.
 */
export const judgeRoot = (round: number, base: string = tmpdir()): string =>
  join(base, `arena-${createHash('sha256').update(`judge-root:${round}`).digest('hex').slice(0, 10)}`);
export const judgeDir = (root: string, judge: string): string => join(root, `l3-${judge}`);
export const judgeOut = (root: string, judge: string): string => join(root, 'out', `l3-${judge}.json`);

/** The dispatch message for one judge (ORCHESTRATION.md, "Judge instructions"). */
export const judgeTask = (dir: string, out: string): string =>
  `You are a judge. Everything you need is in the folder \`${dir}\`. Read \`prompt.md\` there and follow it exactly. Look at every PNG it lists, at real size as well as zoomed. Write your verdict as a single JSON object to \`${out}\`, validating against \`schema.json\` in the same folder. Do not read any other files or folders, and do not search the web. Reply with only the output path when done.`;

export interface JudgeSlot {
  readonly judge: string;
  readonly dir: string;
  readonly out: string;
  readonly task: string;
}

export interface Leak {
  readonly file: string;
  readonly problem: string;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const f = join(dir, n);
    return statSync(f).isDirectory() ? walk(f) : [f];
  });
}

/** Library/project names in any .md/.json file, unblinding files, or names in file names. */
export function leakCheck(dir: string): Leak[] {
  const re = new RegExp(LEAK_WORDS.join('|'), 'gi');
  const leaks: Leak[] = [];
  for (const f of walk(dir)) {
    const name = basename(f);
    if (KEY_FILES.has(name)) leaks.push({ file: f, problem: `unblinding file ${name}` });
    const inName = name.match(re);
    if (inName) leaks.push({ file: f, problem: `file name contains ${[...new Set(inName.map((m) => m.toLowerCase()))].join(', ')}` });
    if (!/\.(md|json)$/i.test(name)) continue;
    const hits = readFileSync(f, 'utf8').match(re);
    if (hits) leaks.push({ file: f, problem: `mentions ${[...new Set(hits.map((m) => m.toLowerCase()))].join(', ')}` });
  }
  return leaks;
}

/**
 * Copy an L3 packet once per judge into `<root>/l3-<judge>/` (wiping old copies), create `<root>/out/`, and
 * leak-check every copy. On any leak the copies are removed and a VerdictError lists the hits.
 */
export function stageForJudges(packet: string, root: string, judges: readonly string[]): JudgeSlot[] {
  if (!existsSync(packet)) throw new VerdictError(`no packet at ${packet}`);
  for (const j of judges) if (!/^[a-z0-9][a-z0-9._-]*$/i.test(j)) throw new VerdictError(`judge id "${j}": use letters, digits, . _ -`);
  if (new Set(judges).size !== judges.length) throw new VerdictError(`duplicate judge ids: ${judges.join(', ')}`);
  mkdirSync(join(root, 'out'), { recursive: true });
  const slots = judges.map((judge) => {
    const dir = judgeDir(root, judge);
    rmSync(dir, { recursive: true, force: true });
    cpSync(packet, dir, { recursive: true });
    const out = judgeOut(root, judge);
    return { judge, dir, out, task: judgeTask(dir, out) };
  });
  const leaks = slots.flatMap((s) => leakCheck(s.dir));
  if (leaks.length) {
    for (const s of slots) rmSync(s.dir, { recursive: true, force: true });
    throw new VerdictError(`blindness leak, judge copies removed:\n${leaks.map((l) => `  ${l.file}: ${l.problem}`).join('\n')}`);
  }
  return slots;
}

export interface CollectOptions {
  readonly batch: string;
  readonly round: number;
  readonly judges?: readonly string[];
  /** Defaults to `judgeRoot(round)`. */
  readonly root?: string;
  /** Verdicts needed before scoring (the council size). */
  readonly minJudges?: number;
}

export interface CollectResult {
  readonly ingested: readonly string[];
  readonly missing: readonly { judge: string; file: string }[];
  readonly score: RoundScore;
  readonly reportFile: string;
  readonly briefsDir: string;
}

/**
 * Ingest every `<root>/out/l3-<judge>.json` that exists and score the round at L3. Fewer than `minJudges` verdict
 * files, or any verdict that fails validation, stops before scoring with a VerdictError naming each problem.
 */
export function collect(o: CollectOptions): CollectResult {
  const root = o.root ?? judgeRoot(o.round);
  const judges = o.judges ?? DEFAULT_JUDGES;
  const min = o.minJudges ?? 3;
  const files = judges.map((judge) => ({ judge, file: judgeOut(root, judge) }));
  const present = files.filter((f) => existsSync(f.file));
  const missing = files.filter((f) => !existsSync(f.file));
  const missingText = missing.map((m) => `  missing ${m.judge}: ${m.file}`).join('\n');
  if (present.length < min) throw new VerdictError(`only ${present.length}/${min} verdicts in, not scoring:\n${missingText}`);
  const problems: string[] = [];
  const ingested: string[] = [];
  for (const f of present) {
    try {
      ingest({ batch: o.batch, round: o.round, judge: f.judge, file: f.file, level: 'l3' });
      ingested.push(f.judge);
    } catch (err) {
      if (!(err instanceof VerdictError)) throw err;
      problems.push(`${f.judge} (${f.file}) — send these back to the judge:\n${err.message.replace(/^/gm, '    ')}`);
    }
  }
  if (problems.length) throw new VerdictError(`invalid verdicts, not scoring:\n${problems.join('\n')}${missing.length ? `\n${missingText}` : ''}`);
  const r = score({ batch: o.batch, round: o.round, level: 'l3' });
  return { ingested, missing, score: r.score, reportFile: r.reportFile, briefsDir: join(roundDir(o.batch, o.round), 'briefs') };
}

const num = (x: number | null | undefined): string => (x === null || x === undefined || Number.isNaN(x) ? '–' : String(Math.round(x * 10) / 10));

/** Compact round table: status, median rank, category medians (with the threshold applied, as `median/threshold`). */
export function formatCollect(rs: RoundScore): string {
  const head = ['icon', 'status', 'rank', ...categories];
  const rows = rs.icons.map((i) => {
    const r = i.result;
    const cells = categories.map((c) => {
      if (!r || !r.counted.includes(c)) return '–';
      const t = r.thresholds[c];
      return t === undefined ? num(r.categories[c]) : `${num(r.categories[c])}/${num(t)}`;
    });
    const status = i.carried !== undefined ? `carried r${i.carried}` : i.status;
    return [`${i.icon}${r?.lean ? ' (lean)' : ''}`, status, num(r?.medianRank), ...cells];
  });
  const widths = head.map((h, k) => Math.max(h.length, ...rows.map((row) => row[k]!.length)));
  const line = (cells: readonly string[]): string => cells.map((c, k) => c.padEnd(widths[k]!)).join('  ').trimEnd();
  const passed = rs.icons.filter((i) => i.status === 'pass').length;
  const carried = rs.icons.filter((i) => i.carried !== undefined).length;
  const flags = rs.flags.filter((f) => f.startsWith('judges disagree') || f.startsWith('plateau'));
  return [
    `round ${rs.round} (L3), judges: ${rs.judges.join(', ') || 'none'}`,
    line(head),
    ...rows.map(line),
    '',
    `pass ${passed}/${rs.icons.length}${carried ? ` (${carried} carried, not re-judged)` : ''}`,
    ...(flags.length ? flags.map((f) => `flag: ${f}`) : ['flags: none']),
    rs.batchPasses ? 'BATCH PASSES' : rs.confirmationPending ? 'batch passes pending a full confirmation round' : 'batch not passing yet',
  ].join('\n');
}
