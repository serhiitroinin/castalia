import { container, defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Folder: a landscape body 16.5 × 15 that fills the live area (a folder, not a pocket or a page), with
 * a short tab at the top-left (4.5 wide) that drops 3 units on a steep shoulder (1.5 across) into a long
 * straight top edge. The steep shoulder cannot be mistaken for a second 45° cut beside the signature
 * chamfer, and the top run (10.5) leaves a 7.5 straight span between the tab and the cut, so at 16px
 * the cut reads as one corner treatment, not a leaning roof line. It sits 0.75 above centre because the tab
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
          [...p(8.25, 3.75), r.detail],
          [...p(9.75, 6.75), r.detail],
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
