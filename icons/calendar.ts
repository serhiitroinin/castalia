import { defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Page 18×16.5 (reach 5) with a header line (from 20px), two binder rings and five date dots (from 24px).
 * At 16px the page and rings carry it alone: the full-width header put the drawing at ~1.46× the seed ink.
 * Solid: filled page with the header line and dates cut out; the rings stay drawn.
 */
export default defineIcon({
  id: 'calendar',
  tier: 'rich',
  tags: ['date', 'schedule', 'event', 'day'],
  category: 'time',
  solid: true,
  parts: ({ p, s, r }) => ({
    page: part([roundedRect(...p(3, 4.5), s(18), s(16.5), r.outer, { fill: true }), line(p(3, 10), p(21, 10), { knock: true, min: 20 })]),
    rings: part([line(p(8, 2.75), p(8, 6)), line(p(16, 2.75), p(16, 6))]),
    dates: part(
      [
        [8, 14.25],
        [12, 14.25],
        [16, 14.25],
        [8, 17.25],
        [12, 17.25],
      ].map(([x, y]) => dot(p(x!, y!), undefined, { knock: true, min: 24 })),
    ),
  }),
  motion: { recipes: [nudge('rings', [0, -1], 'hover', 'flip')] },
});
