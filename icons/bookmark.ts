import { container, defineIcon, polygon } from '@castalia/dsl';

/** Ribbon bookmark. The notched tail is a feature (kept), so `corner` leaves the bottom alone. */
export default defineIcon({
  id: 'bookmark',
  tier: 'lean',
  tags: ['save', 'saved', 'favourite', 'later', 'read'],
  category: 'actions',
  solid: true,
  parts: ({ p, r }) => ({
    ribbon: container(
      polygon(
        [
          [...p(5.25, 3.75), r.inner],
          [...p(18.75, 3.75), r.inner],
          [...p(18.75, 20.25), r.detail],
          [...p(12, 15.75), r.detail],
          [...p(5.25, 20.25), r.detail],
        ],
        { fill: true, gap: { at: p(18.75, 9), mode: 'break', priority: 1 } },
      ),
      { keep: [2, 3, 4] },
    ),
  }),
});
