import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { categories, categoryLabels, leanRule, passRule, plateauRule, relativeRule, styleEpoch, type Category, type Scores } from './config.js';
import { loadJudgements } from './ingest.js';
import { decide, detectPlateau, mergeFeedback, type IconScore, type Judgement, type L2Manifest, type L3Key, type Level, type MergedFeedback } from './judging.js';
import type { L1Result } from './l1.js';
import { isGlyph, type RoundMeta } from './prepare.js';
import { readJson, readJsonIf, roundDir, rounds, write, writeJson } from './runs.js';

export interface RoundIcon {
  readonly icon: string;
  readonly file: string;
  readonly l1: L1Result | null;
  /** null when the icon failed L1 (not judged). */
  readonly result: IconScore | null;
  readonly status: IconScore['status'];
  readonly score: number | null;
  readonly prevScore: number | null;
  readonly delta: number | null;
  readonly plateau: boolean;
  readonly plateauReason?: string;
  readonly equivalent: string | null;
  /**
   * Carried forward (`--only-changed`): the round where this icon last passed for real. Status is `pass`, `result`
   * is that round's; `score`/`delta` are null so trajectories and plateau checks see no new data point.
   */
  readonly carried?: number;
}

export interface RoundScore {
  readonly batch: string;
  readonly round: number;
  readonly level: Level;
  readonly judges: readonly string[];
  readonly icons: readonly RoundIcon[];
  /** Every icon passes and none was carried: a full confirmation round. */
  readonly batchPasses: boolean;
  /** Every icon passes, but some were carried forward: run a full round (without --only-changed) to confirm. */
  readonly confirmationPending?: boolean;
  readonly flags: readonly string[];
}

/** Level a round is scored at: L3 when it has an L3 packet, otherwise L2. */
export function roundLevel(batch: string, round: number): Level {
  return existsSync(join(roundDir(batch, round), 'l3', 'key.json')) ? 'l3' : 'l2';
}

/** Where a round's results for one level live: round-NN/<level>/{score.json, feedback.json, report.md}. */
export const resultDir = (batch: string, round: number, level: Level): string => join(roundDir(batch, round), level);

/** A round's stored score at `level`; without a level, the highest level scored (L3 over L2). */
export function loadRoundScore(batch: string, round: number, level?: Level): RoundScore | null {
  if (level) return readJsonIf<RoundScore>(join(resultDir(batch, round, level), 'score.json'));
  return loadRoundScore(batch, round, 'l3') ?? loadRoundScore(batch, round, 'l2');
}

export function loadRoundFeedback(batch: string, round: number, level: Level): MergedFeedback[] {
  return readJsonIf<MergedFeedback[]>(join(resultDir(batch, round, level), 'feedback.json')) ?? [];
}

const fmt = (x: number | null | undefined, d = 1): string => (x === null || x === undefined || Number.isNaN(x) ? '–' : x.toFixed(d));
const sign = (x: number | null): string => (x === null ? '–' : `${x > 0 ? '+' : ''}${x.toFixed(2)}`);

export interface ScoreOptions {
  readonly batch: string;
  readonly round: number;
  readonly level?: Level;
  readonly expectedJudges?: number;
}

