import { defineIcon } from '@castalia/dsl';
import { fallingFrom, strokeK, type Mark } from './cloud.ts';
import { fallFloor } from './cloud-rain.ts';

/**
 * Cloud-fog: the high cloud over two level bands of mist, offset one under the other (the upper left, the lower
 * right) and spaced on the rain rhythm's depth.
 */
export default defineIcon({
  id: 'cloud-fog',
  tier: 'standard',
  tags: ['weather', 'fog', 'mist', 'haze', 'foggy', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const y1 = fallFloor(ctx);
    const y0 = y1 - Math.max(3.5, 2 * k);
    const band = (x0: number, x1: number, y: number): Mark => ({ a: [x0, y], b: [x1, y] });
    return fallingFrom(ctx, [band(4.5, 15, y0), band(9, 19.5, y1)]);
  },
});
