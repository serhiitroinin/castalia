import { container, defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Copy: the conventional stack, back sheet top-left and the front sheet bottom-right, so the front
 * sheet's sharp top-right is the one signature corner. The back sheet shows only its left and top
 * edges, an open bracket whose arms reach past the front sheet's near edges but stay 2 pixels clear of it, so the pair never merges at 16px.
 * Hover: the back sheet slides out.
 */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clipboard', 'clone', 'paste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => ({
    back: part(polyline([p(3.75, 17.25), [...p(3.75, 3.75), r.outer], p(17.25, 3.75)])),
    front: container(roundedRect(s(8.25), s(8.25), s(12), s(12), r.inner, { fill: true })),
  }),
  motion: { recipes: [nudge('back', [-0.7, -0.7])] },
});
