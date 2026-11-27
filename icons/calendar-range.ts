import { defineIcon, dot, line, type Ctx, type Element } from '@castalia/dsl';
import { calMarkC, markedCalendar, strokeK } from './calendar-check.ts';

/**
 * A date range on one row of calendar.ts's grid: a start day and an end day as large dots (twice the stroke
 * across and more), joined by one bar, so it reads as a span with two endpoints, not as a list of entries.
 * The row sits on the mark centre (date area under the header at 24, the page below). Endpoints at x 7 / 17,
 * radius 1.15 strokes, at 24 and 20; at 16 they pull in to calendar's 8 / 16 with radius one stroke, to keep
 * a pixel clear of the page sides.
 */
function range(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const [, y] = calMarkC(ctx);
  const [a, b] = k > 2 ? [8, 16] : [7, 17];
  const r = s(k > 2 ? k : k * 1.15);
  return [line(p(a, y), p(b, y)), dot(p(a, y), r), dot(p(b, y), r)];
}

/** Calendar-range: calendar-check's page with a start-to-end span across one row. No solid. */
export default defineIcon({
  id: 'calendar-range',
  tier: 'standard',
  tags: ['date range', 'period', 'duration', 'dates', 'span', 'from to'],
  category: 'time',
  parts: (ctx) => markedCalendar(ctx, range(ctx)),
});
