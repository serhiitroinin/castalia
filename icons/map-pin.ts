import { circle, defineIcon, dot, part, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Map pin: round head on the portrait keyline (sides on the 5.25/18.75 pixel columns, crown on the
 * 3.75 row) that swells into a full drop and closes on a point at 21, half a pixel longer so the
 * compact 16px pin never reads as a circle. Outline: a solid dot (r 3) at the head centre instead
 * of a ring, so the mark can't turn into a target or donut at 16px. Centred on a pixel corner, r 3
 * fills an exact 4×4 px block at 16px (r 2 smeared to one dark pixel in a grey halo) and still
 * leaves 2.875 clear to the inner wall. The point is the one sharp feature (signature); the round head has none. Solid: filled
 * pin with the hole (r 2.75) cut on the 11.25 pixel row. Hover: a hop.
 */
const V = { R: 6.75, cy: 10.5, tip: 21, hy: 11.25, hr: 2.75, dy: 10.5, dr: 3 } as const;

export default defineIcon({
  id: 'map-pin',
  tier: 'lean',
  tags: ['location', 'place', 'marker', 'address', 'map'],
  category: 'navigation',
  solid: true,
  parts: ({ p, s, solid }) => {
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
      pin: part([
        path(pin, { fill: true, signature: p(12, tip) }),
        solid ? circle(p(12, V.hy), s(V.hr), { hole: true }) : dot(p(12, V.dy), s(V.dr)),
      ]),
    };
  },
  motion: { recipes: [nudge('pin', [0, -1])] },
});
