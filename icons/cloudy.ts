import { defineIcon, part } from '@castalia/dsl';
import { behindCloud, cloudShape, lobesAt, strokeK, type Place } from './cloud.ts';

/** Front cloud low left, a smaller one behind it high right. */
const FRONT_L: Place = { c: [10.25, 15.25], f: 0.8 };
const BACK: Place = { c: [14.9, 8.5], f: 0.68 };

/**
 * Cloudy: two clouds, a large one low left in front of a smaller one high right; the back cloud is cut back a
 * stroke clear of the front one, so its top and right lobes show.
 */
export default defineIcon({
  id: 'cloudy',
  tier: 'standard',
  tags: ['weather', 'clouds', 'overcast', 'grey sky', 'dull', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const o = (pl: Place) => ({ origin: ctx.p(...lobesAt(pl, k).lobes[1].c) });
    return {
      back: part(behindCloud(ctx, [cloudShape(ctx, BACK)], FRONT_L), o(BACK)),
      front: part([cloudShape(ctx, FRONT_L)], o(FRONT_L)),
    };
  },
});
