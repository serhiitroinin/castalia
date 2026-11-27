import { defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * The cone (UI units, centrelines): the body narrowing from the base `foot` (x `base`) to a soft flat top at `top`
 * (x `tip`), two reflective bands across it at `bands`, standing on a wide base plate along `foot`.
 */
export const CONE = { top: 3, tip: 1.75, base: 6.25, foot: 20.5, bands: [9, 14.25] } as const;

/**
 * Traffic-cone: a road cone: a tapering body with two bands across it on a wide flat base. The bands and base plate
 * set it apart from cone's plain geometric solid. No solid.
 */
export default defineIcon({
  id: 'traffic-cone',
  tier: 'standard',
  tags: ['roadworks', 'construction', 'safety', 'road', 'pylon', 'under construction'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, tip, base, foot, bands } = CONE;
    const half = (y: number): number => tip + ((base - tip) * (y - top)) / (foot - top);
    return {
      cone: part([
        polyline([p(12 - base, foot), [...p(12 - tip, top), s(1.5)], [...p(12 + tip, top), s(1.5)], p(12 + base, foot)]),
        ...bands.map((y) => line(p(12 - half(y), y), p(12 + half(y), y))),
      ]),
      base: part([line(p(2.75, foot), p(21.25, foot))]),
    };
  },
});
