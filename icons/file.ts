import { container, defineIcon, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Blank page with a folded corner. The page is 13.5 × 16.5 (a sheet of paper, as wide as its
 * neighbours) and centred. The fold is 6 units, four pixels at 16px, with a crisp inner corner, so
 * the dog-ear reads as a deliberate fold at 16px on light and dark. No text lines: a single line read
 * as file-minus and two merged into a grey bar at 16px, so the generic outline file stays blank and
 * the fold carries the icon.
 */
export default defineIcon({
  id: 'file',
  tier: 'rich',
  tags: ['document', 'page', 'paper'],
  category: 'files',
  solid: true,
  parts: ({ p, s, r, solid }) => ({
    page: container(
      polygon(
        [
          [...p(5.25, 3.75), r.inner],
          p(12.75, 3.75),
          p(18.75, 9.75),
          [...p(18.75, 20.25), r.inner],
          [...p(5.25, 20.25), r.inner],
        ],
        { fill: true },
      ),
      { keep: [1, 2] },
    ),
    ...(solid
      ? {
          // Solid has no fold crease, so a blank slab would lose the paper reading: two text pills are cut
          // out instead (holes are the visible counter), long over short.
          text: [
            roundedRect(s(8.25), s(10.375), s(6), s(1.75), r.detail, { hole: true }),
            roundedRect(s(8.25), s(14.875), s(3), s(1.75), r.detail, { hole: true }),
          ],
        }
      : {
          fold: polyline([p(12.75, 3.75), p(12.75, 9.75), p(18.75, 9.75)], {
            gap: { at: p(18.75, 9.75), mode: 'meet', priority: 1 },
          }),
        }),
  }),
});
