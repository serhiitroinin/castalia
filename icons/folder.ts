import { container, defineIcon, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Folder: landscape body with a tab at the top-left. The tab vertices are a feature (kept). */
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
          [...p(12, 6.75), r.detail],
          [...p(20.25, 6.75), r.outer],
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
