import { defineIcon, geometry as G, parsePath, path, type Ctx, type Element } from '@castalia/dsl';
import { calMarkC, fitOnCalendar, markedCalendar } from './calendar-check.ts';
import { HEART } from './heart-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35), as file-heart. */
const HEART_C = [12, 12.3] as const;

/** heart-plus's heart on the date area's centre, at scale `f` of its 18 width. */
function calHeartAt(ctx: Ctx, f: number): Element[] {
  const { p } = ctx;
  const c = calMarkC(ctx, false);
  const sps = parsePath(HEART).map((sp) => G.mapSubpath(sp, ([x, y]) => p(c[0] + (x - HEART_C[0]) * f, c[1] + (y - HEART_C[1]) * f)));
  return [path(G.subpathsToD(sps))];
}

/**
 * Calendar-heart: calendar-check's page with heart-plus's heart in the date area, up to 10 wide (file-heart's
 * allowance), fitted to the room. No header at any size: under
 * it the heart had under 7 units of room. A loved date. No solid.
 */
export default defineIcon({
  id: 'calendar-heart',
  tier: 'standard',
  tags: ['date', 'event', 'favourite', 'love', 'anniversary', 'valentine'],
  category: 'time',
  parts: (ctx) =>
    markedCalendar(ctx, calHeartAt(ctx, fitOnCalendar(ctx, (g) => calHeartAt(ctx, g), 10 / 18, 0.2, false)), calMarkC(ctx, false), false),
});
