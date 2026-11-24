import { container, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Calendar: square page, header rule, two binder rings and a "today" cell. The header rule sits the
 * minimum 1.5 ink gap under the top edge (8.5), inside the stretch a 4.5 chamfer leg would remove, so
 * the cut takes the 3 leg: it ends above the header instead of landing on it, and leaves the right
 * ring a clear run of top edge. At 16px top edge and rule read as one header band.
 * Solid: filled page with "today" cut out.
 */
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
        : line(p(3.75, 8.5), p(20.25, 8.5), {
            gap: { at: p(20.25, 8.5), mode: 'meet', priority: 1 },
          }),
    ]),
    // Outline: one "today" dot, 3 units across on whole pixels (a crisp 2x2 block at 16px), on the
    // same spot as the solid's cut-out.
    ...(solid ? {} : { today: dot(p(15, 15), s(1.5)) }),
    // The rings stand as high as the live area allows and stop short of the header rule (their caps
    // keep a gap to it), so they read as rings on the page, not posts through the header.
    rings: [line(p(8.25, 2.875), p(8.25, 5.625)), line(p(14.25, 2.875), p(14.25, 5.625))],
  }),
  motion: { recipes: [nudge('rings', [0, -1], 'hover', 'flip')] },
});
