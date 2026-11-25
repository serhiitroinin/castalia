import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { meaningRule } from './config.js';
import type { L1Result } from './l1.js';
import { acceptedNames, hitAt } from './meaning.js';
import { parseVerdict, VerdictError, type Answer, type NamingKey } from './naming.js';
import type { RoundMeta } from './prepare.js';
import { readJson, readJsonIf, roundDir, write, writeJson } from './runs.js';

export interface IngestOptions {
  readonly batch: string;
  readonly round: number;
  readonly judge: string;
  readonly file: string;
}

/** Validate a judge's verdict, unblind it with the round's key, store it under round-NN/verdicts/<judge>.json. */
export function ingest(o: IngestOptions): { answers: Answer[]; stored: string } {
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(o.judge)) throw new VerdictError(`judge id "${o.judge}": use letters, digits, . _ -`);
  const dir = roundDir(o.batch, o.round);
  const keyFile = join(dir, 'key.json');
  if (!existsSync(keyFile)) throw new VerdictError(`round ${o.round} of ${o.batch} has no naming key (run prepare)`);
  const text = readFileSync(o.file, 'utf8');
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  } catch (err) {
    throw new VerdictError(`${o.file}: not JSON (${(err as Error).message})`);
  }
  const answers = parseVerdict(json, readJson<NamingKey>(keyFile), o.judge);
  const vdir = join(dir, 'verdicts');
  write(join(vdir, `${o.judge}.raw.json`), text);
  const stored = join(vdir, `${o.judge}.json`);
  writeJson(stored, answers);
  return { answers, stored };
}

/** All stored (unblinded) answers of a round. */
export function loadAnswers(batch: string, round: number): Answer[] {
  const vdir = join(roundDir(batch, round), 'verdicts');
  if (!existsSync(vdir)) return [];
  return readdirSync(vdir)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.raw.json'))
    .sort()
    .flatMap((f) => readJson<Answer[]>(join(vdir, f)));
}

export type Status = 'pass' | 'fail' | 'pending' | 'l1-fail';

export interface IconScore {
  readonly icon: string;
  readonly status: Status;
  /** Judges whose first guess was right. */
  readonly first: number;
  /** Judges with a right guess at any position. */
  readonly any: number;
  readonly answered: number;
  /** Judge → guesses, and the position of the first right one (null: none right). */
  readonly answers: readonly { judge: string; guesses: readonly string[]; hit: number | null }[];
  readonly accepted: readonly string[];
  readonly l1Failures: readonly string[];
  readonly l1Warnings: readonly string[];
}

export interface RoundScore {
  readonly batch: string;
  readonly round: number;
  readonly judges: readonly string[];
  readonly expected: number;
  readonly icons: readonly IconScore[];
  readonly batchPasses: boolean;
}

/** Firsts an icon needs to pass with `expected` judges. */
export const firstsNeeded = (expected: number): number => Math.ceil(expected * meaningRule.firstShare - 1e-9);

/**
 * Pass rule for one icon from its answers. `pending` while fewer than `expected` judges answered: a missing
 * judge never turns into a pass or a fail.
 */
export function decide(answers: readonly Answer[], accepted: readonly string[], expected: number = meaningRule.judges): Pick<IconScore, 'status' | 'first' | 'any' | 'answered' | 'answers'> {
  const rows = answers.map((a) => ({ judge: a.judge, guesses: a.guesses, hit: hitAt(a.guesses, accepted) }));
  const first = rows.filter((r) => r.hit === 1).length;
  const any = rows.filter((r) => r.hit !== null).length;
  const status: Status = rows.length < expected ? 'pending' : first >= firstsNeeded(expected) ? 'pass' : 'fail';
  return { status, first, any, answered: rows.length, answers: rows };
}

