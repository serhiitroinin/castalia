import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Handset, symmetric about the diagonal through the top-right corner C. The back is a quarter
 * circle about C (r 16.5). Each pad is a 7.5-wide, 4.5-deep block on the square keyline, so ear
 * and mouth pieces read as pads at 16px while the curved grip between them stays long (a 6-deep
 * pad left a squat arc that read as a magnet or a hook). The grip edge is concentric with the
 * back (band 3.75, which leaves the 2-unit clear counter inside); each pad face rounds its inner
 * corner on r.detail and its short ledge meets the grip in an r.detail fillet, so the only square
 * turn is the earpiece's top-right corner, the signature. Pad edges sit on pixel rows/columns
 * 3.75, 8.25, 11.25 (and mirrors). State: it rings (pairs with `phone-off`).
 */
const V = { lo: 3.75, hi: 20.25, W: 7.5, D: 4.5, T: 3.75 } as const;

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
    // Pad faces meet the back in r.outer fillets (inside the back circle); the mouthpiece's
    // outer-inner corner takes r.detail. Only the earpiece's top-right corner stays sharp.
    const f = r.outer / s(1);
    const d = r.detail / s(1);
    const off = Math.sqrt((R - f) * (R - f) - f * f);
    const onBack = (c: [number, number]): [number, number] => [C[0] + ((c[0] - C[0]) * R) / (R - f), C[1] + ((c[1] - C[1]) * R) / (R - f)];
    const tl: [number, number] = [hi - off, lo + f];
    const br: [number, number] = [hi - f, lo + off];
    // Pad end faces: their inner corners round on r.detail, so the only square turn left is the
    // signature corner. Each face's ledge meets the grip in an r.detail fillet when the ledge has
    // room for it, else in a plain corner.
    const q = d;
    const Y = foot[1];
    const face: [number, number] = [foot[0] - q, Y];
    const faceTop: [number, number] = [foot[0], Y - q];
    const fx = C[0] - Math.sqrt((g - q) * (g - q) - (Y + q - C[1]) * (Y + q - C[1]));
    const fillet = fx <= face[0] + 1e-9;
    const ledge: [number, number] = fillet ? [fx, Y] : [C[0] - Math.sqrt(g * g - (Y - C[1]) * (Y - C[1])), Y];
    const t1: [number, number] = fillet ? [C[0] + ((fx - C[0]) * g) / (g - q), C[1] + ((Y + q - C[1]) * g) / (g - q)] : ledge;
    const join = (a: [number, number]): string => (fillet ? `A${n(q)} ${n(q)} 0 0 0 ${pt(a)}` : '');
    const mfoot = mir(foot);
    const handset =
      `M${pt([tl[0], lo])}H${n(foot[0])}V${n(faceTop[1])}A${n(q)} ${n(q)} 0 0 1 ${pt(face)}` +
      `H${n(ledge[0])}${join(t1)}` +
      `A${n(g)} ${n(g)} 0 0 0 ${pt(mir(t1))}${join(mir(ledge))}` +
      `V${n(mir(face)[1])}A${n(q)} ${n(q)} 0 0 1 ${pt(mir(faceTop))}` +
      `H${n(hi - d)}A${n(d)} ${n(d)} 0 0 1 ${pt([hi, mfoot[1] + d])}` +
      `V${n(br[1])}A${n(f)} ${n(f)} 0 0 1 ${pt(onBack(br))}` +
      `A${n(R)} ${n(R)} 0 0 1 ${pt(onBack(tl))}A${n(f)} ${n(f)} 0 0 1 ${pt([tl[0], lo])}Z`;
    return { handset: part(path(handset, { fill: true }), { origin: p(12, 12) }) };
  },
  motion: { recipes: [wiggle('handset', 'state', 'ring')] },
});
