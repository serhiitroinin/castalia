import { container, defineIcon, hairline, line, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Page with a folded corner and two text lines. Every edge and line sits on the 16px pixel grid;
 * the fold is a third of the page width so the sheet, not the fold, carries the shape.
 * Display (rich) adds a hairline third line.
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
          // Solid: the two text lines are cut out as pills (holes are the visible counter).
          text: [
            roundedRect(s(8.25), s(10.5), s(7.5), s(1.75), r.detail, { hole: true }),
            roundedRect(s(8.25), s(15), s(4.5), s(1.75), r.detail, { hole: true }),
          ],
        }
      : {
          fold: polyline([p(14.25, 3.75), [...p(14.25, 8.25), r.detail], p(18.75, 8.25)], {
            gap: { at: p(18.75, 8.25), mode: 'meet', priority: 1 },
          }),
          text: display
            ? [
                line(p(8.25, 11.25), p(15.75, 11.25)),
                line(p(8.25, 14.25), p(15.75, 14.25)),
                hairline(line(p(8.25, 17.25), p(12.75, 17.25))),
              ]
            : [line(p(8.25, 11.25), p(15.75, 11.25)), line(p(8.25, 15.75), p(12.75, 15.75))],
        }),
  }),
});
