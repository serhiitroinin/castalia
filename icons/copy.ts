import { container, defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Copy: two portrait sheets. The one behind steps up and to the right, so the visible corner of
 * each sheet is its sharp top-right (the signature reads twice, on the copy and the original).
 * Hover: the back sheet slides out.
 */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clipboard', 'clone', 'paste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => ({
    back: part(
      polyline([
        p(9.75, 5.25),
        [...p(9.75, 3.75), r.inner],
        p(20.25, 3.75),
        [...p(20.25, 15.75), r.inner],
        p(17.25, 15.75),
      ]),
    ),
    front: container(roundedRect(s(3.75), s(8.25), s(10.5), s(12), r.inner, { fill: true })),
  }),
  motion: { recipes: [nudge('back', [0.7, -0.7])] },
});
