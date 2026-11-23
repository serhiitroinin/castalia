import { container, defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Folder: a large body filling the live area with a deep tab at the top-left. The tab drops 4.5 units
 * on a slant so the notch stays open at 16px; every edge sits on the pixel grid. The tab vertices are a
 * feature (kept).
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
          [...p(12.75, 8.25), r.detail],
          [...p(20.25, 8.25), r.outer],
          [...p(20.25, 20.25), r.outer],
          [...p(3.75, 20.25), r.outer],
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
