import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { is16 } from './server.ts';

/**
 * The fork (UI units, centrelines): outer tines at 3.95 and 10.05 joined in a U at y 11 over the handle at x 7,
 * the tines two strokes apart at 24px with the middle tine (3.05 each side), and the U alone below 24px.
 */
const FORK = 'M3.95 2.75V7.5C3.95 9.5 5.25 11 7 11C8.75 11 10.05 9.5 10.05 7.5V2.75';
/**
 * The knife: a blade with a straight spine at x 20.25 and a curved edge on the left, 4.75 wide, down to the
 * bolster at y 13.5, the handle running on down the spine's line. Drawn upright here; knife.ts's own blade is
 * laid diagonally and is not shared.
 */
const BLADE = 'M20.25 13.5H15.5V9.5C15.5 6 17.25 3.25 20.25 2.75Z';

/** Utensils: a fork and a table knife standing side by side, tines and blade up. No solid. */
export default defineIcon({
  id: 'utensils',
  tier: 'standard',
  tags: ['cutlery', 'restaurant', 'dining', 'fork and knife', 'meal', 'eat'],
  category: 'food',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const middle = !is16(ctx) && stroke / s(1) < 1.6;
    return {
      fork: part([path(T(FORK)), line(p(7, middle ? 2.75 : 11), p(7, 21.25))], { origin: p(7, 21.25) }),
      knife: part([path(T(BLADE)), line(p(20.25, 13.5), p(20.25, 21.25))], { origin: p(20.25, 21.25) }),
    };
  },
});
