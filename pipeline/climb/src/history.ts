import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { categories, categoryLabels, SIZES } from './config.js';
import type { MergedFeedback } from './judging.js';
import type { L1Result } from './l1.js';
import { diffPng } from './pixels.js';
import type { RoundMeta } from './prepare.js';
import { batchDir, readJsonIf, roundDir, roundName, rounds, write } from './runs.js';
import { loadRoundFeedback, loadRoundScore, type RoundIcon, type RoundScore } from './score.js';

export interface IconRound {
  readonly round: number;
  readonly status: string;
  readonly level: string | null;
  readonly score: number | null;
  readonly delta: number | null;
  readonly medianRank: number | null;
  readonly plateau: boolean;
  readonly svg: string | null;
}

export interface Trajectory {
  readonly icon: string;
  readonly rounds: readonly IconRound[];
}

interface RoundData {
  readonly n: number;
  readonly meta: RoundMeta | null;
  readonly score: RoundScore | null;
  readonly l1: readonly L1Result[];
  readonly feedback: readonly MergedFeedback[];
}

function loadRounds(batch: string): RoundData[] {
  return rounds(batch).map((n) => {
    const dir = roundDir(batch, n);
    const score = loadRoundScore(batch, n);
    return {
      n,
      meta: readJsonIf<RoundMeta>(join(dir, 'meta.json')),
      score,
      l1: readJsonIf<L1Result[]>(join(dir, 'l1.json')) ?? [],
      feedback: score ? loadRoundFeedback(batch, n, score.level) : [],
    };
  });
}

const svgOf = (batch: string, n: number, icon: string): string | null => {
  const f = join(roundDir(batch, n), 'renders', `${icon}.svg`);
  return existsSync(f) ? readFileSync(f, 'utf8') : null;
};

export function trajectories(batch: string): Trajectory[] {
  const data = loadRounds(batch);
  const icons = [...new Set(data.flatMap((d) => d.meta?.icons ?? []))];
  return icons.map((icon) => ({
    icon,
    rounds: data
      .filter((d) => d.meta?.icons.includes(icon))
      .map((d) => {
        const s: RoundIcon | undefined = d.score?.icons.find((i) => i.icon === icon);
        const l1 = d.l1.find((r) => r.icon === icon);
        return {
          round: d.n,
          status: s?.status ?? (l1 && !l1.ok ? 'l1-fail' : 'unscored'),
          level: d.score?.level ?? null,
          score: s?.score ?? null,
          delta: s?.delta ?? null,
          medianRank: s?.result?.medianRank ?? null,
          plateau: s?.plateau ?? false,
          svg: svgOf(batch, d.n, icon),
        };
      }),
  }));
}

