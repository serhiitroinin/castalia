import { container, defineIcon, polygon } from '@castalia/dsl';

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
          [...p(3.75, 5.25), r.inner],
          [...p(9.75, 5.25), r.detail],
          [...p(12, 8.25), r.detail],
          [...p(20.25, 8.25), r.outer],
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
});
