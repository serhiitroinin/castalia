import { circle, defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { clockHands, strokeK } from './clock.ts';
import { globeGrid } from './globe.ts';

/**
 * The pair (UI units, centrelines): globe.ts's globe at `globe` (radius `gR`) up left, and clock.ts's face at `clock`
 * (radius `cR`) overlapping it low right. The globe is cut back the badge gap round the clock.
 */
export const TZ = { globe: [9.75, 9.75] as Vec, gR: 7, clock: [16, 16] as Vec, cR: 5.25 } as const;

/**
 * Time-zone: a globe (ring, meridian, equator, as globe.ts) with a clock (ring and bent hands, as clock.ts) in front
 * of it low right, the globe cut back round the clock. World plus time, apart from plain clock and globe. No solid.
 */
export default defineIcon({
  id: 'time-zone',
  tier: 'standard',
  tags: ['timezone', 'world time', 'global time', 'utc', 'offset', 'clock'],
  category: 'maps',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { globe, gR, clock, cR } = TZ;
    const ring = circle(p(...clock), s(cR));
    // clock.ts sizes the hands from the ring; on this small face that leaves a stub at 16, so they are sized as for a
    // slightly larger ring (a stroke of air to the ring is kept by the lint).
    const hands = clockHands(ctx, clock, cR + (strokeK(ctx) > 2 ? 1.5 : 0.5));
    return {
      globe: part(clearOf(ctx, [circle(p(...globe), s(gR)), ...globeGrid(ctx, globe, gR)], [ring]), { origin: p(...globe) }),
      clock: part([ring, hands], { origin: p(...clock) }),
    };
  },
});
