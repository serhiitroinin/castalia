import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';
import { nudge } from './_motion.ts';

type V = readonly [number, number];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/** Squircle corner (reach `r`, handles 0.8 to the vertex) from `a` through vertex `v`, cut at parameter `t`. */
function corner(a: V, v: V, b: V, t: number): string {
  const c1 = lerp(a, v, 0.8);
  const c2 = lerp(b, v, 0.8);
  // de Casteljau: the first [0, t] of the cubic a c1 c2 b.
  const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
  const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
  const end = lerp(abc, bcd, t);
  return `C${n(ab[0])} ${n(ab[1])} ${n(abc[0])} ${n(abc[1])} ${n(end[0])} ${n(end[1])}`;
}

/** Largest t at which `f(point)` stays ≤ 0 along the corner (bisection; f is monotone on it). */
function cutAt(a: V, v: V, b: V, f: (q: V) => number): number {
  const at = (t: number): V => {
    const c1 = lerp(a, v, 0.8), c2 = lerp(b, v, 0.8);
    const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
    return lerp(lerp(ab, bc, t), lerp(bc, cd, t), t);
  };
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (f(at(m)) <= 0) lo = m;
    else hi = m;
  }
  return lo;
}

// Two 12.5×13.5 sheets, the front one offset (6, 5), both with the file's nested reach (3.5).
const W = 12.5, H = 13.5, R = 3.5;
const back = { x: 2.75, y: 2.75 };
const front = { x: 8.75, y: 7.75 };

/**
 * The back sheet's visible L: left and top edges with the full top-left corner, and its two other corners
 * curling in until one stroke of ink gap is left to the front sheet (so the gap holds at every size).
 */
function backSheet(stroke: number): string {
  const need = 2 * stroke + 0.25; // centreline distance = ink gap (one stroke) + one stroke
  const x0 = back.x, y0 = back.y, x1 = back.x + W, y1 = back.y + H;
  // Bottom-left corner: from the left edge toward the bottom edge, stopping short of the front's left edge.
  const blA: V = [x0, y1 - R], blV: V = [x0, y1], blB: V = [x0 + R, y1];
  const tBL = cutAt(blA, blV, blB, (q) => q[0] - (front.x - need));
  // Top-right corner: from the top edge down the right edge, stopping short of the front's top edge.
  const trA: V = [x1 - R, y0], trV: V = [x1, y0], trB: V = [x1, y0 + R];
  const tTR = cutAt(trA, trV, trB, (q) => q[1] - (front.y - need));
  const reverse = (a: V, v: V, b: V, t: number): string => {
    // the [0, t] piece of the corner, then walk it backwards: start at its cut end.
    const c1 = lerp(a, v, 0.8), c2 = lerp(b, v, 0.8);
    const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
    const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
    const end = lerp(abc, bcd, t);
    return `M${n(end[0])} ${n(end[1])}C${n(abc[0])} ${n(abc[1])} ${n(ab[0])} ${n(ab[1])} ${n(a[0])} ${n(a[1])}`;
  };
  return [
    reverse(blA, blV, blB, tBL),
    `V${n(y0 + R)}`,
    `C${n(x0)} ${n(y0 + 0.2 * R)} ${n(x0 + 0.2 * R)} ${n(y0)} ${n(x0 + R)} ${n(y0)}`,
    `H${n(x1 - R)}`,
    corner(trA, trV, trB, tTR),
  ].join('');
}

/**
 * Two overlapping sheets: the front one is a soft page like `file` (reach 3.5), the back one shows only
 * its top-left L, its far corners curling in and stopping one stroke short of the front sheet. Text
 * lines on the front sheet from 24px. Solid: the front sheet filled with the lines cut out; the back
 * sheet stays drawn.
 */
export default defineIcon({
  id: 'copy',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'clipboard', 'documents', 'pages'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, stroke }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      back: part([path(T(backSheet(stroke / s(1))))]),
      front: part([
        roundedRect(...p(front.x, front.y), s(W), s(H), s(R), { fill: true }),
        path(T('M12.25 13h5.5'), { knock: true, min: 24 }),
        path(T('M12.25 16h3'), { knock: true, min: 24 }),
      ]),
    };
  },
  motion: { recipes: [nudge('back', [-Math.SQRT1_2, -Math.SQRT1_2])] },
});
