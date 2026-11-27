import { circle, defineIcon, elementGeometry, geometry as G, part, path, polyline, type Ctx, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { insideOf } from './image.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/** Face centre and the ring radius per stroke `k` (UI units): circle-plus's ring, ink on the 20 keyline. */
export const CLOCK_C: Vec = [12, 12];
export const clockR = (k: number): number => 10 - k / 2;
/** The hour hand points at about 4 o'clock: this many degrees below east (clockwise on screen). */
export const HOUR_DEG = 30;

/**
 * Hand lengths for a face of centreline radius `r` at stroke `k` (UI units): the minute hand 0.55 r, held
 * a stroke of ink (+ a quarter for snapping) inside the ring; the hour hand 0.7 of it.
 */
export function handLengths(r: number, k: number): { minute: number; hour: number } {
  const minute = Math.min(0.55 * r, r - 2 * k - 0.25);
  return { minute, hour: 0.7 * minute };
}

/**
 * The hands as one bent stroke, as rotate-ccw-clock and clipboard-clock's badge: from 12 o'clock into the
 * centre (soft elbow, reach 1.2) and out at `hourDeg` (clockwise from east).
 */
export function clockHands(ctx: Ctx, c: Vec = CLOCK_C, r = clockR(strokeK(ctx)), hourDeg = HOUR_DEG, options: { knock?: true } = {}): Element {
  const { p, s } = ctx;
  const { minute, hour } = handLengths(r, strokeK(ctx));
  const a = (hourDeg * Math.PI) / 180;
  return polyline(
    [p(c[0], c[1] - minute), [...p(c[0], c[1]), s(1.2)], p(c[0] + hour * Math.cos(a), c[1] + hour * Math.sin(a))],
    options,
  );
}

export interface FaceOptions {
  /** Face centre (UI units). */
  c?: Vec;
  /** Ring centreline radius (UI units); circle-plus's ring by default. */
  r?: number;
  /** Hour-hand angle, degrees clockwise from east. */
  hourDeg?: number;
}

/**
 * The clock face every clock-family icon is built from: a ring and the bent hands. Solid: the ring fills
 * as a disc and the hands are cut out of it.
 */
export function clockFace(ctx: Ctx, { c = CLOCK_C, r = clockR(strokeK(ctx)), hourDeg = HOUR_DEG }: FaceOptions = {}) {
  const { p, s, solid } = ctx;
  return {
    face: part([circle(p(...c), s(r), { fill: true })], { origin: p(...c) }),
    hands: part([clockHands(ctx, c, r, hourDeg, solid ? { knock: true } : {})], { origin: p(...c) }),
  };
}

/** Drop near-zero segments a cut can leave at a joint. */
const tidy = (sp: Subpath): Subpath => ({ ...sp, segments: sp.segments.filter((g) => G.segLength(g) > 1e-3) });

/**
 * A closed outline notched round a corner glyph (solid badges, as bell-plus / heart-plus): the outline is cut
 * back to the clearance line (glyph centreline + 2 half strokes + the gap) and that line is traced round the
 * glyph from `centre` to close the fill.
 */
export function notched(ctx: Ctx, outline: Element, glyph: readonly Element[], centre: Vec): Element {
  const { grid, stroke } = ctx;
  const R = stroke + Math.max(grid.badge.gap, stroke);
  const samples: Vec[] = [];
  for (const g of glyph) {
    if (g.kind === 'dot') {
      samples.push(g.c);
      continue;
    }
    for (const sp of elementGeometry(g, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.05));
      for (let i = 0; i <= n; i++) samples.push(G.subpathPointAt(sp, (i / n) * L));
    }
  }
  const gd = (q: Vec): number => samples.reduce((m, t) => Math.min(m, G.dist(q, t)), Infinity);
  const [sp] = elementGeometry(outline, grid);
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, (q) => gd(q) < R)).map(tidy);
  if (!pieces.length || G.subpathLength(pieces[0]!) >= G.subpathLength(sp!) - 1e-6) return { ...outline, options: { ...outline.options, fill: true } };
  const open = pieces.reduce((x, y) => (G.subpathLength(y) > G.subpathLength(x) ? y : x));
  const c = ctx.p(...centre);
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(4);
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
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return path(`${d}Z`, { fill: true });
}

/** Badge centre for the clock family (UI units): heart-plus's corner, half a unit past the rulebook badge. */
export const CLOCK_BADGE_C: Vec = [18.5, 18.5];

/**
 * A badged clock's face: the ring a unit smaller, its centre moved up-left so its top and left ink stay on
 * the keyline. The badge then sits mostly outside the ring and only its lower-right arc is cut.
 */
export const BADGED_SHRINK = 1;
export const BADGED_C: Vec = [CLOCK_C[0] - BADGED_SHRINK, CLOCK_C[1] - BADGED_SHRINK];

/**
 * The clock with a corner modifier, bottom right (the bell-plus / heart-plus convention). Outline: ring and
 * hands cut back wherever they come within the badge gap (a stroke at 16) of the glyph's ink, via camera's
 * `clearOf`. Solid: the disc is notched along the same clearance line, hands cut out, glyph in the notch.
 */
export function badgedClock(ctx: Ctx, glyph: readonly Element[], origin: Vec = CLOCK_BADGE_C, face: FaceOptions = {}) {
  const { p, s, solid } = ctx;
  const c = face.c ?? BADGED_C;
  const r = face.r ?? clockR(strokeK(ctx)) - BADGED_SHRINK;
  const hands = clockHands(ctx, c, r, face.hourDeg ?? HOUR_DEG, solid ? { knock: true } : {});
  const badge = part([...glyph], { origin: p(...origin) });
  if (solid) {
    return {
      face: part([notched(ctx, circle(p(...c), s(r)), glyph, origin)], { origin: p(...c) }),
      hands: part([hands], { origin: p(...c) }),
      badge,
    };
  }
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  return {
    face: part(clearOf(ctx, [circle(p(...c), s(r))], glyph, gap), { origin: p(...c) }),
    hands: part(clearOf(ctx, [hands], glyph, gap), { origin: p(...c) }),
    badge,
  };
}

/**
 * Clock: circle-plus's ring (ink on the circle keyline) with two hands as one bent stroke, 12 o'clock and
 * about 4 o'clock, minute hand 0.55 of the radius, a stroke of ink clear of the ring at every size. The base
 * of every clock-* icon and of alarm-clock, history, timer and watch (`clockFace`). Solid: filled disc,
 * hands cut out. Motion: the hands sweep round.
 */
export default defineIcon({
  id: 'clock',
  tier: 'standard',
  tags: ['time', 'hour', 'schedule', 'pending', 'recent', 'watch'],
  category: 'time',
  solid: true,
  parts: (ctx) => clockFace(ctx),
  motion: { recipes: [turn('hands', 360, 'hover', 'sweep')] },
});
