import { defineIcon } from '@castalia/dsl';
import { fallingFrom, strokeK, type Mark } from './cloud.ts';
import { COLS, drop, STAGGER } from './cloud-rain.ts';

/**
 * Cloud-hail: on the rain rhythm, each column a short streak with a hailstone (a dot one and a half strokes
 * across) below it on the floor, the middle one lower.
 */
export default defineIcon({
  id: 'cloud-hail',
  tier: 'standard',
  tags: ['weather', 'hail', 'hailstorm', 'ice', 'sleet', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const r = 0.8 * k;
    const gap = k;
    const L = k > 2 ? 1.25 : 2;
    return fallingFrom(
      ctx,
      COLS.flatMap((x, i): Mark[] => {
        const c = 22 - r - (i === 1 ? 0 : STAGGER);
        const end = c - r - gap - k / 2;
        return [drop(x, end - L, end), { a: [x, c], b: [x, c], r }];
      }),
    );
  },
});
