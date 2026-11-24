import { container, defineIcon, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Blank page with a folded corner. The page is 12 × 16.5 (3:4, a sheet of paper, not a tile) and
 * sits 0.75 right of centre, which balances the mass the dog-ear takes out of the top-right. The fold
 * is 4.5 units, well over a third of the width, with a crisp inner corner, so the top-right reads as
 * a deliberate fold at 16px. No text lines: a single line read as file-minus and two merged into a
 * grey bar at 16px, so the generic outline file stays blank and the fold carries the icon.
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
          [...p(6.75, 3.75), r.inner],
          p(14.25, 3.75),
          p(18.75, 8.25),
          [...p(18.75, 20.25), r.inner],
          [...p(6.75, 20.25), r.inner],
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
            roundedRect(s(9.75), s(10.375), s(6), s(1.75), r.detail, { hole: true }),
            roundedRect(s(9.75), s(14.875), s(3), s(1.75), r.detail, { hole: true }),
          ],
        }
      : {
          fold: polyline([p(14.25, 3.75), p(14.25, 8.25), p(18.75, 8.25)], {
            gap: { at: p(18.75, 8.25), mode: 'meet', priority: 1 },
          }),
        }),
  }),
});
