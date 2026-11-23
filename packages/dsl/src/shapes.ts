import type { GridTokens } from '@castalia/rulebook';
import type { Element, ShapeElement, Vertex } from './elements.js';
import { add, dist, EPS, mul, norm, sub, type Segment, type Subpath, type Vec } from './geometry.js';
import { parsePath } from './path-parser.js';

const rad = (deg: number): number => (deg * Math.PI) / 180;

interface Fillet {
  /** Tangent point on the incoming edge. */
  readonly t1: Vec;
  /** Tangent point on the outgoing edge. */
  readonly t2: Vec;
  readonly arc: Segment | null;
}

/** Fillet a corner at v between prev and next with radius r (clamped to half the shorter edge). */
export function fillet(prev: Vec, v: Vec, next: Vec, r: number): Fillet {
  const pv: Vec = [v[0], v[1]];
  if (r <= EPS) return { t1: pv, t2: pv, arc: null };
  const u1 = norm(sub(prev, v));
  const u2 = norm(sub(next, v));
  const cosT = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]));
  const theta = Math.acos(cosT);
  if (theta < EPS || Math.PI - theta < 1e-4) return { t1: pv, t2: pv, arc: null };
  let d = r / Math.tan(theta / 2);
  const maxD = Math.min(dist(prev, v), dist(next, v)) / 2;
  d = Math.min(d, maxD);
  const rr = d * Math.tan(theta / 2);
  const t1 = add(v, mul(u1, d));
  const t2 = add(v, mul(u2, d));
  const bis = norm(add(u1, u2));
  const c = add(v, mul(bis, rr / Math.sin(theta / 2)));
  const a0 = Math.atan2(t1[1] - c[1], t1[0] - c[0]);
  let delta = Math.atan2(t2[1] - c[1], t2[0] - c[0]) - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  return { t1, t2, arc: { type: 'arc', c, r: rr, a0, a1: a0 + delta } };
}

function shapeSubpath(el: ShapeElement): Subpath {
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
      const f = fillet(P(vs[i - 1]!), P(v), P(vs[i + 1]!), v.r);
      if (dist(cur, f.t1) > EPS) segs.push({ type: 'line', p0: cur, p1: f.t1 });
      if (f.arc) segs.push(f.arc);
      cur = f.t2;
    }
    return { closed: false, segments: segs };
  }
  const fillets = vs.map((v, i) => fillet(P(vs[(i - 1 + n) % n]!), P(v), P(vs[(i + 1) % n]!), v.r));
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
      return [shapeSubpath(el)];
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
