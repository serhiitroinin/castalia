import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

type V = readonly [number, number];
const n = (x: number): string => String(Math.round(x * 1000) / 1000);
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A closed polygon whose corners are squircle-rounded (reach `r`, handles 0.8 toward the vertex), as path data. */
function softPolygon(pts: readonly (readonly [number, number, number])[]): string {
  const m = pts.length;
  let d = '';
  for (let i = 0; i < m; i++) {
    const prev = pts[(i + m - 1) % m]!;
    const [x, y, r] = pts[i]!;
    const next = pts[(i + 1) % m]!;
    const v: V = [x, y];
    const toward = (q: readonly [number, number, number]): V => {
      const L = Math.hypot(q[0] - x, q[1] - y);
      return [x + ((q[0] - x) * r) / L, y + ((q[1] - y) * r) / L];
    };
    const a = toward(prev);
    const b = toward(next);
    const c1 = lerp(a, v, 0.8);
    const c2 = lerp(b, v, 0.8);
    d += `${i === 0 ? 'M' : 'L'}${n(a[0])} ${n(a[1])}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(b[0])} ${n(b[1])}`;
  }
  return `${d}Z`;
}

/**
 * The brush drawn upright, bristles down (UI units, centrelines), then turned 45° clockwise about the centre so the
 * bristles point to the lower left. The handle is a single line down the axis (x 12) from y -1.5 to the ferrule.
 * The ferrule is a 6 × 4.5 band (y 7.5 to 12, joint reach 1.2). The bristle tuft hangs from the ferrule's bottom
 * edge: it leaves from where the ferrule's corners round off, swells past the band's width and closes to a soft
 * point at y 24.5. Turned, everything lands in the live area.
 */
const AXIS = 12;
const HANDLE_TOP = -1.5;
const FERRULE = { top: 7.5, bottom: 12, half: 3 };
const TIP = 24.5;
const SWELL = 0.75;
const TURN = 45;

/**
 * Brush: a paintbrush held at a slant, handle up-right, bristles down-left. Solid: ferrule and tuft filled as one
 * silhouette. Motion: the head wiggles on hover.
 */
export default defineIcon({
  id: 'brush',
  tier: 'standard',
  tags: ['paintbrush', 'paint', 'art', 'draw', 'style', 'color'],
  category: 'design',
  solid: true,
  parts: (ctx) => {
    const { s } = ctx;
    const T = (d: string): string => transformPath(d, { rotate: TURN, about: [12, 12], scale: s(1) });
    const { top, bottom: B, half } = FERRULE;
    const l = AXIS - half;
    const r = AXIS + half;
    const ferrule = softPolygon([
      [l, top, 1.2],
      [r, top, 1.2],
      [r, B, 1.2],
      [l, B, 1.2],
    ]);
    const L = l - SWELL;
    const R = r + SWELL;
    const tuft =
      `M${n(l + 1.2)} ${B}C${n(l - 0.25)} ${n(B + 0.75)} ${L} ${n(B + 2.5)} ${L} ${n(B + 4.5)}` +
      `C${L} ${n(TIP - 4)} ${n(AXIS - 1.5)} ${n(TIP - 0.5)} ${AXIS} ${TIP}` +
      `C${n(AXIS + 1.5)} ${n(TIP - 0.5)} ${R} ${n(TIP - 4)} ${R} ${n(B + 4.5)}` +
      `C${R} ${n(B + 2.5)} ${n(r + 0.25)} ${n(B + 0.75)} ${n(r - 1.2)} ${B}Z`;
    return {
      handle: part([path(T(`M${AXIS} ${HANDLE_TOP}V${top}`))]),
      head: part(
        [
          path(T(ferrule), { fill: true }),
          path(T(tuft), { fill: true }),
        ],
        { origin: ctx.p(12, 12) },
      ),
    };
  },
  motion: { recipes: [wiggle('head', 'hover')] },
});
