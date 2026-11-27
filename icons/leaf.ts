import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { n, type P } from './cloud.ts';

/**
 * A leaf (UI units): a soft lens from a round `base` to a pointed `tip`, `w` the half-width at its widest
 * (a little nearer the base than the tip). Each side leaves the base square to the axis, so the base is one
 * smooth round end and only the tip is a point. `bend` (−1…1) sweeps the tip sideways, as a leaf curls; `taper`
 * (0…1) narrows the base to a point too, for leaves that sprout from a stem side by side (sprout).
 */
export function leafD(base: P, tip: P, w: number, bend = 0, taper = 0): string {
  const L = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const u: P = [(tip[0] - base[0]) / L, (tip[1] - base[1]) / L];
  const v: P = [-u[1], u[0]];
  const at = (a: number, b: number): string => `${n(base[0] + u[0] * a + v[0] * b)} ${n(base[1] + u[1] * a + v[1] * b)}`;
  const k = 1.3 * w;
  const sw = bend * w;
  const a0 = (0.02 + 0.43 * taper) * L;
  return [
    `M${at(0, 0)}`,
    `C${at(a0, k)} ${at(0.6 * L, k + sw)} ${at(L, 0)}`,
    `C${at(0.6 * L, -k + sw)} ${at(a0, -k)} ${at(0, 0)}`,
    'Z',
  ].join('');
}

/** The leaf as an element (`fill` in the solid). */
export function leafShape(ctx: Ctx, base: P, tip: P, w: number, bend = 0, taper = 0): Element {
  return path(transformPath(leafD(base, tip, w, bend, taper), { scale: ctx.s(1) }), { fill: true });
}

/** Leaf geometry for the leaf icon: base low left, tip high right, a short stem below the base. */
const BASE: P = [6.5, 17.5];
const TIP: P = [20.25, 3.75];
const STEM: P = [3.25, 20.75];
/** Where the midrib stops inside the blade. */
const RIB: P = [13.5, 10.5];

/**
 * Leaf: one leaf at 45°, round at the base and pointed at the tip, with a stem below the base and a midrib
 * running up the blade from the base. Shared by sprout (`leafD` / `leafShape`). Solid: the blade fills, the
 * midrib is cut out, the stem stays a line.
 */
export default defineIcon({
  id: 'leaf',
  tier: 'standard',
  tags: ['eco', 'nature', 'plant', 'green', 'organic', 'environment', 'foliage'],
  category: 'nature',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return {
      leaf: part([leafShape(ctx, BASE, TIP, 5.25), line(p(...BASE), p(...RIB), { knock: true })], { origin: p(...BASE) }),
      stem: part([line(p(...STEM), p(...BASE))]),
    };
  },
});
