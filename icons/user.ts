import { circle, defineIcon, part, path, transformPath } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Shoulder curve. 16 (stroke 2.25): same ends and crown, but the shoulders turn squarer (handles
 * pulled out), so the sides run vertical longer and more of the arc sits on whole pixels.
 */
const shoulders = (stroke: number) =>
  stroke > 2 ? 'M5 20.75C5 16.85 7.8 14.75 12 14.75S19 16.85 19 20.75' : 'M5 20.75C5 17.3 8.1 14.75 12 14.75S19 17.3 19 20.75';

/**
 * Person: head r 4.25 and open, rounded shoulders. No collar. Solid: both filled, the shoulders closed.
 */
export default defineIcon({
  id: 'user',
  tier: 'lean',
  tags: ['person', 'account', 'profile', 'avatar', 'member'],
  category: 'people',
  solid: true,
  parts: ({ p, s, solid, stroke }) => ({
    head: circle(p(12, 7.5), s(4.25), { fill: true }),
    body: path(transformPath(`${shoulders(stroke / s(1))}${solid ? 'Z' : ''}`, { scale: s(1) }), { fill: true }),
  }),
  motion: { recipes: [pop(['head', 'body'], 'state', 'select', 40)] },
});
