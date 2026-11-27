import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { TWO, twoWheels, twoY } from './bicycle.ts';
import { strokeK } from './home.ts';

/**
 * The motorcycle (UI units, centrelines), facing right: the seat along `seat` from the tail; the tank and engine as
 * one soft block (tank top `tank` from `tankR` to the head, along the engine floor `engine`) whose lower edge runs
 * on as the swing arm to the rear hub; the raked fork from the front hub to the head `head` and on to the bar.
 */
export const MOTO = { tail: 2.75, seat: 9.5, tankR: 10.75, tank: 7.75, head: [15.75, 7.75], engine: [10.5, 13.75, 12], bar: [13.75, 5.25] } as const;

/**
 * Motorcycle: side on, facing right: the tank-and-engine block between the wheels, the seat behind it, the block's
 * underside running back to the rear hub as the swing arm, a raked fork up to the bar; the two-wheeler family's wheels. The heavy block is what sets it apart
 * from bicycle's open frame and moped's low floor. No solid.
 */
export default defineIcon({
  id: 'motorcycle',
  tier: 'rich',
  tags: ['motorbike', 'bike', 'moto', 'ride', 'biker', 'vehicle'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const y = twoY(ctx);
    const { tail, tankR, tank, head, engine, bar } = MOTO;
    const [e0, e1, ey] = engine;
    // At 16 the seat rises so a clear pixel stays between it and the rear wheel.
    const seat = strokeK(ctx) > 2 ? MOTO.seat - 1.75 : MOTO.seat;
    return {
      body: part([
        polygon([
          [...p(tankR - 1.5, seat), s(1.5)],
          [...p(tankR, tank), s(1.5)],
          [...p(head[0], head[1]), s(1.5)],
          [...p(e1, ey), s(1.5)],
          [...p(e0, ey), s(1.2)],
          [...p(TWO.rear, y), s(1.2)],
        ]),
        line(p(tail, seat), p(tankR - 1.5, seat)),
        polyline([p(TWO.front, y), p(head[0], head[1]), p(bar[0], bar[1])]),
      ]),
      wheels: part(twoWheels(ctx)),
    };
  },
});
