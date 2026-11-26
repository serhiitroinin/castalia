import { arc, defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { OVERRUN, WING } from './arrow-up.ts';

/** Where the first arrow's tip sits on the ring (degrees, 0 = east, clockwise): 20° left of north. */
const TIP = 250;
/** The head turns this far out from the ring's tangent, so its outer wing fits the corner. */
const LEAN = 15;
/** Air (degrees of ring) between one arrow's tip and the other arrow's tail. */
const GAP = 32;

/**
 * One of the two arrows: an arc of circle-plus's ring (9.25 at 24, 8.875 at 16) running clockwise to a
 * tip at `tip` degrees, with arrow-right's open head (4.5 wings at 45°). The arc stops the 0.5 overrun
 * short of the tip, as arrow-right's shaft does.
 */
function ringArrow({ p, s, hw }: Ctx, tip: number) {
  const R = 10 - hw / s(1);
  const rad = (d: number) => (d * Math.PI) / 180;
  const a = rad(tip);
  const T: [number, number] = [12 + R * Math.cos(a), 12 + R * Math.sin(a)];
  // Clockwise tangent, turned LEAN degrees outward.
  const h = a + Math.PI / 2 - rad(LEAN);
  const [ux, uy] = [Math.cos(h), Math.sin(h)];
  const [nx, ny] = [-uy, ux];
  const at = (back: number, out: number) => p(T[0] - back * ux + out * nx, T[1] - back * uy + out * ny);
  const end = tip - (OVERRUN / R) * (180 / Math.PI);
  return [
    arc(p(12, 12), s(R), tip - 180 + GAP, end),
    polyline([at(WING, WING), p(...T), at(WING, -WING)]),
  ];
}

/**
 * Two arrows chasing each other round circle-plus's ring, heads at the top left (pointing up and right)
 * and the bottom right (pointing down and left), so its outer wings fill the corners. A direction glyph: no solid. Motion: a half turn on loop, which lands on itself.
 */
export default defineIcon({
  id: 'refresh',
  tier: 'lean',
  glyph: true,
  tags: ['reload', 'sync', 'update', 'cycle', 'repeat', 'restart'],
  category: 'arrows',
  parts: (ctx) => ({
    arrows: part([...ringArrow(ctx, TIP), ...ringArrow(ctx, TIP - 180)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [turn('arrows', 180, 'loop', 'spin')] },
});
