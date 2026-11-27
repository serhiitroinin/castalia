import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { markArm } from './circle-plus.ts';
import { calMarkC, fitOnCalendar, markedCalendar } from './calendar-check.ts';

/** circle-x's half diagonal run: 0.75 of circle-plus's arm (3), as file-x. */
const D = markArm * 0.75;

/** The x at `f` of circle-x's size, on the date area's centre. */
function calXAt(ctx: Ctx, f: number): Element[] {
  const { p } = ctx;
  const [cx, cy] = calMarkC(ctx);
  const d = D * f;
  return [line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))];
}

/**
 * Calendar-x: calendar-check's page with file-x's x (circle-x's size, fitted to the room) in the date area.
 * Cancelled or busy. Solid: the filled page with the x cut out. Motion: the x draws on.
 */
export default defineIcon({
  id: 'calendar-x',
  tier: 'standard',
  tags: ['date', 'event', 'cancel', 'cancelled', 'busy', 'remove'],
  category: 'time',
  solid: true,
  parts: (ctx) => markedCalendar(ctx, calXAt(ctx, fitOnCalendar(ctx, (g) => calXAt(ctx, g)))),
  motion: { recipes: [drawOn(['mark'])] },
});
