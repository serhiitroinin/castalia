import {
  defineIcon,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  polyline,
  transformPath,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';
import { insideOf } from './image.ts';
import { BADGE_C, BADGE_R, badgeGap, cornerGlyph } from './_badge.ts';

/** heart's outline at 20 and up (UI units), copied from icons/heart.ts, which does not export it. */
export const HEART =
  'M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z';
/** heart's pixel-hinted outline for 16 (stroke 2.25), copied from icons/heart.ts. */
export const HEART16 =
  'M12 7C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3.375 7 3.375 9.75C3.375 14.25 9 18.9 12 20.25C15 18.9 20.625 14.25 20.625 9.75C20.625 7 18.8 4.25 16.1 4.25C14.5 4.25 13 5.1 12 7Z';
/** heart's highlight (upper left, from 24px), copied from icons/heart.ts. */
export const HEART_HIGHLIGHT = 'M6.25 9.25a2.3 2.3 0 0 1 1.8-1.9';

/** True at 16px (stroke 2.25 in 24-unit space), where heart switches to its hinted outline. */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** The heart outline for this size, in grid units (`fill` for the solid). */
export function heartOutline(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  return path(transformPath(is16(ctx) ? HEART16 : HEART, { scale: ctx.s(1) }), options);
}

/** The heart's highlight, from 24px; knocked out of the fill in solid. */
export const heartHighlight = (ctx: Ctx): Element =>
  path(transformPath(HEART_HIGHLIGHT, { scale: ctx.s(1) }), { knock: true, min: 24 });

/**
 * heart-plus's old badge centre and arm (UI units), still used by phone and mail-open's corner glyphs. The heart
 * family itself now draws the shared badge (`_badge.ts`, centre 18 18, arms 3).
 */
export const BADGE: Vec = [18.5, 18.5];
export const BADGE_ARM = markArm - 1.25;

/** The old corner modifiers at `BADGE` (arms 2.75), kept for phone and mail-open. */
export function badgeGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'check'): Element[] {
  const { p, s } = ctx;
  const [x, y] = BADGE;
  const a = BADGE_ARM;
  if (kind === 'check') {
    // check.ts's mark (15 wide) scaled to the plus's 5.5 width plus a little, since a check carries less ink.
    const k = (2 * a + 0.5) / 15;
    const pts = scaledCheck(k).map(([u, v]) => p(u - 12 + x, v - 12 + y + 0.25));
    return [polyline([pts[0]!, [...pts[1]!, s(1.2)], pts[2]!])];
  }
  const h = line(p(x - a, y), p(x + a, y));
  return kind === 'minus' ? [h] : [h, line(p(x, y - a), p(x, y + a))];
}

/**
 * The heart with a corner modifier centred on `centre` (motion pivot and solid notch centre). The heart is cut back wherever it comes within the clearance
 * (glyph half stroke + gap + heart half stroke; gap = badge gap, or a stroke where wider) of the glyph's
 * centreline, so one long piece remains, point and both lobes intact. Solid: the filled heart is notched
 * along the same clearance line (traced round the glyph from the badge centre), the highlight cut out,
 * and the glyph sits in the notch.
 */
export function badgedHeart(ctx: Ctx, glyph: readonly Element[], centre: Vec = BADGE_C) {
  const { grid, stroke, solid, p } = ctx;
  const R = stroke + badgeGap(ctx);
  const samples: Vec[] = [];
  for (const g of glyph) {
    for (const sp of elementGeometry(g, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.05));
      for (let i = 0; i <= n; i++) samples.push(G.subpathPointAt(sp, (i / n) * L));
    }
  }
  const gd = (q: Vec): number => samples.reduce((m, t) => Math.min(m, G.dist(q, t)), Infinity);
  const near = (q: Vec): boolean => gd(q) < R;
  const [sp] = elementGeometry(heartOutline(ctx), grid);
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, near)).filter((x) => G.subpathLength(x) > 2 * stroke);
  const highlight = heartHighlight(ctx);
  if (!solid) {
    return {
      heart: part([path(G.subpathsToD(pieces)), highlight], { origin: p(12, 12) }),
      badge: part([...glyph], { origin: p(...centre) }),
    };
  }
  const open = pieces.reduce((x, y) => (G.subpathLength(y) > G.subpathLength(x) ? y : x));
  const c = p(...centre);
  // The clearance line is star-shaped about the badge centre: find its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(BADGE_R);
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
  let t1 = ang(a);
  // Go from the end back to the start round the side that lies inside the heart.
  const inside = insideOf(sp!);
  let ccw = t1 - t0;
  while (ccw <= 0) ccw += 2 * Math.PI;
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  t1 = t0 + span;
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 60)));
  const f = G.fmt;
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${f(q[0])} ${f(q[1])}`;
  }
  d += 'Z';
  return {
    heart: part([path(d, { fill: true }), highlight], { origin: p(12, 12) }),
    badge: part([...glyph], { origin: p(...centre) }),
  };
}

/**
 * Heart-plus: heart with the shared corner plus (`_badge.ts`), bottom right. The heart's lower
 * right is cut back around the plus with the badge gap, leaving its point and both lobes. Solid: the
 * filled heart is notched along the same line and the plus sits in the notch.
 */
export default defineIcon({
  id: 'heart-plus',
  tier: 'standard',
  tags: ['add favourite', 'like', 'love', 'favorite', 'save', 'plus'],
  category: 'status',
  solid: true,
  parts: (ctx) => badgedHeart(ctx, cornerGlyph(ctx, 'plus')),
});