export function formatTrajectories(ts: readonly Trajectory[]): string {
  return ts
    .map((t) => {
      const steps = t.rounds.map((r) => `r${r.round} ${r.status}${r.score !== null ? ` ${r.score.toFixed(2)}` : ''}${r.medianRank !== null ? ` #${r.medianRank}` : ''}${r.plateau ? ' PLATEAU' : ''}`);
      return `${t.icon.padEnd(14)} ${steps.join('  →  ')}`;
    })
    .join('\n');
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dataUri = (png: Buffer): string => `data:image/png;base64,${png.toString('base64')}`;
const fileUri = (f: string): string | null => (existsSync(f) ? dataUri(readFileSync(f)) : null);

function sparkline(scores: readonly (number | null)[]): string {
  const pts = scores.map((s, i) => [i, s] as const).filter((p): p is readonly [number, number] => p[1] !== null);
  if (!pts.length) return '';
  const w = 120;
  const h = 28;
  const x = (i: number): number => (scores.length > 1 ? (i / (scores.length - 1)) * (w - 8) + 4 : w / 2);
  const y = (s: number): number => h - 4 - (s / 10) * (h - 8);
  const line = pts.map(([i, s]) => `${x(i).toFixed(1)},${y(s).toFixed(1)}`).join(' ');
  const bar = y(8).toFixed(1);
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="0" x2="${w}" y1="${bar}" y2="${bar}" class="bar"/><polyline points="${line}"/>${pts.map(([i, s]) => `<circle cx="${x(i).toFixed(1)}" cy="${y(s).toFixed(1)}" r="2"/>`).join('')}</svg>`;
}

const badge = (status: string): string => `<span class="badge ${esc(status)}">${esc(status)}</span>`;

/** Self-contained review page: every round's renders side by side, 48px diffs, scores, feedback applied. */
export function reviewHtml(batch: string): string {
  const data = loadRounds(batch);
  const ts = trajectories(batch);
  const overview = ts
    .map((t) => {
      const cells = data.map((d) => {
        const r = t.rounds.find((x) => x.round === d.n);
        return `<td>${r ? `${badge(r.status)}${r.score !== null ? ` <b>${r.score.toFixed(2)}</b>` : ''}${r.plateau ? ' <span class="flag">plateau</span>' : ''}` : ''}</td>`;
      });
      return `<tr><th scope="row"><a href="#icon-${esc(t.icon)}">${esc(t.icon)}</a></th>${cells.join('')}<td>${sparkline(data.map((d) => t.rounds.find((x) => x.round === d.n)?.score ?? null))}</td></tr>`;
    })
    .join('\n');

  const sections = ts
    .map((t) => {
      const rows = t.rounds
        .map((r, idx) => {
          const d = data.find((x) => x.n === r.round)!;
          const dir = roundDir(batch, r.round);
          const renders = (['light', 'dark'] as const)
            .map(
              (theme) =>
                `<div class="band ${theme}">${SIZES.map((px) => {
                  const uri = fileUri(join(dir, 'renders', `${t.icon}@${px}-${theme}.png`));
                  return uri ? `<img src="${uri}" width="${px}" height="${px}" alt="${esc(t.icon)} ${px}px ${theme}">` : '<span class="missing">–</span>';
                }).join('')}</div>`,
            )
            .join('');
          const prev = idx > 0 ? t.rounds[idx - 1]! : null;
          let diff = '<span class="muted">first round</span>';
          if (prev?.svg && r.svg) {
            const { png, changed } = diffPng(prev.svg, r.svg, 48);
            diff = changed
              ? `<img class="diff" src="${dataUri(png)}" width="144" height="144" alt="48px diff vs round ${prev.round}"><div class="muted">${(changed * 100).toFixed(1)}% px changed vs r${prev.round}</div>`
              : `<span class="muted">unchanged vs r${prev.round}</span>`;
          }
          const s = d.score?.icons.find((i) => i.icon === t.icon);
          const res = s?.result;
          const scores = res
            ? `<table class="mini"><tr>${categories.map((c) => `<th title="${esc(categoryLabels[c])}">${esc(c)}</th>`).join('')}</tr><tr>${categories
                .map((c) => `<td class="${res.categories[c] < (res.thresholds?.[c] ?? res.bar) ? 'low' : ''}">${res.categories[c].toFixed(1)}</td>`)
                .join('')}</tr></table>${res.medianRank !== null ? `<div>median rank ${res.medianRank}/${res.entrants} · ${res.firsts}/${res.judges.length} firsts</div>` : ''}${res.reasons.length ? `<div class="muted">${esc(res.reasons.join('; '))}</div>` : ''}`
            : '';
          const l1 = d.l1.find((x) => x.icon === t.icon);
          const l1html = l1 && (l1.failures.length || l1.warnings.length) ? `<ul class="l1">${[...l1.failures.map((f) => `<li class="fail">${esc(f)}</li>`), ...l1.warnings.map((w) => `<li>${esc(w)}</li>`)].join('')}</ul>` : '<div class="muted">L1 clean</div>';
          const applied = prev ? (data.find((x) => x.n === prev.round)?.feedback ?? []).filter((f) => f.icon === t.icon) : [];
          const appliedHtml = applied.length
            ? `<ul class="fb">${applied.map((f) => `<li><b>${f.weight.toFixed(2)}</b> <code>${esc(f.part)}</code> ${esc(f.issue)} → <i>${esc(f.fix)}</i></li>`).join('')}</ul>`
            : '<span class="muted">–</span>';
          return `<tr><th scope="row">r${r.round}<div>${badge(r.status)}</div><div class="score">${r.score !== null ? r.score.toFixed(2) : '–'}${r.delta !== null ? ` <small>(${r.delta > 0 ? '+' : ''}${r.delta.toFixed(2)})</small>` : ''}</div>${r.plateau ? '<div class="flag">plateau</div>' : ''}</th><td class="renders">${renders}</td><td>${diff}</td><td>${scores}${l1html}</td><td>${appliedHtml}</td></tr>`;
        })
        .join('\n');
      return `<section id="icon-${esc(t.icon)}"><h2>${esc(t.icon)}</h2><div class="scroll"><table class="rounds"><thead><tr><th>round</th><th>renders ${SIZES.join(' / ')} px, light · dark</th><th>48px diff (red removed, blue added)</th><th>scores · L1</th><th>feedback applied (from previous round)</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
    })
    .join('\n');

  const latest = data.at(-1)?.score;
  const flags = latest?.flags.length ? `<ul class="flags">${latest.flags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : '<p class="muted">No flags in the latest scored round.</p>';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Climb review: ${esc(batch)}</title>
<style>
:root{--bg:#f6f6f4;--fg:#141414;--muted:#6b6b6b;--line:#dcdcd8;--card:#fff;--pass:#1f7a3a;--fail:#b3261e;--pend:#8a6d00;--accent:#3355cc}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#121212;--fg:#ececec;--muted:#9a9a9a;--line:#2c2c2c;--card:#1b1b1b;--pass:#5cc27a;--fail:#ff8a80;--pend:#e0c050;--accent:#8aa4ff}}
*{box-sizing:border-box}body{margin:0;padding:24px 16px;background:var(--bg);color:var(--fg);font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
main{max-width:1280px;margin:0 auto}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:32px 0 8px}
.muted{color:var(--muted);font-size:12px}.scroll{overflow-x:auto}
table{border-collapse:collapse;background:var(--card)}th,td{border:1px solid var(--line);padding:8px;vertical-align:top;text-align:left}
.badge{display:inline-block;font-size:11px;padding:1px 6px;border-radius:9px;border:1px solid currentColor}
.badge.pass,.badge.l2-pass{color:var(--pass)}.badge.fail,.badge.l1-fail{color:var(--fail)}.badge.pending,.badge.unscored{color:var(--pend)}
.flag{color:var(--fail);font-size:11px;font-weight:600;text-transform:uppercase}
.band{display:flex;gap:10px;align-items:flex-end;padding:8px}.band.light{background:#fff}.band.dark{background:#141414}
.band img,.diff{image-rendering:pixelated}.diff{border:1px solid var(--line);background:#fff}
.mini th,.mini td{padding:2px 5px;font-size:11px}.mini td.low{color:var(--fail);font-weight:700}
ul{margin:6px 0;padding-left:18px}.l1 li{font-size:12px}.l1 li.fail{color:var(--fail)}.fb li{font-size:12px}
.spark polyline{fill:none;stroke:var(--accent);stroke-width:1.5}.spark circle{fill:var(--accent)}.spark .bar{stroke:var(--muted);stroke-dasharray:2 2}
.score{font-weight:700;font-size:15px}a{color:var(--accent)}
</style></head><body><main>
<h1>Climb review — ${esc(batch)}</h1>
<p class="muted">${data.length} round(s) · generated ${esc(new Date().toISOString())} · batch dir ${esc(batchDir(batch))}${latest ? ` · latest scored: ${roundName(latest.round)} (${latest.level}) — ${latest.batchPasses ? 'batch passes' : 'batch not passing yet'}` : ''}</p>
<h2>Flags for you</h2>${flags}
<h2>Trajectories</h2><div class="scroll"><table><thead><tr><th>icon</th>${data.map((d) => `<th>r${d.n}${d.score ? ` · ${d.score.level}` : ''}</th>`).join('')}<th>score (dashed = 8)</th></tr></thead><tbody>${overview}</tbody></table></div>
${sections}
</main></body></html>
`;
}

export function writeReview(batch: string): string {
  const file = join(batchDir(batch), 'review.html');
  write(file, reviewHtml(batch));
  return file;
}
