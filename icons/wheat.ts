import { defineIcon, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { leafShape } from './leaf.ts';
import { is16 } from './server.ts';

/**
 * The ear (UI units, centrelines): a straight stalk at x 12 from the base up to the top grain, two pairs of
 * grains leaving it at 45° (bases on the stalk, spaced 5; one pair at 16px), and a top grain standing up the stalk's line.
 */
const X = 12;
const EAR = { pairs: [16.5, 11.5], top: 8.25, reach: 4.5, w: 1.6 };
/** At 16px two pairs close up into a blot: one pair, longer and fuller, with the top grain. */
const EAR_16 = { pairs: [14.5], top: 8.5, reach: 5.5, w: 1.5 };

/** Wheat's elements: the stalk, the paired grains (leaf.ts lenses, both ends pointed) and the top grain. Shared by wheat-off. */
export function wheatElements(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { pairs, top, reach, w } = is16(ctx) ? EAR_16 : EAR;
  const grain = (base: Vec, tip: Vec): Element => leafShape(ctx, base, tip, w, 0, 1);
  return [
    line(p(X, 21.25), p(X, top)),
    ...pairs.flatMap((y) => [grain([X, y], [X - reach, y - reach]), grain([X, y], [X + reach, y - reach])]),
    grain([X, top], [X, 2.75]),
  ];
}

/** Wheat: an ear of wheat, upright, grains in pairs either side of the stalk and one at the top. No solid. */
export default defineIcon({
  id: 'wheat',
  tier: 'standard',
  tags: ['grain', 'cereal', 'gluten', 'farm', 'harvest', 'flour'],
  category: 'food',
  parts: (ctx) => ({ ear: part(wheatElements(ctx), { origin: ctx.p(12, 21.25) }) }),
});