export function score(o: ScoreOptions): { score: RoundScore; feedback: MergedFeedback[]; report: string; reportFile: string; briefs: string[] } {
  const dir = roundDir(o.batch, o.round);
  const meta = readJsonIf<RoundMeta>(join(dir, 'meta.json'));
  if (!meta) throw new Error(`round ${o.round} of ${o.batch} was never prepared`);
  const level = o.level ?? roundLevel(o.batch, o.round);
  const l1 = readJsonIf<L1Result[]>(join(dir, 'l1.json')) ?? [];
  const js = loadJudgements(o.batch, o.round, level);
  const judged =
    level === 'l3'
      ? Object.keys(readJson<L3Key>(join(dir, 'l3', 'key.json')).arenas)
      : (readJsonIf<L2Manifest>(join(dir, 'l2', 'manifest.json'))?.icons ?? []);
  const key = level === 'l3' ? readJson<L3Key>(join(dir, 'l3', 'key.json')) : null;
  const expected = level === 'l2' ? 1 : (o.expectedJudges ?? passRule.judges);

  // score history for deltas + plateau: earlier rounds' stored scores
  const epoch = styleEpoch[o.batch] ?? 0;
  const earlier = rounds(o.batch)
    .filter((r) => r < o.round && r >= epoch)
    .map((r) => loadRoundScore(o.batch, r, level))
    .filter((s): s is RoundScore => !!s);
  const carried = key?.carried ?? {};
  /** Previous real score: skip rounds where the icon was carried (they are not data points). */
  const prevScoreOf = (id: string): number | null => {
    for (let k = earlier.length - 1; k >= 0; k--) {
      const i = earlier[k]!.icons.find((x) => x.icon === id);
      if (i?.carried === undefined) return i?.score ?? null;
    }
    return null;
  };

  const icons: RoundIcon[] = meta.icons.map((id) => {
    const l1r = l1.find((r) => r.icon === id) ?? null;
    const ref = meta.references[id];
    const from = carried[id];
    if (from !== undefined) {
      const origin = loadRoundScore(o.batch, from, 'l3')?.icons.find((i) => i.icon === id);
      if (!origin?.result || origin.status !== 'pass') throw new Error(`${id} is carried from round ${from}, but it did not pass there`);
      return {
        icon: id,
        file: meta.files[id] ?? '',
        l1: l1r,
        result: origin.result,
        status: 'pass',
        score: null,
        prevScore: prevScoreOf(id),
        delta: null,
        plateau: false,
        equivalent: ref?.equivalent ?? null,
        carried: from,
      };
    }
    const arena = key?.arenas[id];
    const result = judged.includes(id)
      ? decide(id, js, {
          level,
          expectedJudges: expected,
          noReference: arena?.noReference ?? false,
          equivalent: !!arena?.equivalent,
          lean: isGlyph(meta, id),
        })
      : null;
    const s = result && result.status !== 'pending' ? result.score : null;
    const prevScore = prevScoreOf(id);
    const series = [...earlier.map((e) => e.icons.find((i) => i.icon === id)?.score ?? NaN), s ?? NaN];
    const p = detectPlateau(series);
    return {
      icon: id,
      file: meta.files[id] ?? '',
      l1: l1r,
      result,
      status: result ? result.status : 'l1-fail',
      score: s,
      prevScore,
      delta: s !== null && prevScore !== null ? Math.round((s - prevScore) * 100) / 100 : null,
      plateau: p.plateau,
      ...(p.reason ? { plateauReason: p.reason } : {}),
      equivalent: ref?.equivalent ?? null,
    };
  });

  const feedback = mergeFeedback(js, (id) => meta.parts[id] ?? []);
  const judges = [...new Set(js.map((j) => j.judge))].sort();
  const flags: string[] = [];
  for (const i of icons) {
    if (i.carried !== undefined) continue;
    if (i.plateau) flags.push(`plateau: ${i.icon} — ${i.plateauReason}`);
    if (i.result?.disagreement) flags.push(`judges disagree on ${i.icon}: ranks ${i.result.ranks.join('/') || '–'}, lowest ${categories.map((c) => `${c} ${i.result!.lowest[c]}`).join(', ')}`);
    if (i.result?.noReference) flags.push(`${i.icon} has no reference in any arena library (absolute bar ${passRule.noReferenceBar})`);
    if (i.status === 'pending') flags.push(`${i.icon}: ${i.result?.reasons.join('; ')}`);
  }
  const unmapped = feedback.filter((f) => !f.partValid);
  if (unmapped.length) flags.push(`${unmapped.length} feedback item(s) name parts that do not exist (kept under "general"): ${unmapped.map((f) => `${f.icon}/"${f.rawPart}"`).join(', ')}`);
  const allPass = level === 'l3' && icons.every((i) => i.status === 'pass');
  const anyCarried = icons.some((i) => i.carried !== undefined);
  const rs: RoundScore = { batch: o.batch, round: o.round, level, judges, icons, batchPasses: allPass && !anyCarried, confirmationPending: allPass && anyCarried, flags };

  const out = resultDir(o.batch, o.round, level);
  writeJson(join(out, 'score.json'), rs);
  writeJson(join(out, 'feedback.json'), feedback);
  const report = renderReport(rs, feedback, js);
  write(join(out, 'report.md'), report);
  const briefs: string[] = [];
  for (const i of icons) {
    if (i.status === 'pass') continue;
    const file = join(dir, 'briefs', `${i.icon}.md`);
    write(file, renderBrief(rs, i, feedback.filter((f) => f.icon === i.icon), meta));
    briefs.push(file);
  }
  return { score: rs, feedback, report, reportFile: join(out, 'report.md'), briefs };
}

