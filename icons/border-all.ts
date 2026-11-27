import { defineIcon, line, part, path, polygon, polyline, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** A rule of the cell grid: the four outer edges, and the middle horizontal (`h`) and vertical (`v`) dividers. */
export type BorderEdge = 'top' | 'bottom' | 'left' | 'right' | 'h' | 'v';

/**
 * The cell grid (UI units, centrelines): square.ts's box, 3–21, split by a middle horizontal and vertical rule
 * at 12 into four cells. Rules not picked are a dotted lattice: zero-length round dots every 4.5 along each
 * rule (at 3, 7.5, 12, 16.5, 21), an ink gap of one stroke at 16 and two at 24, so the picked rules read
 * solid against a light grid. Dots under a solid rule are dropped.
 */
export const GRID = { lo: 3, mid: 12, hi: 21, pitch: 4.5 } as const;

const { lo, mid, hi, pitch } = GRID;
const TICKS = [lo, lo + pitch, mid, hi - pitch, hi];

/** Each rule's ends. The outer edges run clockwise from the top-left corner. */
const RULE: Record<BorderEdge, [Vec, Vec]> = {
  top: [[lo, lo], [hi, lo]],
  right: [[hi, lo], [hi, hi]],
  bottom: [[hi, hi], [lo, hi]],
  left: [[lo, hi], [lo, lo]],
  h: [[lo, mid], [hi, mid]],
  v: [[mid, lo], [mid, hi]],
};
const RING: BorderEdge[] = ['top', 'right', 'bottom', 'left'];

const onRule = ([x, y]: Vec, [[x0, y0], [x1, y1]]: [Vec, Vec]) =>
  x0 === x1 ? x === x0 && y >= Math.min(y0, y1) && y <= Math.max(y0, y1) : y === y0 && x >= Math.min(x0, x1) && x <= Math.max(x0, x1);

/**
 * The bordered cell grid. Solid outer edges that meet turn their shared corner as square.ts's squircle (reach
 * 5); all four make the box itself. The middle rules run edge to edge and meet the frame in T-joints.
 */
export function borderGrid(ctx: Ctx, solid: ReadonlySet<BorderEdge>): Element[] {
  const { p, s, r } = ctx;
  const els: Element[] = [];
  if (RING.every((e) => solid.has(e))) {
    els.push(polygon(RING.map((e) => [...p(...RULE[e][0]), r.outer] as [number, number, number])));
  } else {
    // Each run of consecutive solid outer edges, from an edge whose predecessor is not solid.
    RING.forEach((e, i) => {
      if (!solid.has(e) || solid.has(RING[(i + 3) % 4]!)) return;
      const pts: ([number, number] | [number, number, number])[] = [[...p(...RULE[e][0])] as [number, number]];
      let j = i;
      while (solid.has(RING[(j + 1) % 4]!)) {
        pts.push([...p(...RULE[RING[j]!][1]), r.outer]);
        j = (j + 1) % 4;
      }
      pts.push([...p(...RULE[RING[j]!][1])] as [number, number]);
      els.push(pts.length === 2 ? line(pts[0] as Vec, pts[1] as Vec) : polyline(pts));
    });
  }
  for (const e of ['h', 'v'] as const) if (solid.has(e)) els.push(line(p(...RULE[e][0]), p(...RULE[e][1])));

  const seen = new Set<string>();
  const dots: Vec[] = [];
  for (const e of [...RING, 'h', 'v'] as BorderEdge[]) {
    if (solid.has(e)) continue;
    const [[x0, y0], [x1, y1]] = RULE[e];
    for (const t of TICKS) {
      const pt: Vec = x0 === x1 ? [x0, t] : [t, y0];
      const key = pt.join();
      if (seen.has(key) || [...solid].some((sv) => onRule(pt, RULE[sv]))) continue;
      seen.add(key);
      dots.push(pt);
    }
  }
  if (dots.length) els.push(path(transformPath(dots.map(([x, y]) => `M${x} ${y}h0`).join(''), { scale: s(1) })));
  return els;
}

/** The parts every border icon returns: the grid as one part. */
export const borderParts = (ctx: Ctx, ...solid: BorderEdge[]) => ({ grid: part(borderGrid(ctx, new Set(solid))) });

/** Border-all: the cell grid with every rule solid, square.ts's box quartered by a cross. No solid. */
export default defineIcon({
  id: 'border-all',
  tier: 'standard',
  tags: ['borders', 'table', 'cells', 'grid', 'spreadsheet', 'format'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'top', 'right', 'bottom', 'left', 'h', 'v'),
});
