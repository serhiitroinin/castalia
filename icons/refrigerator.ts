import { defineIcon, line, part } from '@castalia/dsl';
import { is16, strokeK } from './home.ts';
import { cabinet, type Box } from './washing-machine.ts';

/** The fridge cabinet: tall and narrower than the other appliances (UI units, centrelines). */
export const FRIDGE: Box = { l: 5.5, r: 18.5, t: 2.75, b: 21.25 };

/**
 * Refrigerator: a tall cabinet split into a small freezer door on top and the fridge door below, each with a
 * vertical handle near the left edge (two strokes in at 16, so it doesn't merge with the wall;
 * at 16 the freezer handle goes and the fridge handle drops clear of the split). Solid: the cabinet
 * fills, the split and handles cut out.
 */
export default defineIcon({
  id: 'refrigerator',
  tier: 'rich',
  tags: ['fridge', 'freezer', 'kitchen', 'cold', 'appliance', 'icebox'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const { l, r } = FRIDGE;
    const split = 9.25;
    const small = is16(ctx);
    const hx = l + Math.max(3, 2 * strokeK(ctx));
    return {
      cabinet: part([cabinet(ctx, FRIDGE, { fill: true }), line(p(l, split), p(r, split), { knock: true })]),
      handles: part([line(p(hx, 5.5), p(hx, 6.75), { knock: true, min: 20 }), line(p(hx, 12.25 + (small ? 1.5 : 0)), p(hx, 15.75 + (small ? 0.75 : 0)), { knock: true })]),
    };
  },
});
