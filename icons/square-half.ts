import { defineIcon, elementGeometry, geometry as G, part, path, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * A region filled with ink for the outline variants, which have no fills (contrast's way): the region's outline
 * drawn as a stroke, and inside it level strokes two thirds of a stroke apart (1 px at every size), each running
 * between two crossings of the outline's centreline, so neighbours overlap into one solid and the caps tuck into
 * the outline's ink. `outline` is closed elements (even-odd across all their subpaths: a hole is a second outline
 * inside the first). Each inner stroke is a flat cubic, as contrast's are arcs: they overlap on purpose, so the
 * parallel-line gap rule must not read them as separate lines. Shared by the design fills (square-half, opacity,
 * mask, shadow).
 */
export function inkFill(ctx: Ctx, outline: readonly Element[]): Element[] {
  const { grid, stroke } = ctx;
  const rings: Vec[][] = outline
    .flatMap((el) => elementGeometry(el, grid))
    .map((sp) => {
      const L = G.subpathLength(sp);
      const n = Math.max(8, Math.ceil(L / 0.04));
      return Array.from({ length: n }, (_, i) => G.subpathPointAt(sp, (i / n) * L));
    });
  const ys = rings.flat().map((q) => q[1]);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const crossings = (y: number): number[] => {
    const xs: number[] = [];
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!;
        const b = ring[(i + 1) % ring.length]!;
        if (a[1] <= y !== b[1] <= y) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    return xs.sort((u, v) => u - v);
  };
  const step = (2 / 3) * stroke;
  const n = Math.max(1, Math.ceil((bottom - top) / step - 1e-6));
  const out: string[] = [];
  const f = G.fmt;
  for (let i = 1; i < n; i++) {
    const y = top + ((bottom - top) * i) / n;
    const xs = crossings(y);
    for (let j = 0; j + 1 < xs.length; j += 2) {
      const [a, b] = [xs[j]!, xs[j + 1]!];
      if (b - a < stroke) continue;
      out.push(`M${f(a)} ${f(y)}C${f(a + (b - a) / 3)} ${f(y)} ${f(a + (2 * (b - a)) / 3)} ${f(y)} ${f(b)} ${f(y)}`);
    }
  }
  // The outline's straight runs are fill edges too: written as flat cubics, like the strokes inside.
  const edge = outline
    .flatMap((el) => elementGeometry(el, grid))
    .map((sp) => ({
      ...sp,
      segments: sp.segments.map((g) =>
        g.type === 'line' ? { type: 'cubic' as const, p0: g.p0, p1: G.lerp(g.p0, g.p1, 1 / 3), p2: G.lerp(g.p0, g.p1, 2 / 3), p3: g.p1 } : g,
      ),
    }));
  return [path(G.subpathsToD(edge)), ...(out.length ? [path(out.join(''))] : [])];
}

/** The box: square.ts's (3–21, reach 5). */
const BOX = { lo: 3, hi: 21, reach: 5 } as const;

/**
 * The filled half's outline (UI units, centrelines): the box's left half, two strokes (and a quarter for snapping) inside
 * the box's centreline (a stroke of air between the inks, as contrast holds its half off the ring), its corners concentric with the
 * box's (reach 3.5, 2 at 16), its right edge half a stroke short of the centre line so the ink stops on it.
 */
export function leftHalf(ctx: Ctx): Element {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const inset = BOX.lo + 2 * k + 0.25;
  const reach = k > 2 ? 2 : 3.5;
  return roundedRect(...p(inset, inset), s(12 - k / 2 - inset), s(BOX.hi - BOX.lo - 4 * k), [s(reach), 0, 0, s(reach)]);
}

/** Square-half: square.ts's box with its left half filled (a split, half and half). No solid. */
export default defineIcon({
  id: 'square-half',
  tier: 'lean',
  tags: ['half', 'split', 'square', 'columns', 'shape', 'sidebar'],
  category: 'design',
  parts: (ctx) => ({
    box: arrowBox(ctx),
    half: part(inkFill(ctx, [leftHalf(ctx)])),
  }),
});
