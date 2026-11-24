import { container, defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Copy: two equal sheets (10.5 square) offset by 6, back top-left and front bottom-right, so the
 * front sheet's sharp top-right is the one signature corner. The back sheet keeps its three
 * visible corners: its edges turn in at both ends and stop 2 clear of the front sheet (a full blank
 * pixel at 16px, so the round ends never touch the front edge), so it reads as a sheet tucked
 * behind, not a bracket or crop marks. Hover: the back sheet slides out.
 */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clipboard', 'clone', 'paste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => ({
    back: part(
      polyline([p(6, 14.25), [...p(3.75, 14.25), r.inner], [...p(3.75, 3.75), r.outer], [...p(14.25, 3.75), r.inner], p(14.25, 6)]),
    ),
    front: container(roundedRect(s(9.75), s(9.75), s(10.5), s(10.5), r.inner, { fill: true })),
  }),
  motion: { recipes: [nudge('back', [-0.7, -0.7])] },
});
