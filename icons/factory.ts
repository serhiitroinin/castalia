import { defineIcon, dot, part, polygon, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The factory (UI units, centrelines): a chimney x 2.75–7.5 up to y 3, then a sawtooth roof of two teeth rising
 * from the roof line `base` to `peak` (steep enough that their parallel slopes stay 4.5 apart, the ink gap at 16),
 * the right wall down to the floor.
 */
export const FACTORY = { l: 2.75, chimney: 7.5, top: 3, mid: 14.25, r: 21.25, base: 13, peak: 6.25, floor: 21.25 } as const;

/**
 * Factory: a works with a tall chimney on the left and a two-tooth sawtooth roof, a row of window dots low on its
 * front (three from 20, two at 16). No solid.
 */
export default defineIcon({
  id: 'factory',
  tier: 'rich',
  tags: ['industry', 'plant', 'manufacturing', 'production', 'mill', 'works'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, chimney, top, mid, r, base, peak, floor } = FACTORY;
    const windows = strokeK(ctx) > 2 ? [8.5, 15.5] : [7.25, 12, 16.75];
    return {
      factory: part(
        [
          polygon([
            [...p(l, floor), s(1.5)],
            [...p(l, top), s(1.2)],
            [...p(chimney, top), s(1.2)],
            [...p(chimney, base), s(1.2)],
            [...p(mid, peak), s(1.2)],
            [...p(mid, base), s(1.2)],
            [...p(r, peak), s(1.2)],
            [...p(r, floor), s(1.5)],
          ]),
          ...windows.map((x) => dot(p(x, 17))),
        ],
        { origin: p(12, floor) },
      ),
    };
  },
});
