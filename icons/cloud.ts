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

const V = { lx: 7.5, lr: 3.75, tx: 12.75, ty: 10.5, tr: 5.25, rx: 16.5, rr: 3.75, base: 17.25 } as const;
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
 * Cloud: a classic asymmetric cloud about 4:3 (16.5 wide, 12 tall) on a flat, pixel-aligned base
 * (17.25), spread to the full live width (sides 3.75/20.25). Two equal side lobes (r 3.75) sit on
 * the base at the edges, their tops on the 11.25 pixel row, and a larger dome (r 5.25, top on the
 * 5.25 row) rises right of centre, so the silhouette has two distinct shoulders and a long flat
 * base instead of one tall mound. Base 17.25 rather than 18.75 keeps the ink on the optical centre.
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
      gap: { at: p(19.15, 10.85), mode: 'break' },
    }),
  }),
  motion: { recipes: [pop(['cloud'], 'state', 'sync')] },
});
