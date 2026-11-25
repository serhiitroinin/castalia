import { squircle, type GridTokens } from '@castalia/rulebook';
import type { Element, ShapeElement, Vertex } from './elements.js';
import { add, dist, EPS, mul, norm, sub, type Segment, type Subpath, type Vec } from './geometry.js';
import { parsePath } from './path-parser.js';

const rad = (deg: number): number => (deg * Math.PI) / 180;

interface Fillet {
  /** Tangent point on the incoming edge. */
  readonly t1: Vec;
  /** Tangent point on the outgoing edge. */
  readonly t2: Vec;
  /** The squircle corner curve (a cubic); null for a sharp corner. */
  readonly arc: Segment | null;
}

/**
 * Squircle corner at v: the curve starts `reach` along each edge (each side clamped to
 * `squircle.fit` of its edge) and both handles run `squircle.handle` of the way to the vertex.
 */
export function squircleCorner(prev: Vec, v: Vec, next: Vec, reach: number): Fillet {
  const pv: Vec = [v[0], v[1]];
  if (reach <= EPS) return { t1: pv, t2: pv, arc: null };
  const toward = (q: Vec): Vec => add(v, mul(norm(sub(q, v)), Math.min(reach, dist(q, v) * squircle.fit)));
  const t1 = toward(prev);
  const t2 = toward(next);
  const K = squircle.handle;
  const seg: Segment = { type: 'cubic', p0: t1, p1: add(t1, mul(sub(v, t1), K)), p2: add(t2, mul(sub(v, t2), K)), p3: t2 };
  return { t1, t2, arc: seg };
}

function shapeSubpath(el: ShapeElement, grid: GridTokens): Subpath {
  const vs = el.vertices;
  const n = vs.length;
  const P = (v: Vertex): Vec => [v.x, v.y];
  const segs: Segment[] = [];
  if (!el.closed) {
    let cur = P(vs[0]!);
    for (let i = 1; i < n; i++) {
      const v = vs[i]!;
      if (i === n - 1) {
        segs.push({ type: 'line', p0: cur, p1: P(v) });
        break;
      }
      const f = squircleCorner(P(vs[i - 1]!), P(v), P(vs[i + 1]!), v.r);
      if (dist(cur, f.t1) > EPS) segs.push({ type: 'line', p0: cur, p1: f.t1 });
      if (f.arc) segs.push(f.arc);
      cur = f.t2;
    }
    return { closed: false, segments: segs };
  }
  const fillets = vs.map((v, i) => squircleCorner(P(vs[(i - 1 + n) % n]!), P(v), P(vs[(i + 1) % n]!), v.r));
  // Start right after vertex 0's fillet so the closing join is smooth when vertex 0 is rounded.
  for (let k = 0; k < n; k++) {
    const from = fillets[k]!.t2;
    const nextIdx = (k + 1) % n;
    const nf = fillets[nextIdx]!;
    if (dist(from, nf.t1) > EPS) segs.push({ type: 'line', p0: from, p1: nf.t1 });
    if (nf.arc) segs.push(nf.arc);
  }
  return { closed: true, segments: segs };
}

/** Circle as a single closed arc starting at 12 o'clock, clockwise. */
export function circleSubpath(c: Vec, r: number): Subpath {
  return { closed: true, segments: [{ type: 'arc', c, r, a0: -Math.PI / 2, a1: (3 * Math.PI) / 2 }] };
}

/** Geometry (centrelines) of an element in grid units. Badges have no geometry of their own. */
export function elementGeometry(el: Element, grid: GridTokens): Subpath[] {
  switch (el.kind) {
    case 'line':
      return [{ closed: false, segments: [{ type: 'line', p0: el.a, p1: el.b }] }];
    case 'shape':
      return [shapeSubpath(el, grid)];
    case 'arc':
      return [{ closed: false, segments: [{ type: 'arc', c: el.c, r: el.r, a0: rad(el.start), a1: rad(el.end) }] }];
    case 'circle':
      return [circleSubpath(el.c, el.r)];
    case 'dot':
      return [circleSubpath(el.c, el.r ?? grid.dot)];
    case 'path':
      return parsePath(el.d);
    case 'badge':
      return [];
  }
}
