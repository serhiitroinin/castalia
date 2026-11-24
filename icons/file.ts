import { container, defineIcon, line, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Page with a large folded corner and one text line. The dog-ear is 6 units, a third of the page
 * width, with a crisp inner corner, so the top-right reads as a deliberate fold at 16px rather than
 * a nick. A single text line sits centred in the open area under the fold, clear of the bottom edge;
 * Display adds a short second line.
 */
export default defineIcon({
  id: 'file',
  tier: 'rich',
  tags: ['document', 'page', 'paper'],
  category: 'files',
  solid: true,
  parts: ({ p, s, r, display, solid }) => ({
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
          // Solid: the text lines are cut out as pills (holes are the visible counter).
          text: [
            roundedRect(s(8.25), s(12.625), s(7.5), s(1.75), r.detail, { hole: true }),
            roundedRect(s(8.25), s(16.375), s(4.5), s(1.75), r.detail, { hole: true }),
          ],
        }
      : {
          fold: polyline([p(12.75, 3.75), p(12.75, 9.75), p(18.75, 9.75)], {
            gap: { at: p(18.75, 9.75), mode: 'meet', priority: 1 },
          }),
          text: display
            ? [line(p(8.25, 13.5), p(15.75, 13.5)), line(p(8.25, 16.5), p(12.75, 16.5))]
            : [line(p(8.25, 14.25), p(15.75, 14.25))],
        }),
  }),
});
