import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * External link: a small window low on the left, opened at its top-right, and a long arrow that
 * starts inside it and leaves through the opening; the arrowhead is the icon's sharp top-right.
 * Hover pushes the arrow out.
 */
export default defineIcon({
  id: 'external-link',
  tier: 'lean',
  tags: ['open', 'new window', 'launch', 'outside', 'redirect'],
  category: 'navigation',
  parts: ({ p, r }) => ({
    box: polyline([
      p(9.75, 9.75),
      [...p(3.75, 9.75), r.inner],
      [...p(3.75, 20.25), r.inner],
      [...p(14.25, 20.25), r.inner],
      p(14.25, 14.25),
    ]),
    arrow: part([polyline([p(12.75, 3.75), p(20.25, 3.75), p(20.25, 11.25)], { signature: p(20.25, 3.75) }), line(p(20.25, 3.75), p(10.5, 13.5))]),
  }),
  motion: { recipes: [nudge('arrow', [0.7, -0.7])] },
});
