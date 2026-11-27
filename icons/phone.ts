import { defineIcon, line, part, path, transformPath, type Ctx, type Element, type ElementOptions, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { clearOf } from './camera.ts';
import { BADGE, BADGE_ARM, badgeGlyph } from './heart-plus.ts';
import { shifted } from './mail-open.ts';

type Seg = { kind: 'L'; a: Vec; b: Vec } | { kind: 'C'; a: Vec; c1: Vec; c2: Vec; b: Vec };

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1]];
const unit = (a: Vec, b: Vec): Vec => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const D = Math.SQRT1_2;

/**
 * The handset (UI units, centrelines), symmetric about the anti-diagonal x + y = 24: earpiece top left,
 * mouthpiece its mirror bottom right, the back a squircle-like sweep round the bottom left. `back` and
 * `inner` are where the outline crosses the axis (band 5 wide there). The earpiece is a block on the back
 * edge (x 2.75) from the top (y 2.75, reach 3.5) to its face corner `face`, whose cup steps back in to
 * `step` (x 7.5: the handle stays 4.75 wide, more than a 16px stroke of air inside). Small joints reach 1.5.
 */
export const HANDSET = {
  back: [5.5, 18.5] as Vec,
  inner: [9, 15] as Vec,
  edge: 2.75,
  /** Where the back's sweep meets the straight back of the earpiece. */
  sweep: 10,
  top: [8.75, 2.75] as Vec,
  face: [10.75, 8] as Vec,
  step: [7.5, 9.75] as Vec,
  corner: 3.5,
  joint: 1.5,
} as const;

/** The anti-diagonal mirror: earpiece ↔ mouthpiece. */
const mirror = ([x, y]: Vec): Vec => [24 - y, 24 - x];

/** A squircle corner at `v` between unit directions `u1` (in) and `u2` (out): line to it, then the curve. */
function corner(from: Vec, v: Vec, u1: Vec, u2: Vec, r: number): Seg[] {
  const s = add(v, u1, -r);
  const e = add(v, u2, r);
  return [
    { kind: 'L', a: from, b: s },
    { kind: 'C', a: s, c1: add(v, u1, -0.2 * r), c2: add(v, u2, 0.2 * r), b: e },
  ];
}

/** The earpiece half of the outline, from `back` to `inner`. */
function half(): Seg[] {
  const { back, inner, edge, sweep, top, face, step, corner: R, joint: r } = HANDSET;
  const out: Seg[] = [];
  // The back: leaves the axis square to it (up-left) and turns upright onto the earpiece's back edge.
  out.push({ kind: 'C', a: back, c1: add(back, [-D, -D], 3.25), c2: [edge, sweep + 4], b: [edge, sweep] });
  const tl: Vec = [edge, edge];
  out.push(...corner([edge, sweep], tl, [0, -1], [1, 0], R));
  let at = out[out.length - 1]!.b;
  const uFace = unit(top, face);
  out.push(...corner(at, top, [1, 0], uFace, r));
  at = out[out.length - 1]!.b;
  const uStep = unit(face, step);
  out.push(...corner(at, face, uFace, uStep, r));
  at = out[out.length - 1]!.b;
  out.push(...corner(at, step, uStep, [0, 1], r));
  at = out[out.length - 1]!.b;
  // The inner edge: down from the step, arriving square to the axis (down-right).
  out.push({ kind: 'C', a: at, c1: add(at, [0, 1], 2.25), c2: add(inner, [-D, -D], 2), b: inner });
  return out;
}

const f = (n: number): string => String(Math.round(n * 1000) / 1000);
const pt = ([x, y]: Vec): string => `${f(x)} ${f(y)}`;

/**
 * The full outline as path data in UI units: the earpiece half, then its mirror run backwards. `flip` turns
 * it left to right (earpiece top right), for phone-off.
 */
export function handsetD(flip = false): string {
  const h = half();
  const back = [...h].reverse().map((s): Seg =>
    s.kind === 'L'
      ? { kind: 'L', a: mirror(s.b), b: mirror(s.a) }
      : { kind: 'C', a: mirror(s.b), c1: mirror(s.c2), c2: mirror(s.c1), b: mirror(s.a) },
  );
  const q = (v: Vec): string => pt(flip ? [24 - v[0], v[1]] : v);
  let d = `M${q(HANDSET.back)}`;
  for (const s of [...h, ...back]) d += s.kind === 'L' ? `L${q(s.b)}` : `C${q(s.c1)} ${q(s.c2)} ${q(s.b)}`;
  return `${d}Z`;
}

