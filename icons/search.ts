import { circle, defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Magnifier: ring r 7 at (10.5, 10.5), handle at 45° out to 20.5. The lens highlight (upper left)
 * ships from 20px. Solid keeps the lens hollow and doubles the handle: a filled lens reads as a dot.
 */
export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => ({
    lens: part([
      circle(p(10.5, 10.5), s(7)),
      line(p(15.7, 15.7), p(20.5, 20.5), solid ? { weight: 'heavy' } : {}),
      path(transformPath('M7 10.5a3.5 3.5 0 0 1 3.5-3.5', { scale: s(1) }), { min: 20 }),
    ]),
  }),
  motion: { recipes: [nudge('lens', [-0.7, -0.7], 'hover', 'scan')] },
});
