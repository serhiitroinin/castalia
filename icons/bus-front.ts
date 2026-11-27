import { defineIcon, dot, line, part, polygon } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The bus from the front (UI units, centrelines), built like police-car's `carFront`: one outline (roof `t`, sides
 * `l`/`r` down to the floor, the lower edge stepped up to `bottom` between the tyres, `tyre` wide), the big
 * windscreen's lower edge along `screen`, from 20 the destination sign's edge along `sign`, and two headlights.
 */
export const BUS_FRONT = { l: 4.25, r: 19.75, t: 2.75, sign: 6.75, screen: 12, bottom: 18.75, floor: 21.25, tyre: 3.5, lights: 4 } as const;

/**
 * Bus-front: a bus head on: tall and narrower than car-front, a big windscreen over two headlights, the tyres
 * standing out of the outline as on car-front; the destination sign from 20. No solid.
 */
export default defineIcon({
  id: 'bus-front',
  tier: 'rich',
  tags: ['bus', 'coach', 'public transport', 'transit', 'commute', 'city bus'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, r, t, sign, screen, bottom, floor, tyre, lights } = BUS_FRONT;
    const ly = k > 2 ? 15.25 : (screen + bottom) / 2;
    return {
      bus: part([
        polygon([
          [...p(l, t), s(3.5)],
          [...p(r, t), s(3.5)],
          [...p(r, floor), s(1.2)],
          [...p(r - tyre, floor), s(1.2)],
          [...p(r - tyre, bottom), s(1.2)],
          [...p(l + tyre, bottom), s(1.2)],
          [...p(l + tyre, floor), s(1.2)],
          [...p(l, floor), s(1.2)],
        ]),
        line(p(l, screen), p(r, screen)),
        line(p(l, sign), p(r, sign), { min: 20 }),
        dot(p(l + lights, ly)),
        dot(p(r - lights, ly)),
      ]),
    };
  },
});