/** The handset outline at this size (`fill` in a solid). */
export function handset(ctx: Ctx, options: ElementOptions = {}, flip = false): Element {
  return path(transformPath(handsetD(flip), { scale: ctx.s(1) }), options);
}

/** phone exactly: the handset, filled in a solid. */
export function handsetParts(ctx: Ctx) {
  return { handset: part([handset(ctx, { fill: true })], { origin: ctx.p(12, 12) }) };
}

/**
 * Centre of the phone-* marks (UI units): the top-right corner the handset curls round, clear of both cups
 * (earpiece face x ≤ 10.75, mouthpiece face y ≥ 13.25) by far more than the badge gap.
 */
export const MARK_C: Vec = [18, 6];
/** Arrow marks: a short arrow with arrow-up's open head cut down to this wing. */
export const MARK_WING = 3;

/**
 * The corner glyphs at `MARK_C`: heart-plus's `badgeGlyph` (circle-plus's mark at arms 2.75, its minus,
 * check.ts's mark at the same width) moved up from heart-plus's badge; the x is the plus turned 45° at
 * circle-x's 0.75 of the arm, as mail-x.
 */
export function phoneGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'check' | 'x'): Element[] {
  const [x, y] = MARK_C;
  if (kind !== 'x') return badgeGlyph(shifted(ctx, x - BADGE[0], y - BADGE[1]), kind);
  const { p } = ctx;
  const d = 0.75 * BADGE_ARM;
  return [line(p(x - d, y - d), p(x + d, y + d)), line(p(x + d, y - d), p(x - d, y + d))];
}

/** The arrow marks in the corner (UI units, tail → tip). */
export const ARROWS = {
  /** Down-left, into the corner the handset curls round. */
  incoming: { tail: [21, 3] as Vec, tip: [15.25, 8.75] as Vec },
  /** Up-right, out of it. */
  outgoing: { tail: [15.25, 8.75] as Vec, tip: [21, 3] as Vec },
  /** Straight right, across the top. */
  forwarded: { tail: [15, 6] as Vec, tip: [21.25, 6] as Vec },
} as const;

/** One of `ARROWS` drawn with arrow-up's `arrowBetween`, head cut down to `MARK_WING`. */
export function phoneArrow(ctx: Ctx, kind: keyof typeof ARROWS): Element[] {
  const { tail, tip } = ARROWS[kind];
  return arrowBetween(ctx, tail, tip, MARK_WING);
}

/**
 * The handset with a mark in the top-right corner. The handset is cut back wherever it comes within the badge
 * gap (a stroke at 16, where wider) of the mark, via camera's `clearOf`; the corner marks sit clear of it, so
 * it stays whole. Solid: the handset fills and the mark stays drawn as lines beside it.
 */
export function markedPhone(ctx: Ctx, mark: readonly Element[]) {
  const { grid, stroke, solid, p } = ctx;
  const origin = { origin: p(12, 12) };
  const markPart = part([...mark], { origin: p(...MARK_C) });
  if (solid) return { handset: part([handset(ctx, { fill: true })], origin), mark: markPart };
  const gap = Math.max(grid.badge.gap, stroke);
  return { handset: part(clearOf(ctx, [handset(ctx)], mark, gap), origin), mark: markPart };
}

/**
 * Phone: the classic telephone handset, earpiece top left, mouthpiece bottom right, its back a soft sweep
 * round the bottom left. Symmetric about the anti-diagonal; the top-right corner stays clear for the
 * phone-* marks. The anchor for every phone-* icon. Solid: the handset fills. Motion: a ring (wiggle).
 */
export default defineIcon({
  id: 'phone',
  tier: 'standard',
  tags: ['call', 'telephone', 'handset', 'dial', 'contact', 'ring'],
  category: 'communication',
  solid: true,
  parts: (ctx) => handsetParts(ctx),
  motion: { recipes: [wiggle('handset', 'hover', 'ring')] },
});
