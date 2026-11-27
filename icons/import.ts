import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Import: an arrow coming down through an opening in the top of a box. Unlike download (an open tray under the
 * arrow), the box is closed but for a gap in its lid, 9 wide, and the arrow's head lands inside it. The box is
 * square-check's box cut to a landscape 3–21 × 8–20.75 (reach 4.5); the arrow is arrow-up's turned down, wing 4
 * (3.5 at 16). No solid.
 */
export default defineIcon({
  id: 'import',
  tier: 'standard',
  tags: ['import', 'bring in', 'load', 'arrow', 'box', 'inbox'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const [top, floor] = [8, 20.75];
    const gap = 4.5;
    return {
      box: part([
        polyline([
          p(12 - gap, top),
          [...p(3, top), s(4.5)],
          [...p(3, floor), s(4.5)],
          [...p(21, floor), s(4.5)],
          [...p(21, top), s(4.5)],
          p(12 + gap, top),
        ]),
      ]),
      arrow: part(arrowBetween(ctx, [12, 2.75], [12, small ? 14.5 : 15.25], small ? 3.5 : 4)),
    };
  },
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
