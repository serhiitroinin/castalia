import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { TWO, twoWheels, twoY } from './bicycle.ts';

/**
 * The moped (UI units, centrelines), facing right: a step-through body in one stroke: the tail at `tail`, the seat
 * along `seat` to `seatF`, the body dropping to the low floor `floor` (from `floorR` to `floorF`), and the leg shield
 * rising to the steering head `head`; the fork runs from the head to the front hub, the bar crosses above it.
 */
export const MOPED = { tail: [2.75, 12], seat: 9.75, seatF: 9.75, floorR: 10.75, floorF: 13.5, floor: 13.25, head: [15.5, 5.75], bar: [13.75, 17.25, 5.25] } as const;

/**
 * Moped: a step-through moped side on, facing right: seat over the rear wheel, a low floor, a leg shield up to the
 * bar, the fork to the front wheel; the two-wheeler family's wheels. The seat and floor set it apart from scooter's
 * deck and bar; the low floor apart from motorcycle's tank. No solid.
 */
export default defineIcon({
  id: 'moped',
  tier: 'standard',
  tags: ['vespa', 'step-through', 'motor scooter', 'delivery', 'two-wheeler', 'commute'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const y = twoY(ctx);
    const { tail, seat, seatF, floorR, floorF, floor, head, bar } = MOPED;
    return {
      body: part([
        polyline([
          p(tail[0], tail[1]),
          [...p(tail[0], seat), s(2)],
          [...p(seatF, seat), s(1.5)],
          [...p(floorR, floor), s(1.5)],
          [...p(floorF, floor), s(1.5)],
          p(head[0], head[1]),
        ]),
        polyline([p(TWO.front, y), p(head[0], head[1]), p(head[0] - 0.25, bar[2])]),
        line(p(bar[0], bar[2]), p(bar[1], bar[2])),
      ]),
      wheels: part(twoWheels(ctx)),
    };
  },
});
