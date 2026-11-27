import { circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';

/** Two equal rings side by side (UI units, centrelines): r 6.25 at x 9.25 and 14.75, so the lens is 7 wide and stays open at 16. */
export const VENN = { r: 6.25, c: [9.25, 14.75], y: 12 } as const;

/** The two rings. */
export function vennRings({ p, s }: Ctx): Element[] {
  return VENN.c.map((x) => circle(p(x, VENN.y), s(VENN.r)));
}

/** Fill spacing (UI units): two thirds of a stroke (1 px at 16, as contrast's fill), so neighbours overlap. */
export const fillStep = ({ stroke, s }: Ctx): number => ((2 / 3) * stroke) / s(1);

/** Ring crossing at x offset `a` from the left centre, for left radius `ra` and right radius `rb` (UI units). */
function crossing(ra: number, rb: number): { a: number; h: number } | null {
  const d = VENN.c[1] - VENN.c[0];
  const a = (d * d + ra * ra - rb * rb) / (2 * d);
  return ra > Math.abs(a) ? { a, h: Math.sqrt(ra * ra - a * a) } : null;
}

/** SVG number in the active grid. */
const f = (n: number): string => String(Math.round(n * 1000) / 1000);

/**
 * The shared lens filled as nested lenses: both rings shrunk a fill step at a time, each lens their overlap
 * (two arcs, so the fill hugs both rims), plus the long axis; one multi-subpath path.
 */
export function lensFill(ctx: Ctx): Element {
  const { p, s } = ctx;
  const step = fillStep(ctx);
  const first = crossing(VENN.r - step, VENN.r - step)!;
  const [ax, ay] = p(VENN.c[0] + first.a, VENN.y - first.h);
  const [, by0] = p(VENN.c[0] + first.a, VENN.y + first.h);
  // The long axis closes the core, where the innermost lens's ink can snap apart.
  let d = `M${f(ax)} ${f(ay)}V${f(by0)}`;
  for (let r = VENN.r - step; ; r -= step) {
    const x = crossing(r, r);
    if (!x || r - x.a < step / 2) break;
    const [tx, ty] = p(VENN.c[0] + x.a, VENN.y - x.h);
    const [bx, by] = p(VENN.c[0] + x.a, VENN.y + x.h);
    const R = f(s(r));
    d += `M${f(tx)} ${f(ty)}A${R} ${R} 0 0 1 ${f(bx)} ${f(by)}A${R} ${R} 0 0 1 ${f(tx)} ${f(ty)}Z`;
  }
  return path(d);
}

/**
 * The two crescents filled as nested crescents: one ring shrunk and the other grown a fill step at a time,
 * each crescent the first less the second; one multi-subpath path.
 */
export function crescentFill(ctx: Ctx): Element {
  const { p, s } = ctx;
  const step = fillStep(ctx);
  const [l, rt] = VENN.c;
  let d = '';
  for (let k = 1; ; k++) {
    const [ra, rb] = [VENN.r - k * step, VENN.r + k * step];
    const x = crossing(ra, rb);
    // Width on the axis: from the shrunk ring's far side to the grown ring's near side.
    if (!x || rt - rb - (l - ra) < step / 2) break;
    const [A, B] = [f(s(ra)), f(s(rb))];
    // Left crescent: the shrunk left ring round its far side, back along the grown right ring.
    const [tx, ty] = p(l + x.a, VENN.y - x.h);
    const [bx, by] = p(l + x.a, VENN.y + x.h);
    d += `M${f(tx)} ${f(ty)}A${A} ${A} 0 ${x.a > 0 ? 1 : 0} 0 ${f(bx)} ${f(by)}A${B} ${B} 0 0 1 ${f(tx)} ${f(ty)}Z`;
    // Right crescent: the mirror image.
    const [mtx] = p(rt - x.a, VENN.y);
    d += `M${f(mtx)} ${f(ty)}A${A} ${A} 0 ${x.a > 0 ? 1 : 0} 1 ${f(mtx)} ${f(by)}A${B} ${B} 0 0 0 ${f(mtx)} ${f(ty)}Z`;
  }
  return path(d);
}

/** Intersect: two overlapping rings with the shared lens filled. No solid. */
export default defineIcon({
  id: 'intersect',
  tier: 'standard',
  tags: ['overlap', 'shape', 'boolean', 'combine', 'venn', 'common'],
  category: 'text-editing',
  parts: (ctx) => ({ rings: part(vennRings(ctx)), fill: part([lensFill(ctx)]) }),
});
