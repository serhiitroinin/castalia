import { container, defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Copy: front sheet (container) over the visible edges of the one behind. Hover: the back sheet slides out. */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clipboard', 'clone', 'paste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => ({
    back: part(
      polyline([
        p(5.25, 15.75),
        [...p(3.75, 15.75), r.inner],
        [...p(3.75, 3.75), r.inner],
        [...p(15.75, 3.75), r.inner],
        p(15.75, 5.25),
      ]),
    ),
    front: container(roundedRect(s(8.25), s(8.25), s(12), s(12), r.inner, { fill: true })),
  }),
  motion: { recipes: [nudge('back', [-0.7, -0.7])] },
});
