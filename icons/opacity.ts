import { circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { inkFill } from './square-half.ts';

type Pt = readonly [number, number];

/** The ring's outer ink radius (UI units): a unit under contrast's 10, so the fill holds the library's ink weight. */
const RING = 9;

/** `poly` clipped to the box x0–x1, y0–y1 (Sutherland–Hodgman; both convex). */
function clipToBox(poly: readonly Pt[], x0: number, x1: number, y0: number, y1: number): Pt[] {
  const edges: [(q: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(q) => q[0] >= x0, (a, b) => [x0, a[1] + ((x0 - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]],
    [(q) => q[0] <= x1, (a, b) => [x1, a[1] + ((x1 - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]],
    [(q) => q[1] >= y0, (a, b) => [a[0] + ((y0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), y0]],
    [(q) => q[1] <= y1, (a, b) => [a[0] + ((y1 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), y1]],
  ];
  let out: Pt[] = [...poly];
  for (const [inside, cross] of edges) {
    const src = out;
    out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[i]!;
      const b = src[(i + 1) % src.length]!;
      if (inside(b)) {
        if (!inside(a)) out.push(cross(a, b));
        out.push(b);
      } else if (inside(a)) out.push(cross(a, b));
    }
  }
  return out;
}

/**
 * The fill (UI units): a disc inside the ring (ink radius RING − two strokes, a stroke of air inside the ring), its
 * left half solid and its right half a checkerboard of square cells, every other one filled, so the solid fades
 * into the transparency grid. Two columns; four rows from 20px, three at 16 where smaller cells would blur. Each
 * filled cell's outline sits half a stroke inside the cell (and the disc), so its ink fills the cell edge to edge:
 * cells touch only at their corners, and the inner column's filled cells meet the solid half.
 */
function fill(ctx: Ctx): Element[] {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const hw = k / 2;
  const ink = RING - k;
  // The disc runs out under the ring's ink so the two fills meet without a seam.
  const R = ink;
  const disc: Pt[] = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * 2 * Math.PI;
    return [12 + R * Math.cos(a), 12 + R * Math.sin(a)] as const;
  });
  // The clipped outline as path data: straight runs on the box sides, true arcs where it follows the disc (an
  // edge between two neighbouring disc samples).
  const onDisc = ([x, y]: Pt): boolean => Math.abs(Math.hypot(x - 12, y - 12) - R) < 0.01;
  const arcEdge = (u: Pt, v: Pt): boolean => onDisc(u) && onDisc(v) && Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.5;
  const shape = (poly: readonly Pt[]): Element => {
    const n = poly.length;
    // Start where a straight edge ends, so every arc run is whole.
    const i0 = Math.max(0, poly.findIndex((q, i) => !arcEdge(poly[(i + n - 1) % n]!, q)));
    const pts = [...poly.slice(i0), ...poly.slice(0, i0)];
    const at = (q: Pt) => p(q[0], q[1]).join(' ');
    let d = `M${at(pts[0]!)}`;
    let i = 1;
    while (i <= n) {
      const q = pts[i % n]!;
      if (arcEdge(pts[i - 1]!, q)) {
        let j = i;
        while (j < n && arcEdge(pts[j]!, pts[(j + 1) % n]!)) j++;
        d += `A${s(R)} ${s(R)} 0 0 1 ${at(pts[j % n]!)}`;
        i = j + 1;
      } else {
        d += `L${at(q)}`;
        i++;
      }
    }
    return path(d + 'Z');
  };
  const rows = 4;
  const cw = ink / 2;
  const ch = (2 * ink) / rows;
  const cells: Element[] = [shape(clipToBox(disc, 12 - ink, 12 - hw, 12 - ink, 12 + ink))];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 2; c++) {
      if ((r + c) % 2 === 0) continue;
      const x0 = 12 + c * cw;
      const y0 = 12 - ink + r * ch;
      const poly = clipToBox(disc, x0 + hw, x0 + cw - hw, y0 + hw, y0 + ch - hw);
      if (poly.length > 2) cells.push(shape(poly));
    }
  }
  return inkFill(ctx, cells);
}

/**
 * Opacity: contrast's ring holding a disc that runs from solid (left half) into a checkerboard of transparent cells
 * (right half), the editor's picture of alpha. No solid.
 */
export default defineIcon({
  id: 'opacity',
  tier: 'standard',
  tags: ['transparency', 'alpha', 'fade', 'checker', 'translucent', 'blend'],
  category: 'design',
  parts: (ctx) => ({
    ring: part([circle(ctx.p(12, 12), ctx.s(RING) - ctx.hw)]),
    fill: part(fill(ctx)),
  }),
});
