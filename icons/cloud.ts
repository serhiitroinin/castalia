import { defineIcon, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

export interface Lobe {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

/** Upper intersection of two lobes (the valley between them). */
export function valley(a: Lobe, b: Lobe): [number, number] {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d = Math.hypot(dx, dy);
  const l = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
  const h = Math.sqrt(a.r * a.r - l * l);
  const mx = a.cx + (dx * l) / d;
  const my = a.cy + (dy * l) / d;
  // Of the two intersections, the one with the smaller y is the visible valley.
  const p1: [number, number] = [mx + (dy * h) / d, my - (dx * h) / d];
  const p2: [number, number] = [mx - (dy * h) / d, my + (dx * h) / d];
  return p1[1] < p2[1] ? p1 : p2;
}

const V = { lx: 8.25, lr: 4.5, tx: 12, ty: 9, tr: 5.25, rx: 15.75, rr: 4.5, base: 18.75 } as const;
export const lobes = {
  left: { cx: V.lx, cy: V.base - V.lr, r: V.lr },
  top: { cx: V.tx, cy: V.ty, r: V.tr },
  right: { cx: V.rx, cy: V.base - V.rr, r: V.rr },
} as const;
export const base = V.base;

/** Cloud outline from left lobe → top lobe → right lobe, closed by a flat base. */
export function cloudPath(s: (n: number) => number, from: number = lobes.left.cx, to: number = lobes.right.cx): string {
  const n = (v: number): number => s(v);
  const v1 = valley(lobes.left, lobes.top);
  const v2 = valley(lobes.top, lobes.right);
  const L = lobes.left;
  const T = lobes.top;
  const R = lobes.right;
  // An end inside a lobe's footprint starts (or stops) on that lobe's lower arc, so the opening
  // can be wider than the flat base without a stub doubling back along the arc.
  const onArc = (lobe: Lobe, x: number): number => lobe.cy + Math.sqrt(Math.max(0, lobe.r * lobe.r - (x - lobe.cx) ** 2));
  const start = from < L.cx ? `M${n(from)} ${n(onArc(L, from))}` : `M${n(from)} ${n(base)}` + (from !== L.cx ? `H${n(L.cx)}` : '');
  const end =
    to > R.cx
      ? `A${n(R.r)} ${n(R.r)} 0 0 1 ${n(to)} ${n(onArc(R, to))}`
      : `A${n(R.r)} ${n(R.r)} 0 0 1 ${n(R.cx)} ${n(base)}` + (to !== R.cx ? `H${n(to)}` : 'Z');
  return (
    start +
    `A${n(L.r)} ${n(L.r)} 0 0 1 ${n(v1[0])} ${n(v1[1])}` +
    `A${n(T.r)} ${n(T.r)} 0 0 1 ${n(v2[0])} ${n(v2[1])}` +
    end
  );
}

/**
 * Cloud: three round lobes on a flat, pixel-aligned base (18.75) that fill the live area (top 3.75,
 * sides 3.75/20.25, all on pixel centres). The dome (r 5.25) sits on the centre between two equal
 * side lobes (r 4.5) pushed out to the edges, so each shoulder turns into the dome with a notch at
 * 16px. The full side lobes round off the bottom corners and shorten the flat base, which keeps
 * the ink centred even though the base sits on 18.75.
 * A closed curve has no terminal or joint, so the cloud carries no signature (rulebook, circles
 * and fully rounded forms).
 */
export default defineIcon({
  id: 'cloud',
  tier: 'lean',
  tags: ['weather', 'storage', 'sync', 'online', 'upload'],
  category: 'system',
  solid: true,
  parts: ({ p, s }) => ({
    cloud: path(cloudPath(s), {
      fill: true,
      signature: 'none',
      gap: { at: p(18.91, 10.63), mode: 'break' },
    }),
  }),
  motion: { recipes: [pop(['cloud'], 'state', 'sync')] },
});
