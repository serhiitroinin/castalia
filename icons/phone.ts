import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Handset, symmetric about the diagonal through the top-right corner C. The back is a quarter
 * circle about C (r 16.5) from the earpiece's top-left to the mouthpiece's bottom-right. Each pad
 * is a 6-wide block on the square keyline; between them the inner edge is one tight arc that
 * bulges toward the back, so the grip pinches to 4 while the pads stay wide: two pads and a
 * handle, not a bent tube. Pad edges sit on pixel rows/columns 3.75, 9.75, 14.25, 20.25. The
 * earpiece's top-right corner carries the signature. State: it rings (pairs with `phone-off`).
 */
export default defineIcon({
  id: 'phone',
  tier: 'lean',
  tags: ['call', 'telephone', 'contact', 'ring', 'dial'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r }) => {
    const n = (v: number): number => s(v);
    const lo = 3.75;
    const hi = 20.25;
    const R = hi - lo;
    const W = 6;
    const D = 4.5;
    const T = 4;
    // Inner arc: through the earpiece's inner foot (lo + W, lo + D), its mirror, and the grip
    // midpoint, which lies on the diagonal at R − T from C.
    const a: [number, number] = [lo + W, lo + D];
    const b: [number, number] = [hi - D, hi - W];
    const u = Math.SQRT1_2;
    const m: [number, number] = [hi - (R - T) * u, lo + (R - T) * u];
    const circ = (p1: [number, number], p2: [number, number], p3: [number, number]): number => {
      const d = 2 * (p1[0] * (p2[1] - p3[1]) + p2[0] * (p3[1] - p1[1]) + p3[0] * (p1[1] - p2[1]));
      const sq = (q: [number, number]): number => q[0] * q[0] + q[1] * q[1];
      const x = (sq(p1) * (p2[1] - p3[1]) + sq(p2) * (p3[1] - p1[1]) + sq(p3) * (p1[1] - p2[1])) / d;
      const y = (sq(p1) * (p3[0] - p2[0]) + sq(p2) * (p1[0] - p3[0]) + sq(p3) * (p2[0] - p1[0])) / d;
      return Math.hypot(p1[0] - x, p1[1] - y);
    };
    const ri = circ(a, m, b);
    const pt = (q: readonly [number, number]): string => `${n(q[0])} ${n(q[1])}`;
    // Pad faces meet the back in r.outer fillets (inside the back circle); the mouthpiece's inner
    // corner takes r.detail. Only the earpiece's top-right corner stays sharp.
    const f = r.outer / s(1);
    const d = r.detail / s(1);
    const C: [number, number] = [hi, lo];
    const off = Math.sqrt((R - f) * (R - f) - f * f);
    const onBack = (c: [number, number]): [number, number] => [C[0] + ((c[0] - C[0]) * R) / (R - f), C[1] + ((c[1] - C[1]) * R) / (R - f)];
    const tl: [number, number] = [hi - off, lo + f];
    const br: [number, number] = [hi - f, lo + off];
    const handset =
      `M${pt([tl[0], lo])}H${n(lo + W)}V${n(lo + D)}` +
      `A${n(ri)} ${n(ri)} 0 0 0 ${pt(b)}H${n(hi - d)}A${n(d)} ${n(d)} 0 0 1 ${pt([hi, b[1] + d])}` +
      `V${n(br[1])}A${n(f)} ${n(f)} 0 0 1 ${pt(onBack(br))}` +
      `A${n(R)} ${n(R)} 0 0 1 ${pt(onBack(tl))}A${n(f)} ${n(f)} 0 0 1 ${pt([tl[0], lo])}Z`;
    return { handset: part(path(handset, { fill: true }), { origin: p(12, 12) }) };
  },
  motion: { recipes: [wiggle('handset', 'state', 'ring')] },
});