/** Category medians; categories that do not count for this icon (lean glyphs) show as "–". */
function scoresRow(s: Scores | undefined, counted: readonly Category[] = categories): string {
  return categories.map((c) => (counted.includes(c) ? fmt(s?.[c]) : '–')).join(' | ');
}

export function renderReport(rs: RoundScore, feedback: readonly MergedFeedback[], js: readonly Judgement[]): string {
  const passed = rs.icons.filter((i) => i.status === 'pass' || i.status === 'l2-pass').length;
  const carried = rs.icons.filter((i) => i.carried !== undefined);
  const out: string[] = [
    `# ${rs.batch} — round ${rs.round} (${rs.level === 'l3' ? 'L3 council' : 'L2 fast judge'})`,
    '',
    `Judges: ${rs.judges.join(', ') || 'none yet'}. ${passed}/${rs.icons.length} icons ${rs.level === 'l3' ? 'pass' : 'clear L2 (ready for the council)'}` +
      `${carried.length ? ` (${carried.length} carried forward unchanged, not re-judged: ${carried.map((i) => `${i.icon} from r${i.carried}`).join(', ')})` : ''}. ` +
      (rs.level === 'l3'
        ? rs.batchPasses
          ? '**Batch passes.**'
          : rs.confirmationPending
            ? '**Batch passes pending a full confirmation round** (re-run without --only-changed so every icon is judged in one round).'
            : 'Batch does not pass yet.'
        : 'Batch pass is decided at L3.'),
    '',
    rs.level === 'l3'
      ? `Pass rule: median rank 1 across ${passRule.judges} judges AND ≥2/3 rank ours first AND legibility16, craft, consistency medians ≥ ${passRule.bar} AND ${relativeRule.categories.join(', ')} medians ≥ the best reference's median + ${relativeRule.margin} (no-reference concepts: every category ≥ ${passRule.noReferenceBar}; closest-equivalent: ≥ ${passRule.noReferenceBar} on the absolute three).`
      : `L2 gate: legibility16, craft, consistency ≥ ${passRule.bar} from the fast judge (no references, so ${relativeRule.categories.join(' and ')} are advisory).`,
    '',
    rs.level === 'l3'
      ? `Lean glyphs: signature and distinctiveness do not count; median rank ≤ ${leanRule.maxMedianRank} AND ${leanRule.counted.join(', ')} medians ≥ ${leanRule.bar}.`
      : `Lean glyphs: ${leanRule.counted.join(', ')} ≥ ${leanRule.bar}; signature and distinctiveness do not count.`,
    `Lean glyphs in this round: ${rs.icons.filter((i) => i.result?.lean).map((i) => i.icon).join(', ') || 'none'}.`,
    '',
    '## Flags for the user',
    '',
    ...(rs.flags.length ? rs.flags.map((f) => `- ${f}`) : ['- none']),
    '',
    '## Results',
    '',
    `| icon | status | median rank | firsts | ${categories.map((c) => categoryLabels[c]).join(' | ')} | score | Δ prev | notes |`,
    `| --- | --- | --- | --- | ${categories.map(() => '---').join(' | ')} | --- | --- | --- |`,
  ];
  for (const i of rs.icons) {
    const r = i.result;
    const notes = [
      ...(i.carried !== undefined ? [`carried: ${i.carried} (unchanged since that pass; medians from round ${i.carried}, not judged this round)`] : []),
      ...(i.carried === undefined ? (r?.reasons ?? []) : []),
      ...(i.status === 'l1-fail' ? ['failed L1, not judged'] : []),
      ...(i.plateau ? ['PLATEAU'] : []),
      ...(i.equivalent ? [`refs via ${i.equivalent}`] : []),
    ].join('; ');
    out.push(
      `| ${i.icon}${r?.lean ? ' (lean)' : ''} | ${i.status} | ${r?.medianRank ?? '–'}${r && r.entrants > 1 ? `/${r.entrants}` : ''} | ${r && rs.level === 'l3' ? `${r.firsts}/${r.judges.length}` : '–'} | ${scoresRow(r?.categories, r?.counted)} | ${fmt(i.score, 2)} | ${sign(i.delta)} | ${notes} |`,
    );
  }

  out.push('', '## L1 (lint + 16px pixel metrics)', '');
  for (const i of rs.icons) {
    const l = i.l1;
    if (!l) continue;
    const m = l.metrics;
    const sim = l.similarity[0];
    out.push(
      `- **${i.icon}** ${l.ok ? 'ok' : '**FAIL**'} — ink ${fmt(m?.inkDensity, 3)}${l.inkRatio !== null ? ` (${l.inkRatio}× golden)` : ''}, blur ${fmt(m?.blur, 2)}, collisions ${m?.collisions ?? '–'}, centre ${m ? m.opticalOffset.map((v) => v.toFixed(2)).join(',') : '–'}, max similarity ${sim ? `${sim.value} (${sim.source})` : '–'}`,
    );
    for (const f of l.failures) out.push(`  - ✗ ${f}`);
    for (const w of l.warnings) out.push(`  - ! ${w}`);
  }

  if (rs.level === 'l3') {
    out.push('', '## Against the references (mean judge rank, lower is better)', '');
    for (const i of rs.icons) {
      const mine = js.filter((j) => j.icon === i.icon);
      if (!mine.length || i.result?.noReference) continue;
      const bySource = new Map<string, number[]>();
      for (const j of mine) {
        if (j.rank !== null) (bySource.get('castalia') ?? bySource.set('castalia', []).get('castalia')!).push(j.rank);
        for (const c of j.competitors ?? []) (bySource.get(c.source) ?? bySource.set(c.source, []).get(c.source)!).push(c.rank);
      }
      const row = [...bySource]
        .map(([s, rs]) => [s, rs.reduce((a, b) => a + b, 0) / rs.length] as const)
        .sort((a, b) => a[1] - b[1])
        .map(([s, m]) => (s === 'castalia' ? `**ours ${m.toFixed(1)}**` : `${s} ${m.toFixed(1)}`))
        .join(' · ');
      out.push(`- ${i.icon}: ${row}`);
    }
  }

  out.push('', '## Merged feedback (weight = share of judges who raised it)', '');
  for (const i of rs.icons) {
    const fs = feedback.filter((f) => f.icon === i.icon);
    if (!fs.length) continue;
    out.push(`### ${i.icon}`, '');
    for (const f of fs) out.push(`- **${f.weight.toFixed(2)}** \`${f.part}\`${f.partValid ? '' : ` (judge said "${f.rawPart}")`}: ${f.issue} → *${f.fix}* (${f.judges.join(', ')})`);
    out.push('');
  }
  return out.join('\n') + '\n';
}

