import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/**
 * The cable car (UI units, centrelines): the cable rising across the top from `cable[0]` to `cable[1]` (y at the live
 * area's edges), the hanger dropping from it to the cabin (x `l`–`r`, `t`–`b`), and the sill line across the cabin at `sill`, split
 * from 20 by a centre post into two windows.
 */
export const CABLE = { cable: [7.25, 3.25], l: 5.5, r: 18.5, t: 10, b: 21.25, sill: 15.25 } as const;

/**
 * Cable-car: a gondola cabin hanging from a sloping cable on a hanger, its window strip across the top. No solid.
 */
export default defineIcon({
  id: 'cable-car',
  tier: 'standard',
  tags: ['gondola', 'cableway', 'ski lift', 'aerial tramway', 'mountain', 'ropeway'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { cable, l, r, t, b, sill } = CABLE;
    const atX = (x: number): number => cable[0] + ((cable[1] - cable[0]) * (x - 2.75)) / 18.5;
    return {
      cable: part([line(p(2.75, cable[0]), p(21.25, cable[1])), line(p(12, atX(12)), p(12, t))]),
      cabin: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), s(3.5)),
        line(p(l, sill), p(r, sill)),
        line(p(12, t), p(12, sill), { min: 20 }),
      ]),
    };
  },
});
