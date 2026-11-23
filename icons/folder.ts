import { container, defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Folder: landscape body (5:4) with a tab at the top-left. The tab steps down a full 3 units on a
 * slant so it survives 16px; every edge sits on the pixel grid. The tab vertices are a feature (kept).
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
          [...p(3.75, 5.25), r.inner],
          [...p(9.75, 5.25), r.detail],
          [...p(12, 8.25), r.detail],
          [...p(20.25, 8.25), r.outer],
          [...p(20.25, 18.75), r.outer],
          [...p(3.75, 18.75), r.outer],
        ],
        {
          fill: true,
          gap: { at: p(20.25, 13.5), mode: 'break', priority: 1 },
        },
      ),
      { keep: [0, 1, 2] },
    ),
  }),
  motion: { recipes: [pop(['folder'], 'state', 'open')] },
});
