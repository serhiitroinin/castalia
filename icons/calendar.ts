import { container, defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Calendar: square page, header rule, two binder rings. Solid: filled page with "today" cut out. */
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
    rings: [line(p(8.25, 3), p(8.25, 6.75)), line(p(15.75, 3), p(15.75, 6.75))],
  }),
  motion: { recipes: [nudge('rings', [0, -1], 'hover', 'flip')] },
});
