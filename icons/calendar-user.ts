import { circle, defineIcon, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgedCalendar, strokeK } from './calendar-check.ts';

/** Bust centre (UI units): bottom right, feet on y 21.5. */
const USER_X = 18;
const FEET = 21.5;

/**
 * A corner bust: folder-user's owner (user.ts's open rounded shoulders, squarer at 16, then a stroke of ink
 * gap, then the head) at badge size. Per size: head radius, shoulder half-width and height.
 */
export function badgeUser(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const sixteen = k > 2;
  const [hr, w, h] = sixteen ? [1.5, 3.75, 3] : [1.75, 3.75, 3.25];
  const cx = USER_X;
  const crown = FEET - h;
  const hc = crown - 2 * k - hr;
  const [lift, pull] = sixteen ? [0.65, 0.6] : [0.575, 0.557];
  const d =
    `M${cx - w} ${FEET}C${cx - w} ${FEET - lift * h} ${cx - pull * w} ${crown} ${cx} ${crown}` +
    `S${cx + w} ${FEET - lift * h} ${cx + w} ${FEET}`;
  return [circle(p(cx, hc), s(hr)), path(transformPath(d, { scale: s(1) }))];
}

const ORIGIN: Vec = [USER_X, 17];

/** Calendar-user: the calendar with a small person at its lower-right corner, the page cut back around it. A meeting or attendee. No solid. */
export default defineIcon({
  id: 'calendar-user',
  tier: 'standard',
  tags: ['date', 'event', 'meeting', 'attendee', 'person', 'appointment'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, badgeUser(ctx), ORIGIN),
});
