import { container, defineIcon, hairline, line, polygon, polyline, roundedRect } from '@castalia/dsl';

/** Page with a folded corner and text lines. Display (rich) adds a hairline signature line. */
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
          [...p(4.875, 2.875), r.inner],
          p(14, 2.875),
          p(19.125, 8),
          [...p(19.125, 21.125), r.inner],
          [...p(4.875, 21.125), r.inner],
        ],
        { fill: true },
      ),
      { keep: [1, 2] },
    ),
    ...(solid
      ? {
          // Solid: the two text lines are cut out as pills (holes are the visible counter).
          text: [
            roundedRect(s(7.625), s(11.625), s(8.75), s(1.75), r.detail, { hole: true }),
            roundedRect(s(7.625), s(15.625), s(6.25), s(1.75), r.detail, { hole: true }),
          ],
        }
      : {
          fold: polyline([p(14, 2.875), [...p(14, 8), r.detail], p(19.125, 8)], {
            gap: { at: p(19.125, 8), mode: 'meet', priority: 1 },
          }),
          text: [
            line(p(8.5, 12.5), p(15.5, 12.5)),
            line(p(8.5, 16.5), p(13, 16.5)),
            ...(display ? [hairline(line(p(8.5, 18.75), p(15.5, 18.75)))] : []),
          ],
        }),
  }),
});
