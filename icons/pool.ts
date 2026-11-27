import { defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';
import { figure16 } from './skateboarding.ts';
import { waveStack } from './waves.ts';

/** Ladder rails (UI units): each hooks over the pool edge to the left and drops straight into the water. */
const RAILS = [8.5, 17.5] as const;
const HOOK = { w: 4.5, top: 2.75, foot: 4.75 } as const;

function rail(ctx: Ctx, x: number, bottom: number) {
  const { p, s } = ctx;
  return polyline([p(x - HOOK.w, HOOK.foot), [...p(x - HOOK.w, HOOK.top), s(1.5)], [...p(x, HOOK.top), s(1.5)], p(x, bottom)]);
}

/**
 * Pool: a swimming pool, the ladder's two rails hooking over the edge and dropping toward the water, rungs between
 * them, above ripples (waves' helper, as swimming). 16 keeps one rung and one row of water; 20 and up two of each.
 * No solid.
 */
export default defineIcon({
  id: 'pool',
  tier: 'standard',
  tags: ['swimming pool', 'ladder', 'water', 'swim', 'hotel', 'amenity'],
  category: 'sports',
  parts: (ctx) => {
    const { p } = ctx;
    const small = figure16(ctx);
    const bottom = small ? 13 : 12.5;
    const rungs = small ? [9.25] : [7.75, 11];
    return {
      ladder: part([
        ...RAILS.map((x) => rail(ctx, x, bottom)),
        ...rungs.map((y) => line(p(RAILS[0], y), p(RAILS[1], y))),
      ]),
      water: part([
        small
          ? waveStack(ctx, { ys: [19.25], amp: 1.25, periods: 2 })
          : waveStack(ctx, { ys: [16.75, 21], amp: 1, periods: 2 }),
      ]),
    };
  },
});
