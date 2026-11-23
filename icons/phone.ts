import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Handset: ear and mouth pads on the square keyline, joined by two arcs about the top-right
 * corner (outer r 16.5, inner r ≈ 12.1). State: it rings (pairs with `phone-off`).
 */
export default defineIcon({
  id: 'phone',
  tier: 'lean',
  tags: ['call', 'telephone', 'contact', 'ring', 'dial'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r }) => {
    const n = (v: number): number => s(v);
    const C: [number, number] = [20.25, 3.75];
    const R = 16.5;
    const ri = Math.hypot(C[0] - 9, 8.25 - C[1]);
    const d = r.detail / (s(1));
    const handset =
      `M${n(3.75)} ${n(3.75)}H${n(9 - d)}A${n(d)} ${n(d)} 0 0 1 ${n(9)} ${n(3.75 + d)}V${n(8.25)}` +
      `A${n(ri)} ${n(ri)} 0 0 0 ${n(15.75)} ${n(15)}H${n(20.25 - d)}A${n(d)} ${n(d)} 0 0 1 ${n(20.25)} ${n(15 + d)}V${n(20.25)}` +
      `A${n(R)} ${n(R)} 0 0 1 ${n(3.75)} ${n(3.75)}Z`;
    return { handset: part(path(handset, { fill: true }), { origin: p(12, 12) }) };
  },
  motion: { recipes: [wiggle('handset', 'state', 'ring')] },
});
