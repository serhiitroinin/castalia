import { defineIcon, part, polyline } from '@castalia/dsl';
import { sine } from './wave-sine.ts';

/** The washtub (UI units, centrelines): open at `top`, its walls leaning in to the floor at `base`. */
const TUB = { top: 6.5, base: 19.5, tl: 2.75, bl: 5.25 } as const;
/** The water line: wave-sine's curve, two waves across the tub at `y`. */
const WATER = { y: 10.5, amp: 1.25, periods: 2 } as const;

/** Where the left wall passes height `y`. */
const wallX = (y: number): number => TUB.tl + ((TUB.bl - TUB.tl) * (y - TUB.top)) / (TUB.base - TUB.top);

/**
 * Wash: the laundry care symbol, a tub with leaning walls (soft bottom corners, reach 2) and a wavy water line across
 * it near the top (wave-sine's curve). No solid.
 */
export default defineIcon({
  id: 'wash',
  tier: 'standard',
  tags: ['laundry', 'washing', 'care label', 'machine wash', 'clothes', 'detergent'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, base, tl, bl } = TUB;
    const x0 = wallX(WATER.y);
    return {
      tub: part([
        polyline([
          [...p(tl, top), 0],
          [...p(bl, base), s(2)],
          [...p(24 - bl, base), s(2)],
          [...p(24 - tl, top), 0],
        ]),
      ]),
      water: part([sine(ctx, x0, 24 - x0, WATER.y, WATER.amp, WATER.periods)]),
    };
  },
});
