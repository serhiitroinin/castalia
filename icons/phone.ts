import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Handset, symmetric about the diagonal through the top-right corner C. The back is a quarter
 * circle about C (r 16.5). Each pad is a 7.5-wide, 6-deep block on the square keyline (a full
 * pixel larger each way than a thin hook would need), so ear and mouth pieces read as pads at
 * 16px; where a pad meets the grip one flat shoulder steps in to a grip edge concentric with the
 * back (band 4.5, so the grip keeps a clear pixel inside at 16px and balances the pads): a handset, not a banana, a hook or a C. Pad edges sit on pixel rows/columns
 * 3.75, 9.75, 11.25 (and mirrors). The earpiece's top-right corner carries the signature. State: it rings (pairs with `phone-off`).
 */
const V = { lo: 3.75, hi: 20.25, W: 7.5, D: 6, T: 4.5 } as const;

export default defineIcon({
  id: 'phone',
  tier: 'lean',
  tags: ['call', 'telephone', 'contact', 'ring', 'dial'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, r }) => {
    const n = (v: number): number => s(v);
    const { lo, hi, W, D, T } = V;
    const R = hi - lo;
    const C: [number, number] = [hi, lo];
    // Mirror across the handset's axis (the diagonal through C).
    const mir = (q: [number, number]): [number, number] => [hi - (q[1] - lo), lo + (hi - q[0])];
    const pt = (q: readonly [number, number]): string => `${n(q[0])} ${n(q[1])}`;
    // Grip: inner edge concentric with the back (radius R − T), so the spine is an even band.
    const g = R - T;
    const foot: [number, number] = [lo + W, lo + D];
    const sh: [number, number] = [C[0] - Math.sqrt(g * g - D * D), lo + D];
    // Pad faces meet the back in r.outer fillets (inside the back circle); the mouthpiece's
    // outer-inner corner takes r.detail. Only the earpiece's top-right corner stays sharp.
    const f = r.outer / s(1);
    const d = r.detail / s(1);
    const off = Math.sqrt((R - f) * (R - f) - f * f);
    const onBack = (c: [number, number]): [number, number] => [C[0] + ((c[0] - C[0]) * R) / (R - f), C[1] + ((c[1] - C[1]) * R) / (R - f)];
    const tl: [number, number] = [hi - off, lo + f];
    const br: [number, number] = [hi - f, lo + off];
    const mfoot = mir(foot);
    const msh = mir(sh);
    const handset =
      `M${pt([tl[0], lo])}H${n(foot[0])}V${n(foot[1])}H${n(sh[0])}` +
      `A${n(g)} ${n(g)} 0 0 0 ${pt(msh)}V${n(mfoot[1])}H${n(hi - d)}A${n(d)} ${n(d)} 0 0 1 ${pt([hi, mfoot[1] + d])}` +
      `V${n(br[1])}A${n(f)} ${n(f)} 0 0 1 ${pt(onBack(br))}` +
      `A${n(R)} ${n(R)} 0 0 1 ${pt(onBack(tl))}A${n(f)} ${n(f)} 0 0 1 ${pt([tl[0], lo])}Z`;
    return { handset: part(path(handset, { fill: true }), { origin: p(12, 12) }) };
  },
  motion: { recipes: [wiggle('handset', 'state', 'ring')] },
});
