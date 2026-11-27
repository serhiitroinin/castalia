import { defineIcon } from '@castalia/dsl';
import { fallingFrom, strokeK, type Mark, type P } from './cloud.ts';
import { COLS } from './cloud-rain.ts';

/**
 * Cloud-snow: under the high cloud, flakes as round dots (a little over a stroke across) in two staggered rows: three on the rain columns sitting
 * on the floor, two between them above.
 */
export default defineIcon({
  id: 'cloud-snow',
  tier: 'standard',
  tags: ['weather', 'snow', 'snowfall', 'winter', 'cold', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const r = 0.65 * k;
    const y1 = 22 - r;
    const y0 = y1 - Math.max(4, 2.6 * k);
    const flake = (q: P): Mark => ({ a: q, b: q, r });
    return fallingFrom(ctx, [
      flake([(COLS[0] + COLS[1]) / 2, y0]),
      flake([(COLS[1] + COLS[2]) / 2, y0]),
      ...COLS.map((x) => flake([x, y1])),
    ]);
  },
});
