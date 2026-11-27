import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { bellBody, bellClapper, bellHighlight, bellKnob, KNOB, RIM } from './bell.ts';
import { markArm } from './circle-plus.ts';
import { insideOf } from './image.ts';
import { BADGE_C, BADGE_R, badgeGap, cornerGlyph } from './_badge.ts';

/**
 * bell-snooze's corner: centre and arm (UI units), top right beside the dome's shoulder. The plus and minus
 * use the shared bottom-right badge (`_badge.ts`); the snooze "z" stays up here.
 */
export const CORNER: Vec = [19.5, 4.5];
export const CORNER_ARM = markArm - 1.75;

/** The plus or the minus at the top-right `CORNER` (kept for importers; bell-plus itself uses the shared badge). */
export function cornerMark({ p }: Ctx, kind: 'plus' | 'minus'): Element[] {
  const [x, y] = CORNER;
  const a = CORNER_ARM;
  const h = line(p(x - a, y), p(x + a, y));
  return kind === 'minus' ? [h] : [h, line(p(x, y - a), p(x, y + a))];
}

/** Samples along the glyph centrelines (grid units). */
function glyphSamples({ grid }: Ctx, glyph: readonly Element[]): Vec[] {
  const out: Vec[] = [];
  for (const g of glyph) {
    for (const sp of elementGeometry(g, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.05));
      for (let i = 0; i <= n; i++) out.push(G.subpathPointAt(sp, (i / n) * L));
    }
  }
  return out;
}

/** Drop near-zero segments a cut can leave at a joint (a sliver of arc would re-parse as a wild arc). */
const tidy = (sp: Subpath): Subpath => ({ ...sp, segments: sp.segments.filter((g) => G.segLength(g) > 1e-3) });

/**
 * The bell with a corner modifier (`glyph`, drawn around `centre`). Outline: the body is cut back around
 * the glyph with the badge gap (a stroke at 16, where that is wider), as heart-plus; knob, highlight and
 * clapper stay whole. Solid: the filled body is notched along the same clearance line (traced round the
 * glyph from its centre), the highlight cut out, and the glyph sits in the notch.
 */
export function badgedBell(ctx: Ctx, glyph: readonly Element[], centre: Vec = CORNER) {
  const { grid, stroke, solid, p } = ctx;
  const gap = badgeGap(ctx);
  const R = stroke + gap; // centreline clearance: glyph half stroke + gap + body half stroke
  const samples = glyphSamples(ctx, glyph);
  const gd = (q: Vec): number => samples.reduce((m, t) => Math.min(m, G.dist(q, t)), Infinity);
  const [sp] = elementGeometry(bellBody(ctx), grid);
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, (q) => gd(q) < R)).map(tidy);
  const clapper = part(bellClapper(ctx), { origin: p(12, RIM.y) });
  const extras = [bellKnob(ctx), bellHighlight(ctx)];
  const origin = p(...KNOB[1]);
  // The shared badge pivots on its centre; the snooze z keeps its part as it was.
  const badgePartAt = (g: readonly Element[]) => (centre === CORNER ? part([...g]) : part([...g], { origin: p(...centre) }));
  if (!solid) {
    return {
      body: part([path(G.subpathsToD(pieces)), ...extras], { origin }),
      clapper,
      badge: badgePartAt(glyph),
    };
  }
  const open = pieces.reduce((x, y) => (G.subpathLength(y) > G.subpathLength(x) ? y : x));
  const c = p(...centre);
  // The clearance line is star-shaped about the glyph centre: find its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(Math.max(CORNER_ARM, BADGE_R));
    for (let k = 0; k < 40; k++) {
      const m = (lo + hi) / 2;
      if (gd(G.add(c, G.mul(u, m))) < R) lo = m;
      else hi = m;
    }
    return G.add(c, G.mul(u, (lo + hi) / 2));
  };
  const a = G.subpathStart(open);
  const b = G.subpathEnd(open);
  const ang = (q: Vec): number => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const t0 = ang(b);
  const inside = insideOf(sp!);
  let ccw = ang(a) - t0;
  while (ccw <= 0) ccw += 2 * Math.PI;
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 60)));
  const f = G.fmt;
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${f(q[0])} ${f(q[1])}`;
  }
  d += 'Z';
  return {
    body: part([path(d, { fill: true }), ...extras], { origin }),
    clapper,
    badge: badgePartAt(glyph),
  };
}

/**
 * Bell-plus: the bell with the shared corner plus (`_badge.ts`) at the bottom right. The rim's right flare is
 * cut back around it with the badge gap; dome, clapper and knob stay whole. Solid: the filled bell is notched
 * along the same line and the plus sits in the notch.
 */
export default defineIcon({
  id: 'bell-plus',
  tier: 'standard',
  tags: ['add notification', 'new alert', 'reminder', 'alarm', 'subscribe', 'plus'],
  category: 'status',
  solid: true,
  parts: (ctx) => badgedBell(ctx, cornerGlyph(ctx, 'plus'), BADGE_C),
});
