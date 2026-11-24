import { circle, defineIcon, part, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Map pin: round head (sides on the 5.25/18.75 pixel columns) tapering to a long point; a smaller hole (r 2.5) leaves clear air to the walls at 16px and sits 0.5 below the head centre so it sits optically centred in the drop. The point is the one sharp feature (signature); the round head has none. Solid: filled pin, hole cut out. Hover: a hop. */
const V = { R: 6.75, cy: 9.75, tip: 20.75, hy: 10.25, hr: 2.5 } as const;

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
    const k = cy + (tip - cy) * 0.45;
    const pin =
      `M${n(l)} ${n(cy)}A${n(R)} ${n(R)} 0 0 1 ${n(rt)} ${n(cy)}` +
      `C${n(rt)} ${n(k)} ${n(14.5)} ${n(tip - 1.75)} ${n(12)} ${n(tip)}` +
      `C${n(9.5)} ${n(tip - 1.75)} ${n(l)} ${n(k)} ${n(l)} ${n(cy)}Z`;
    return {
      pin: part([path(pin, { fill: true, signature: p(12, tip) }), circle(p(12, V.hy), s(V.hr), { hole: true })]),
    };
  },
  motion: { recipes: [nudge('pin', [0, -1])] },
});
