import { defineIcon, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Backpack: a tall bag, its top corners well rounded and its base squarer, a carry loop on top and a front pocket
 * standing on the base; from 24 the pocket gets its flap seam. At 20 and 16 the pocket narrows so its sides keep a stroke
 * of air from the bag's. No solid.
 */
export default defineIcon({
  id: 'backpack',
  tier: 'rich',
  tags: ['bag', 'rucksack', 'school', 'hiking', 'travel', 'luggage'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    const [pl, pr] = strokeK(ctx) > 1.6 ? [9.5, 14.5] : [8.75, 15.25];
    return {
      bag: part(
        [
          polygon([v(5, 7.25, 4.5), v(19, 7.25, 4.5), v(19, 21.25, 2), v(5, 21.25, 2)]),
          polyline([v(9.5, 7.25), v(9.5, 2.75, 2), v(14.5, 2.75, 2), v(14.5, 7.25)]),
        ],
        { origin: p(12, 21.25) },
      ),
      pocket: part(
        [
          polyline([v(pl, 21.25), v(pl, 14.25, 2), v(pr, 14.25, 2), v(pr, 21.25)]),
          line(p(pl, 17.5), p(pr, 17.5), { min: 24 }),
        ],
        { origin: p(12, 21.25) },
      ),
    };
  },
});
