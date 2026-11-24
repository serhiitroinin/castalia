import { circle, defineIcon, part, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Map pin: round head on the portrait keyline (sides on the 5.25/18.75 pixel columns, crown on the
 * 3.75 row) that swells into a full drop and closes on a short point at 20.5: the flanks hold
 * their width longer and turn in late, so the point reads as a pin, not a needle. The hole
 * (r 2.75) is centred on the 11.25 pixel row, so its counter is a clean white pixel pair at 16px
 * with clear air to the walls; 0.75 below the head centre it sits optically centred in the drop.
 * The point is the one sharp feature (signature); the round head has none. Solid: filled pin,
 * hole cut out. Hover: a hop.
 */
const V = { R: 6.75, cy: 10.5, tip: 20.5, hy: 11.25, hr: 2.75 } as const;

export default defineIcon({
  id: 'map-pin',
  tier: 'lean',
  tags: ['location', 'place', 'marker', 'address', 'map'],
  category: 'navigation',
  solid: true,
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const { R, cy, tip } = V;
    const l = 12 - R;
    const rt = 12 + R;
    // The flanks leave the head vertically and curve into the point.
    const k = cy + (tip - cy) * 0.5;
    const pin =
      `M${n(l)} ${n(cy)}A${n(R)} ${n(R)} 0 0 1 ${n(rt)} ${n(cy)}` +
      `C${n(rt)} ${n(k)} ${n(15)} ${n(tip - 1.5)} ${n(12)} ${n(tip)}` +
      `C${n(9)} ${n(tip - 1.5)} ${n(l)} ${n(k)} ${n(l)} ${n(cy)}Z`;
    return {
      pin: part([path(pin, { fill: true, signature: p(12, tip) }), circle(p(12, V.hy), s(V.hr), { hole: true })]),
    };
  },
  motion: { recipes: [nudge('pin', [0, -1])] },
});
