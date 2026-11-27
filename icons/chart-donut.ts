import { circle, defineIcon, line, part } from '@castalia/dsl';

/** Ring radii (UI units, centrelines): a 5-unit band, wider than the 4.5 a 16px counter needs. */
const OUTER = 9.5;
const INNER = 4.5;
/** Where the band is cut into segments (degrees, screen angles: -90 is up). Uneven, so it reads as data. */
const CUTS = [-90, 20, 130] as const;

/** Donut chart: a ring cut into three uneven segments. No solid. */
export default defineIcon({
  id: 'chart-donut',
  tier: 'standard',
  tags: ['donut chart', 'doughnut', 'ring chart', 'proportion', 'analytics', 'data'],
  category: 'data-charts',
  parts: ({ p, s }) => {
    const at = (r: number, deg: number) => {
      const a = (deg * Math.PI) / 180;
      return p(12 + r * Math.cos(a), 12 + r * Math.sin(a));
    };
    return {
      ring: part([circle(p(12, 12), s(OUTER)), circle(p(12, 12), s(INNER))]),
      cuts: part(CUTS.map((deg) => line(at(INNER, deg), at(OUTER, deg)))),
    };
  },
});