/** Score a round from its stored verdicts and L1, and write score.json, report.md and briefs/<icon>.md. */
export function score(o: { batch: string; round: number; expected?: number }): { score: RoundScore; reportFile: string; briefs: string[] } {
  const dir = roundDir(o.batch, o.round);
  const meta = readJsonIf<RoundMeta>(join(dir, 'meta.json'));
  if (!meta) throw new VerdictError(`no round ${o.round} for batch ${o.batch}`);
  const l1 = readJsonIf<L1Result[]>(join(dir, 'l1.json')) ?? [];
  const expected = o.expected ?? meaningRule.judges;
  const answers = loadAnswers(o.batch, o.round);
  const icons: IconScore[] = meta.icons.map((icon) => {
    const r1 = l1.find((r) => r.icon === icon);
    const accepted = acceptedNames(icon);
    const base = { icon, accepted, l1Failures: r1?.failures ?? [], l1Warnings: r1?.warnings ?? [] };
    if (r1 && !r1.ok) return { ...base, status: 'l1-fail', first: 0, any: 0, answered: 0, answers: [] };
    return { ...base, ...decide(answers.filter((a) => a.icon === icon), accepted, expected) };
  });
  const rs: RoundScore = {
    batch: o.batch,
    round: o.round,
    judges: [...new Set(answers.map((a) => a.judge))].sort(),
    expected,
    icons,
    batchPasses: icons.length > 0 && icons.every((i) => i.status === 'pass'),
  };
  writeJson(join(dir, 'score.json'), rs);
  const reportFile = join(dir, 'report.md');
  write(reportFile, renderReport(rs));
  const bdir = join(dir, 'briefs');
  if (existsSync(bdir)) rmSync(bdir, { recursive: true });
  const briefs: string[] = [];
  for (const i of icons.filter((i) => i.status === 'fail' || i.status === 'l1-fail')) {
    const f = join(bdir, `${i.icon}.md`);
    write(f, renderBrief(i, meta.files[i.icon] ?? `icons/${i.icon}.ts`));
    briefs.push(f);
  }
  return { score: rs, reportFile, briefs };
}

const guessList = (a: IconScore['answers'][number]): string => a.guesses.map((g, k) => (a.hit === k + 1 ? `**${g}**` : g)).join(', ');

export function renderReport(rs: RoundScore): string {
  const need = firstsNeeded(rs.expected);
  const lines = [
    `# Meaning check: ${rs.batch}, round ${rs.round}`,
    '',
    `Judges: ${rs.judges.join(', ') || 'none yet'} (expected ${rs.expected}). An icon passes when at least ${need} of ${rs.expected} name it right with their first guess.`,
    '',
    '| icon | status | first guess right | right at any guess | guesses |',
    '| --- | --- | --- | --- | --- |',
    ...rs.icons.map((i) => `| ${i.icon} | ${i.status} | ${i.answered ? `${i.first}/${i.answered}` : '–'} | ${i.answered ? `${i.any}/${i.answered}` : '–'} | ${i.answers.map((a) => `${a.judge}: ${guessList(a)}`).join('; ') || (i.status === 'l1-fail' ? 'not shown (L1 fail)' : '–')} |`),
    '',
    rs.batchPasses ? '**Batch passes.**' : 'Batch not passing yet.',
    '',
  ];
  const warned = rs.icons.filter((i) => i.l1Warnings.length);
  if (warned.length) lines.push('## L1 warnings', '', ...warned.flatMap((i) => i.l1Warnings.map((w) => `- ${i.icon}: ${w}`)), '');
  return lines.join('\n');
}

export function renderBrief(i: IconScore, file: string): string {
  const l1 = i.status === 'l1-fail';
  return [
    `# Brief: ${i.icon}`,
    '',
    `Construction: \`${file}\`. Check before handing back: \`pnpm climb l1 --icons ${i.icon}\` must print \`ok\`.`,
    '',
    l1
      ? 'The icon failed the automated checks, so judges did not see it. Fix every failure below first.'
      : `The icon does not read. Judges saw it alone, with no name, and said what it shows. Only ${i.first} of ${i.answered} got it with their first guess.`,
    '',
    ...(l1 ? ['## Failures', '', ...i.l1Failures.map((f) => `- ${f}`), ''] : []),
    ...(!l1
      ? [
          '## What judges said',
          '',
          ...i.answers.map((a) => `- ${a.judge}: ${a.guesses.join(', ')}${a.hit ? ` (right at guess ${a.hit})` : ' (none right)'}`),
          '',
          `Accepted names: ${i.accepted.join(', ')}.`,
          '',
          'Look at what the wrong guesses have in common: that is what the drawing currently says. Make the conventional metaphor clearer (docs/design-statement.md, "Metaphors"): strengthen the defining feature, drop details that point elsewhere, check the 16px drawing first. Do not add a label-like detail or change the style.',
          '',
        ]
      : []),
    ...(i.l1Warnings.length ? ['## Warnings', '', ...i.l1Warnings.map((w) => `- ${w}`), ''] : []),
  ].join('\n');
}
