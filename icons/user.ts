import { circle, defineIcon, part, path, transformPath } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Person: head r 4.25 and open, rounded shoulders. No collar. Solid: both filled, the shoulders closed.
 */
export default defineIcon({
  id: 'user',
  tier: 'lean',
  tags: ['person', 'account', 'profile', 'avatar', 'member'],
  category: 'people',
  solid: true,
  parts: ({ p, s, solid }) => ({
    head: circle(p(12, 7.5), s(4.25), { fill: true }),
    body: path(transformPath(`M5 20.75C5 17.3 8.1 14.75 12 14.75S19 17.3 19 20.75${solid ? 'Z' : ''}`, { scale: s(1) }), { fill: true }),
  }),
  motion: { recipes: [pop(['head', 'body'], 'state', 'select', 40)] },
});