export const RULE_REMINDERS = `- Signature \`chamfer-tr\`: containers get exactly one 45° chamfer at the top-right, mitred where it meets the sides. The compiler picks the leg: 4.5 (3 px at 16px), else 3, else 1.5, the longest that is at most 0.4 of both edges at the corner and does not cut under another stroke (keep strokes that meet the side clear of the cut, or meet it exactly at the cut's end); if none fits, the corner stays a sharp mitred point. Every other container corner is tight: \`r.outer\` × 0.5 (1.5), and kept feature vertices on \`r.outer\` / \`r.inner\` halve too. There is no leaf. A feature that needs the top-right (dog-ear, bookmark notch, folder tab, chat tail, roof apex) wins: mark it with \`container(shape, { keep: [...] })\` and nothing gets chamfered. The compiler draws all of this; never add a second sharp corner.
- Icons without a container: the compiler squares the stroke terminal furthest toward the top-right (square cap; max x − y, ties within 0.5 go to the top-most), or mitres the joint if that point is a turn. No slanted ends. Do not draw it yourself. Steer it with the element option \`signature: p(x, y)\` (nearest terminal or joint on that element, e.g. an arrowhead tip), \`'here'\`, or \`'none'\` (a whole part: \`part(..., { signature: 'none' })\`). Round forms keep their round body; an inner stroke carries the squared end. Square-cap corners and mitre tips count for the live area.
- Only rulebook numbers through \`ctx\`: stroke via \`ctx.stroke\`/\`ctx.hw\`, radii only \`r.outer\` / \`r.inner\` / \`r.detail\`, coordinates via \`p(x, y)\` / \`s(n)\` (they scale to Display).
- UI live area 2..22: ink must stay inside, so centrelines sit at least \`hw\` inside (2.875..21.125). Mitre tips count.
- Min parallel ink gap 1.5 (UI). Two strokes closer than that merge at 16px.
- Detail budget per tier (UI): lean 4, standard 7, rich 9 elements. Cut detail before squeezing it.
- Keep part names stable: motion recipes and feedback refer to them. Rename only when a judge's fix needs a new part, and update the motion recipe.
- Change the construction, not the rulebook. If a rule itself looks wrong, say so in your summary instead of working around it.`;

