import { circle, defineIcon, part, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Map pin: round head tapering to a point, a hole for the place. Solid: filled pin, hole cut out. Hover: a hop. */
export default defineIcon({
  id: 'map-pin',
  tier: 'lean',
  tags: ['location', 'place', 'marker', 'address', 'map'],
  category: 'navigation',
  solid: true,
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const pin =
      `M${n(5)} ${n(10)}A${n(7)} ${n(7)} 0 0 1 ${n(19)} ${n(10)}` +
      `C${n(19)} ${n(14.5)} ${n(14.5)} ${n(19)} ${n(12)} ${n(21.125)}` +
      `C${n(9.5)} ${n(19)} ${n(5)} ${n(14.5)} ${n(5)} ${n(10)}Z`;
    return {
      pin: part([path(pin, { fill: true }), circle(p(12, 10), s(2.75), { hole: true })]),
    };
  },
  motion: { recipes: [nudge('pin', [0, -1])] },
});
