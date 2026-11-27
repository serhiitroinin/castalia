import { circle, defineIcon, dot, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Spine x and the three events' rows (UI units). */
const SPINE_X = 6.5;
const ROWS = [4.5, 12, 19.5] as const;
/** Entry lengths: long, short, middling, so the three read as different events. */
const ENTRY_END = [20.5, 16.5, 19] as const;

/**
 * A vertical timeline: three event rings (r 2; solid dots of ink radius 2 below 24, where a ring's counter closes) on a spine at x 6.5 (rows 4.5 / 12 / 19.5, far enough apart
 * that a visible run of spine shows between rings even at 16), the spine joining ring to ring, and a short entry beside each ring, starting a stroke
 * of ink (plus half a unit) past it.
 */
function timeline(ctx: Ctx) {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  // Rings at 24; below, a ring's counter closes, so the events are solid dots (ink radius 2).
  const ringed = k < 1.6;
  const rr = 2;
  const rings: Element[] = ROWS.map((y) => (ringed ? circle(p(SPINE_X, y), s(rr)) : dot(p(SPINE_X, y), s(rr))));
  // Both spine runs as one path (one element, inside the standard detail budget).
  const spine: Element[] = [
    path(transformPath(`M${SPINE_X} ${ROWS[0] + rr}V${ROWS[1] - rr}M${SPINE_X} ${ROWS[1] + rr}V${ROWS[2] - rr}`, { scale: s(1) })),
  ];
  const x0 = SPINE_X + rr + (ringed ? k / 2 : 0) + 1.5 * k + 0.5;
  const entries: Element[] = ROWS.map((y, i) => line(p(x0, y), p(ENTRY_END[i]!, y)));
  return { spine: part(spine), events: part(rings), entries: part(entries) };
}

/** Timeline: a vertical spine with three event rings and an entry beside each. History, milestones. No solid. */
export default defineIcon({
  id: 'timeline',
  tier: 'standard',
  tags: ['history', 'events', 'milestones', 'chronology', 'roadmap', 'activity'],
  category: 'time',
  parts: (ctx) => timeline(ctx),
});