export function renderBrief(rs: RoundScore, i: RoundIcon, feedback: readonly MergedFeedback[], meta: RoundMeta): string {
  const r = i.result;
  const out: string[] = [
    `# Brief: ${i.icon} (${rs.batch}, after round ${rs.round})`,
    '',
    `Construction file: \`${i.file}\``,
    `Status: **${i.status}**${r?.reasons.length ? ` — ${r.reasons.join('; ')}` : ''}${i.status === 'l1-fail' ? ' — it was not judged; fix L1 first.' : ''}`,
    `Named parts: ${(meta.parts[i.icon] ?? []).map((p) => `\`${p}\``).join(', ') || '–'}`,
    '',
  ];
  if (r) {
    out.push('## Scores (median across judges)', '', `| ${categories.map((c) => categoryLabels[c]).join(' | ')} | median rank |`, `| ${categories.map(() => '---').join(' | ')} | --- |`);
    const bar = r.lean
      ? `Lean glyph: ${r.counted.join(', ')} ≥ ${r.bar}${rs.level === 'l3' && !r.noReference ? `, median rank ≤ ${leanRule.maxMedianRank}` : ''}; signature and distinctiveness do not count.`
      : `Pass bar: ${Object.entries(r.thresholds ?? {})
          .map(([c, v]) => (r.bestReference?.[c as Category] !== undefined ? `${c} ≥ ${v} (best reference ${r.bestReference[c as Category]} + ${relativeRule.margin})` : `${c} ≥ ${v}`))
          .join(', ')}${rs.level === 'l3' && !r.noReference ? ', median rank 1, ≥2/3 judges rank it first' : ''}.`;
    out.push(`| ${scoresRow(r.categories, r.counted)} | ${r.medianRank ?? '–'} |`, '', bar, '');
  }
  if (i.l1) {
    out.push('## L1 issues', '');
    if (!i.l1.failures.length && !i.l1.warnings.length) out.push('- none');
    for (const f of i.l1.failures) out.push(`- ✗ ${f}`);
    for (const w of i.l1.warnings) out.push(`- ! ${w}`);
    out.push('');
  }
  out.push('## Judge feedback (merged, highest agreement first)', '');
  if (!feedback.length) out.push('- none');
  for (const f of feedback)
    out.push(`- [weight ${f.weight.toFixed(2)}, ${f.judges.length} judge(s)] part \`${f.part}\`${f.partValid ? '' : ` (judge's words: "${f.rawPart}")`}`, `  - issue: ${f.issue}`, `  - fix: ${f.fix}`);
  out.push(
    '',
    '## Rules to keep',
    '',
    RULE_REMINDERS,
    '',
    '## How to work',
    '',
    `1. Edit only \`${i.file}\`. Address high-weight items first; items from a single judge are suggestions, not orders.`,
    `2. Check L1 before handing back: \`pnpm climb l1 --icons ${i.icon}\` (lint, 16px collisions/blur/centre, ink vs golden, similarity to references). It must say ok.`,
    '3. Report what you changed per feedback item (one line each) and anything you chose not to do, with the reason.',
    '',
  );
  return out.join('\n');
}

