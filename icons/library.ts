import { defineIcon, line, part, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './file-check.ts';

/**
 * The bookcase (UI units, centrelines): two side posts 4–20 joined by the floor plank at 21.25 (its two
 * corners the container reach 4.5) and a shelf across at `SHELF`; the top stays open, so it reads as
 * shelving and not a cabinet or a grid. Each bay holds three books by their spines, standing on its floor:
 * two upright of different heights and one leaning, the lean on the right in the top bay and on the left
 * in the bottom one.
 */
const CASE = { l: 4, r: 20, t: 2.75, b: 21.25 } as const;
const SHELF = 12;
const LEAN_DEG = 24;

function spines(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  // Spine pitch: a min ink gap between neighbours and from the posts (4.25 at 24, 4.5 at 20, 4.75 at 16).
  const gap = k > 2 ? 4.75 : k > 1.6 ? 4.5 : 4.25;
  const a = (LEAN_DEG * Math.PI) / 180;
  const h = SHELF - CASE.t;
  const up = (x: number, floor: number, rise: number) => line(p(x, floor), p(x, floor - rise));
  const lean = (x: number, floor: number, len: number, dir: 1 | -1): Element => {
    const top: Vec = [x - dir * len * Math.sin(a), floor - len * Math.cos(a)];
    return line(p(x, floor), p(...top));
  };
  const l1 = CASE.l + gap;
  const l2 = l1 + gap;
  const r1 = CASE.r - gap;
  if (k > 2) {
    // 16: a bay has room for only two spines a gap apart, so the top bay keeps the upright pair and the
    // bottom one the lean, against an upright at the right.
    return [
      up(l1, SHELF, 0.55 * h),
      up(l2, SHELF, 0.64 * h),
      lean(l1 + 0.5, CASE.b, 0.6 * h, -1),
      up(r1, CASE.b, 0.64 * h),
    ];
  }
  return [
    up(l1, SHELF, 0.55 * h),
    up(l2, SHELF, 0.64 * h),
    lean(r1 + 1, SHELF, 0.6 * h, 1),
    // Bottom bay, the top bay mirrored about x 12 less its outer upright: the lean on the left against the
    // tall upright, the right end of the shelf left free.
    lean(24 - (r1 + 1), CASE.b, 0.6 * h, -1),
    up(24 - l2, CASE.b, 0.64 * h),
  ];
}

/**
 * Library: a bookcase, a frame with a shelf across the middle and books by their spines in both bays
 * (upright ones of different heights and one leaning, mirrored between the bays). Unlike
 * books (a loose row of whole books) the furniture is the picture. No solid.
 */
export default defineIcon({
  id: 'library',
  tier: 'standard',
  tags: ['bookcase', 'bookshelf', 'collection', 'knowledge', 'wiki', 'reading'],
  category: 'files',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    const frame = [
      roundedRect(...p(CASE.l, CASE.t), s(CASE.r - CASE.l), s(CASE.b - CASE.t), r.outer),
      line(p(CASE.l, SHELF), p(CASE.r, SHELF)),
    ];
    return { case: part(frame), books: part(spines(ctx)) };
  },
});
