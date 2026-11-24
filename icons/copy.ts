import { container, defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Copy: two equal sheets (10.5 square) offset by 6, back top-left and front bottom-right, so the
 * front sheet's sharp top-right is the one signature corner. The back sheet keeps its three
 * visible corners: its edges turn in at both ends and run as far toward the front sheet as the 1.5
 * ink gap allows (a full blank pixel at 16px, so the round ends never touch the front edge), so the
 * turn-ins read as the back sheet's own corners, a sheet tucked behind, not a bracket or crop marks.
 * Equal 10.5 sheets keep the front's chamfer on the 3 leg; 12 sheets would take the 4.5 leg and the
 * front would read as a file. Hover: the back sheet slides out.
 */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clipboard', 'clone', 'paste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => ({
    back: part(
      polyline([p(6.5, 14.25), [...p(3.75, 14.25), r.inner], [...p(3.75, 3.75), r.outer], [...p(14.25, 3.75), r.inner], p(14.25, 6.5)]),
    ),
    front: container(roundedRect(s(9.75), s(9.75), s(10.5), s(10.5), r.inner, { fill: true })),
  }),
  motion: { recipes: [nudge('back', [-0.7, -0.7])] },
});
