import { container, defineIcon, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Blank page with a folded corner. The page is 13.5 × 16.5 (the portrait keyline) and centred. The fold
 * is 4.5 units, the same 3-pixel leg as the house chamfer at 16px, so it reads as a crisp solid dog-ear
 * with no grey knot at its inner corner and a long clear top run (9) instead of a clipped page; the
 * return lands square on the right wall at 8.25, a pixel row. No text lines: a single line read as
 * file-minus and two merged into a grey bar at 16px, so the generic outline file stays blank and the
 * fold carries the icon.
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
          p(14.25, 3.75),
          p(18.75, 8.25),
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
          fold: polyline([p(14.25, 3.75), p(14.25, 8.25), p(18.75, 8.25)], {
            gap: { at: p(18.75, 8.25), mode: 'meet', priority: 1 },
          }),
        }),
  }),
});
