import { container, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Calendar: square page, header rule, two binder rings and a "today" cell. Solid: filled page with "today" cut out. */
export default defineIcon({
  id: 'calendar',
  tier: 'standard',
  tags: ['date', 'schedule', 'event', 'day'],
  category: 'time',
  solid: true,
  parts: ({ p, s, r, solid }) => ({
    page: part([
      container(roundedRect(s(3.75), s(5.25), s(16.5), s(15), r.outer, { fill: true })),
      solid
        ? roundedRect(s(12.75), s(12.75), s(4.5), s(4.5), r.detail, {
            hole: true,
          })
        : line(p(3.75, 9.75), p(20.25, 9.75), {
            gap: { at: p(20.25, 9.75), mode: 'meet', priority: 1 },
          }),
    ]),
    // Outline: one "today" dot, 3 units across on whole pixels (a crisp 2x2 block at 16px), on the
    // same spot as the solid's cut-out.
    ...(solid ? {} : { today: dot(p(15, 15), s(1.5)) }),
    // The rings stand as high as the live area allows, so they clear the header band. The right ring
    // sits 1.5 in from the chamfer's start, so the cut has its own run of top edge at 16px.
    rings: [line(p(8.25, 2.875), p(8.25, 6.75)), line(p(14.25, 2.875), p(14.25, 6.75))],
  }),
  motion: { recipes: [nudge('rings', [0, -1], 'hover', 'flip')] },
});
