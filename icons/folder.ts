import { container, defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Folder: a landscape body 16.5 × 15 that fills the live area (a folder, not a pocket or a page), with
 * a short tab at the top-left that drops 3 units on a 45° shoulder into a long straight top edge, so
 * the sharp top-right corner has a full run on both sides. It sits 0.75 above centre because the tab
 * row is mostly air. Every straight edge sits on the 16px pixel grid. The tab vertices are a feature
 * (kept).
 */
export default defineIcon({
  id: 'folder',
  tier: 'lean',
  tags: ['directory', 'files', 'collection'],
  category: 'files',
  solid: true,
  parts: ({ p, r }) => ({
    folder: container(
      polygon(
        [
          [...p(3.75, 3.75), r.inner],
          [...p(9.75, 3.75), r.detail],
          [...p(12.75, 6.75), r.detail],
          [...p(20.25, 6.75), r.outer],
          [...p(20.25, 18.75), r.outer],
          [...p(3.75, 18.75), r.outer],
        ],
        {
          fill: true,
          gap: { at: p(20.25, 12.75), mode: 'break', priority: 1 },
        },
      ),
      { keep: [0, 1, 2] },
    ),
  }),
  motion: { recipes: [pop(['folder'], 'state', 'open')] },
});
