import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * External link: a square window opened at its top-right, and a short arrow that starts just past
 * the window's centre (its tail on a 16px pixel centre, so the end stays crisp and the shaft never
 * slashes across the window) and leaves through the opening; the arrowhead is the icon's sharp top-right. Hover pushes the
 * arrow out.
 */
export default defineIcon({
  id: 'external-link',
  tier: 'lean',
  tags: ['open', 'new window', 'launch', 'outside', 'redirect'],
  category: 'navigation',
  parts: ({ p, r }) => ({
    box: polyline([
      p(8.25, 6.75),
      [...p(3.75, 6.75), r.inner],
      [...p(3.75, 20.25), r.inner],
      [...p(17.25, 20.25), r.inner],
      p(17.25, 15.75),
    ]),
    arrow: part([polyline([p(15, 3.75), p(20.25, 3.75), p(20.25, 9)], { signature: p(20.25, 3.75) }), line(p(20.25, 3.75), p(9.75, 14.25))]),
  }),
  motion: { recipes: [nudge('arrow', [0.7, -0.7])] },
});
