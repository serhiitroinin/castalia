import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** External link: a box open at the top-right, an arrow leaving through the opening. Hover pushes the arrow out. */
export default defineIcon({
  id: 'external-link',
  tier: 'lean',
  tags: ['open', 'new window', 'launch', 'outside', 'redirect'],
  category: 'navigation',
  parts: ({ p, r }) => ({
    box: polyline([
      p(10.5, 6.75),
      [...p(3.75, 6.75), r.inner],
      [...p(3.75, 20.25), r.inner],
      [...p(17.25, 20.25), r.inner],
      p(17.25, 13.5),
    ]),
    arrow: part([polyline([p(14.25, 3.75), p(20.25, 3.75), p(20.25, 9.75)]), line(p(20.25, 3.75), p(11.25, 12.75))]),
  }),
  motion: { recipes: [nudge('arrow', [0.7, -0.7])] },
});
