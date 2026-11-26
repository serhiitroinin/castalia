import { circle, defineIcon, elementGeometry, geometry as G, line, part, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { insideOf, trim } from './image.ts';

/** Landscape sheet (centrelines): 18.5 × 13, the container reach 4.5. */
const SHEET = { x: 2.75, y: 3.75, w: 18.5, h: 13 } as const;
/** The seal: award's medal at r 3.25, sitting on the sheet's bottom-right corner. */
const SEAL_C: Vec = [16.5, 15];
const RING = 3.25;
/**
 * Two ribbon tails leave the ring's lower rim (25° either side of straight down) and splay to the floor.
 * 16 (stroke 2.25): they leave at 40° and land wider, or their tops merge into one blot.
 */
const TAIL = { at: 25, foot: 2.75, b: 21.25 } as const;
const TAIL16 = { at: 40, foot: 3.25, b: 21.25 } as const;

function seal({ p, s, stroke }: Ctx) {
  const [cx, cy] = SEAL_C;
  const t = stroke / s(1) > 2 ? TAIL16 : TAIL;
  const a = (t.at * Math.PI) / 180;
  const tail = (dir: 1 | -1) =>
    line(p(cx + dir * RING * Math.sin(a), cy + RING * Math.cos(a)), p(cx + dir * t.foot, t.b));
  return { ring: circle(p(cx, cy), s(RING)), tails: [tail(-1), tail(1)] };
}

/**
 * Certificate: a landscape sheet with two text lines, and a rosette seal (a ring over two splayed
 * ribbon tails) on its bottom-right corner. The sheet stops a stroke of ink short of the seal, as images trims
 * its back frame. The short text line ships from 24. No solid.
 */
export default defineIcon({
  id: 'certificate',
  tier: 'standard',
  tags: ['diploma', 'award', 'credential', 'license', 'qualification', 'seal'],
  category: 'files',
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const { ring, tails } = seal(ctx);
    const sps = [ring, ...tails].flatMap((el) => elementGeometry(el, grid));
    const inRing = insideOf(elementGeometry(ring, grid)[0]!);
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    const hidden = (q: Vec): boolean => inRing(q) || sps.some((sp) => G.nearestOnSubpath(sp, q).distance < clear);
    const sheet = roundedRect(...p(SHEET.x, SHEET.y), s(SHEET.w), s(SHEET.h), s(4.5));
    return {
      sheet: part(trim(ctx, sheet, hidden)),
      text: part([line(p(7, 8.5), p(14, 8.5)), line(p(7, 12), p(10.5, 12), { min: 24 })]),
      seal: part([ring, ...tails], { origin: p(...SEAL_C) }),
    };
  },
});
