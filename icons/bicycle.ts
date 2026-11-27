import { circle, defineIcon, line, part, polygon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { SIDE, wheelR } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The two-wheeler family (UI units, centrelines), facing right: both wheels radius `R` with hubs on `y`, their feet
 * on the side-view vehicles' wheel line (car's floor plus its wheel radius), the rear at `rear`, the front at
 * `front`, each touching the live area's edge. Bicycle, motorcycle, moped, scooter and scooter-electric share them.
 */
export const TWO = { R: 3.5, rear: 6.25, front: 17.75 } as const;

/** The hub line at this size: the wheels' feet on car's wheel foot line. */
export const twoY = (ctx: Ctx): number => SIDE.b + wheelR(ctx) - TWO.R;

/** The two wheels, rear then front. */
export function twoWheels(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const y = twoY(ctx);
  return [circle(p(TWO.rear, y), s(TWO.R)), circle(p(TWO.front, y), s(TWO.R))];
}

/**
 * The bicycle's frame points (UI units): bottom bracket `bb` on the hub line, seat cluster `seat` and head `head`
 * (the top tube sloping up to the head so it never runs parallel to the saddle or bar), saddle and bar tops.
 */
export const BIKE = { bb: 11.75, seat: [9.75, 9], head: [15.75, 7.75], saddle: [7.75, 10.75, 6.25], bar: [15.25, 5.25, 17.5] } as const;

/**
 * Bicycle: side on, facing right: the diamond frame (chain stay, seat stay, top and down tubes in one closed
 * outline, plus the seat tube rising to the saddle), the fork to the front hub rising to the bar, two of the
 * two-wheeler family's wheels. No solid: a frame has nothing to fill.
 */
export default defineIcon({
  id: 'bicycle',
  tier: 'rich',
  tags: ['bike', 'cycling', 'cycle', 'ride', 'pedal', 'transport'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const y = twoY(ctx);
    const { rear, front } = TWO;
    const { bb, seat, head, bar } = BIKE;
    // At 16 the saddle rises so it stays a clear pixel above the top tube.
    const saddle = strokeK(ctx) > 2 ? ([7, 10, 5.25] as const) : BIKE.saddle;
    // The seat tube continues past the seat cluster, along its own line, to the saddle.
    const t = (saddle[2] - y) / (seat[1] - y);
    const post = [bb + (seat[0] - bb) * t, saddle[2]] as const;
    return {
      frame: part([
        polygon([
          [...p(rear, y), s(1.2)],
          [...p(bb, y), s(1.2)],
          [...p(head[0], head[1]), s(1.2)],
          [...p(seat[0], seat[1]), s(1.2)],
        ]),
        line(p(bb, y), p(...post)),
        line(p(saddle[0], saddle[2]), p(saddle[1], saddle[2])),
        polyline([p(front, y), [...p(head[0], head[1]), s(1.2)], [...p(bar[0], bar[1]), s(1.2)], p(bar[2], bar[1])]),
      ]),
      wheels: part(twoWheels(ctx)),
    };
  },
});
