import { defineIcon, line, part, path, polyline, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The shredder (UI units, centrelines): a landscape machine body 18.5 wide (2.75–21.25) and 5 tall
 * (`top`–`base`, reach 3.5, clamped near round); a page (11 wide, reach 2 at its top corners) standing in
 * its top edge, its sides running into the slot; and the strips falling out of the base to the bottom of
 * the live area, alternating long and short. Four strips 3 apart at 24, three 4.5 apart at 16/20 (a stroke
 * of air between them).
 */
export const SHREDDER = { l: 2.75, r: 21.25, top: 10, base: 15, pageL: 6.5, pageR: 17.5, pageT: 2.75, end: 21.25 } as const;

/** The page: file's sheet cut off by the slot, its fold (3.5 cut, radius 1.5) at the top-right corner from 20px, a stroke of air above the slot. */
function page(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { pageL, pageR, pageT, top } = SHREDDER;
  if (strokeK(ctx) > 2) return [polyline([p(pageL, top), [...p(pageL, pageT), s(2)], [...p(pageR, pageT), s(2)], p(pageR, top)])];
  const c = 3.5;
  return [
    polyline([p(pageL, top), [...p(pageL, pageT), s(2)], p(pageR - c, pageT), p(pageR, pageT + c), p(pageR, top)]),
    path(transformPath(`M${pageR - c} ${pageT}V${pageT + c - 1.5}a1.5 1.5 0 0 0 1.5 1.5H${pageR}`, { scale: s(1) })),
  ];
}

function strips(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { base, end } = SHREDDER;
  const xs = strokeK(ctx) < 1.6 ? [7.5, 10.5, 13.5, 16.5] : [7.5, 12, 16.5];
  return xs.map((x, i) => line(p(x, base), p(x, i % 2 ? end - 1.5 : end)));
}

/** Shredder: a page going into the machine's slot and strips falling out below. No solid. */
export default defineIcon({
  id: 'shredder',
  tier: 'standard',
  tags: ['shred', 'destroy', 'document', 'confidential', 'secure', 'dispose'],
  category: 'files',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, top, base } = SHREDDER;
    return {
      page: part(page(ctx)),
      machine: part([roundedRect(...p(l, top), s(r - l), s(base - top), s(3.5))]),
      strips: part(strips(ctx)),
    };
  },
});
