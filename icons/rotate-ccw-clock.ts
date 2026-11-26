import { defineIcon, part, polyline } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { rotateArc } from './rotate-cw.ts';

/**
 * Hands as one bent stroke from 12 o'clock through the centre to about 4 o'clock (UI units).
 * The long hand is circle-plus's mark arm (4) at 20 and 24; at 16 it shortens to 3 so its tip keeps a
 * full stroke of gap to the head's inner wing.
 */
const hands = (k: number) => {
  const up = k > 2 ? 3 : markArm;
  return { up, out: [3, 1.75] as const };
};

/** rotate-ccw's arc as a clock face with two hands: history, restore an earlier version. No solid. */
export default defineIcon({
  id: 'rotate-ccw-clock',
  tier: 'lean',
  tags: ['history', 'restore', 'recent', 'past', 'time', 'revert'],
  category: 'arrows',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const h = hands(stroke / s(1));
    return {
      arrow: part(rotateArc(ctx, -1), { origin: p(12, 12) }),
      hands: part([polyline([p(12, 12 - h.up), [...p(12, 12), s(1.2)], p(12 + h.out[0], 12 + h.out[1])])], {
        origin: p(12, 12),
      }),
    };
  },
});
