/**
 * Minimal exact-ish 2D path geometry: lines, circular arcs and cubic Béziers.
 * Everything the compiler needs: length, sampling, slicing by arc length, bounds, SVG `d` output.
 */

export type Vec = readonly [number, number];

export type Segment =
  | { readonly type: 'line'; readonly p0: Vec; readonly p1: Vec }
  /** Circular arc. Angles in radians, y-down: increasing angle runs clockwise on screen. */
  | { readonly type: 'arc'; readonly c: Vec; readonly r: number; readonly a0: number; readonly a1: number }
  | { readonly type: 'cubic'; readonly p0: Vec; readonly p1: Vec; readonly p2: Vec; readonly p3: Vec };

export interface Subpath {
  readonly segments: readonly Segment[];
  readonly closed: boolean;
}

export const EPS = 1e-6;

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1];
export const cross = (a: Vec, b: Vec): number => a[0] * b[1] - a[1] * b[0];
export const len = (a: Vec): number => Math.hypot(a[0], a[1]);
export const dist = (a: Vec, b: Vec): number => len(sub(a, b));
export const norm = (a: Vec): Vec => {
  const l = len(a);
  return l < EPS ? [0, 0] : [a[0] / l, a[1] / l];
};
export const lerp = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const polar = (c: Vec, r: number, a: number): Vec => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];

// ---------------------------------------------------------------------------
// Segment primitives
// ---------------------------------------------------------------------------

export function segPoint(s: Segment, t: number): Vec {
  switch (s.type) {
    case 'line':
      return lerp(s.p0, s.p1, t);
    case 'arc':
      return polar(s.c, s.r, s.a0 + (s.a1 - s.a0) * t);
    case 'cubic': {
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      return [
        a * s.p0[0] + b * s.p1[0] + c * s.p2[0] + d * s.p3[0],
        a * s.p0[1] + b * s.p1[1] + c * s.p2[1] + d * s.p3[1],
      ];
    }
  }
}

export const segStart = (s: Segment): Vec => segPoint(s, 0);
export const segEnd = (s: Segment): Vec => segPoint(s, 1);

/** Unit tangent at t. */
export function segTangent(s: Segment, t: number): Vec {
  switch (s.type) {
    case 'line':
      return norm(sub(s.p1, s.p0));
    case 'arc': {
      const a = s.a0 + (s.a1 - s.a0) * t;
      const dir = s.a1 >= s.a0 ? 1 : -1;
      return [-Math.sin(a) * dir, Math.cos(a) * dir];
    }
    case 'cubic': {
      const h = 1e-4;
      const t0 = Math.max(0, t - h);
      const t1 = Math.min(1, t + h);
      return norm(sub(segPoint(s, t1), segPoint(s, t0)));
    }
  }
}

const CUBIC_STEPS = 64;

/** Cumulative arc-length table for a cubic (CUBIC_STEPS + 1 entries). */
function cubicTable(s: Segment & { type: 'cubic' }): number[] {
  const table = [0];
  let prev = s.p0;
  let acc = 0;
  for (let i = 1; i <= CUBIC_STEPS; i++) {
    const p = segPoint(s, i / CUBIC_STEPS);
    acc += dist(prev, p);
    table.push(acc);
    prev = p;
  }
  return table;
}

export function segLength(s: Segment): number {
  switch (s.type) {
    case 'line':
      return dist(s.p0, s.p1);
    case 'arc':
      return Math.abs(s.a1 - s.a0) * s.r;
    case 'cubic':
      return cubicTable(s)[CUBIC_STEPS] ?? 0;
  }
}

/** Parameter t at arc length `d` from the segment start. */
export function segParamAt(s: Segment, d: number): number {
  const L = segLength(s);
  if (L < EPS) return 0;
  if (s.type !== 'cubic') return Math.min(1, Math.max(0, d / L));
  const table = cubicTable(s);
  if (d <= 0) return 0;
  if (d >= L) return 1;
  let i = 1;
  while (i < table.length && (table[i] ?? 0) < d) i++;
  const lo = table[i - 1] ?? 0;
  const hi = table[i] ?? L;
  const f = hi - lo < EPS ? 0 : (d - lo) / (hi - lo);
  return (i - 1 + f) / CUBIC_STEPS;
}

/** The part of a segment between parameters t0 < t1. */
export function segSlice(s: Segment, t0: number, t1: number): Segment {
  switch (s.type) {
    case 'line':
      return { type: 'line', p0: lerp(s.p0, s.p1, t0), p1: lerp(s.p0, s.p1, t1) };
    case 'arc':
      return { type: 'arc', c: s.c, r: s.r, a0: s.a0 + (s.a1 - s.a0) * t0, a1: s.a0 + (s.a1 - s.a0) * t1 };
    case 'cubic': {
      const right = splitCubic(s, t0)[1];
      const t = t0 >= 1 ? 0 : (t1 - t0) / (1 - t0);
      return splitCubic(right, t)[0];
    }
  }
}

type Cubic = Segment & { type: 'cubic' };

function splitCubic(s: Cubic, t: number): [Cubic, Cubic] {
  const p01 = lerp(s.p0, s.p1, t);
  const p12 = lerp(s.p1, s.p2, t);
  const p23 = lerp(s.p2, s.p3, t);
  const a = lerp(p01, p12, t);
  const b = lerp(p12, p23, t);
  const m = lerp(a, b, t);
  return [
    { type: 'cubic', p0: s.p0, p1: p01, p2: a, p3: m },
    { type: 'cubic', p0: m, p1: b, p2: p23, p3: s.p3 },
  ];
}

export function segReverse(s: Segment): Segment {
  switch (s.type) {
    case 'line':
      return { type: 'line', p0: s.p1, p1: s.p0 };
    case 'arc':
      return { type: 'arc', c: s.c, r: s.r, a0: s.a1, a1: s.a0 };
    case 'cubic':
      return { type: 'cubic', p0: s.p3, p1: s.p2, p2: s.p1, p3: s.p0 };
  }
}

/** Sample points along a segment (inclusive of both ends). */
export function segSamples(s: Segment, n = 24): Vec[] {
  if (s.type === 'line') return [s.p0, s.p1];
  const out: Vec[] = [];
  for (let i = 0; i <= n; i++) out.push(segPoint(s, i / n));
  return out;
}

// ---------------------------------------------------------------------------
// Subpaths
// ---------------------------------------------------------------------------

export function subpathLength(sp: Subpath): number {
  return sp.segments.reduce((acc, s) => acc + segLength(s), 0);
}

export function subpathStart(sp: Subpath): Vec {
  const first = sp.segments[0];
  if (!first) throw new Error('empty subpath');
  return segStart(first);
}

export function subpathEnd(sp: Subpath): Vec {
  const last = sp.segments[sp.segments.length - 1];
  if (!last) throw new Error('empty subpath');
  return segEnd(last);
}

export function reverseSubpath(sp: Subpath): Subpath {
  return { closed: sp.closed, segments: [...sp.segments].reverse().map(segReverse) };
}

/** Point at arc length d along the subpath. */
export function subpathPointAt(sp: Subpath, d: number): Vec {
  let acc = 0;
  for (const s of sp.segments) {
    const L = segLength(s);
    if (d <= acc + L) return segPoint(s, segParamAt(s, d - acc));
    acc += L;
  }
  return subpathEnd(sp);
}

/** Open subpath covering arc length [d0, d1] (0 <= d0 < d1 <= total). */
export function sliceSubpath(sp: Subpath, d0: number, d1: number): Subpath {
  const out: Segment[] = [];
  let acc = 0;
  for (const s of sp.segments) {
    const L = segLength(s);
    const s0 = acc;
    const s1 = acc + L;
    acc = s1;
    if (s1 <= d0 + EPS || s0 >= d1 - EPS || L < EPS) continue;
    const t0 = d0 > s0 ? segParamAt(s, d0 - s0) : 0;
    const t1 = d1 < s1 ? segParamAt(s, d1 - s0) : 1;
    out.push(t0 === 0 && t1 === 1 ? s : segSlice(s, t0, t1));
  }
  return { closed: false, segments: out };
}

/**
 * Remove arc-length intervals from a subpath. Intervals may extend past the ends;
 * on closed subpaths they wrap around. Returns the remaining open pieces.
 */
export function removeIntervals(sp: Subpath, intervals: readonly (readonly [number, number])[]): Subpath[] {
  const total = subpathLength(sp);
  if (intervals.length === 0) return [sp];
  // Normalise into [0, total], splitting wrapping intervals on closed paths.
  const cuts: [number, number][] = [];
  for (const [a, b] of intervals) {
    if (sp.closed) {
      if (b - a >= total) return [];
      const a2 = ((a % total) + total) % total;
      const b2 = a2 + (b - a);
      if (b2 > total) {
        cuts.push([a2, total], [0, b2 - total]);
      } else cuts.push([a2, b2]);
    } else cuts.push([Math.max(0, a), Math.min(total, b)]);
  }
  cuts.sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const c of cuts) {
    const last = merged[merged.length - 1];
    if (last && c[0] <= last[1] + EPS) last[1] = Math.max(last[1], c[1]);
    else merged.push([c[0], c[1]]);
  }
  // Keep the complements.
  const keep: [number, number][] = [];
  let cursor = 0;
  for (const [a, b] of merged) {
    if (a > cursor + EPS) keep.push([cursor, a]);
    cursor = Math.max(cursor, b);
  }
  if (cursor < total - EPS) keep.push([cursor, total]);
  if (sp.closed && keep.length >= 2) {
    const first = keep[0];
    const last = keep[keep.length - 1];
    if (first && last && first[0] < EPS && last[1] > total - EPS) {
      // Join the piece that wraps through the start point.
      const wrapped: Subpath = {
        closed: false,
        segments: [...sliceSubpath(sp, last[0], total).segments, ...sliceSubpath(sp, 0, first[1]).segments],
      };
      return [wrapped, ...keep.slice(1, -1).map(([a, b]) => sliceSubpath(sp, a, b))];
    }
  }
  return keep.filter(([a, b]) => b - a > EPS).map(([a, b]) => sliceSubpath(sp, a, b));
}

/** Arc-length position of the point on the subpath nearest to p. */
export function nearestOnSubpath(sp: Subpath, p: Vec): { d: number; distance: number } {
  let best = { d: 0, distance: Infinity };
  let acc = 0;
  for (const s of sp.segments) {
    const L = segLength(s);
    if (s.type === 'line') {
      const v = sub(s.p1, s.p0);
      const t = L < EPS ? 0 : Math.min(1, Math.max(0, dot(sub(p, s.p0), v) / (L * L)));
      const q = lerp(s.p0, s.p1, t);
      const dd = dist(p, q);
      if (dd < best.distance) best = { d: acc + t * L, distance: dd };
    } else {
      const n = 128;
      for (let i = 0; i <= n; i++) {
        const d = (i / n) * L;
        const q = segPoint(s, segParamAt(s, d));
        const dd = dist(p, q);
        if (dd < best.distance) best = { d: acc + d, distance: dd };
      }
    }
    acc += L;
  }
  return best;
}

/**
 * Arc-length intervals where the subpath is inside a region.
 * Samples every `step` units and refines boundaries by bisection.
 */
export function insideIntervals(sp: Subpath, inside: (p: Vec) => boolean, step = 0.05): [number, number][] {
  const total = subpathLength(sp);
  const n = Math.max(2, Math.ceil(total / step));
  const at = (i: number): number => (i / n) * total;
  const refine = (lo: number, hi: number, loInside: boolean): number => {
    for (let k = 0; k < 30; k++) {
      const mid = (lo + hi) / 2;
      if (inside(subpathPointAt(sp, mid)) === loInside) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const out: [number, number][] = [];
  let prevInside = inside(subpathPointAt(sp, 0));
  let start = prevInside ? 0 : -1;
  for (let i = 1; i <= n; i++) {
    const cur = inside(subpathPointAt(sp, at(i)));
    if (cur !== prevInside) {
      const edge = refine(at(i - 1), at(i), prevInside);
      if (cur) start = edge;
      else {
        out.push([start, edge]);
        start = -1;
      }
    }
    prevInside = cur;
  }
  if (start >= 0) out.push([start, total]);
  return out;
}

/** Signed area (shoelace over samples). Positive = clockwise on screen (y-down). */
export function signedArea(sp: Subpath): number {
  const pts = sp.segments.flatMap((s) => segSamples(s, 16).slice(0, -1));
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    if (p && q) a += cross(p, q);
  }
  return a / 2;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function emptyBounds(): Bounds {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

export function extendBounds(b: Bounds, p: Vec, pad = 0): Bounds {
  b.minX = Math.min(b.minX, p[0] - pad);
  b.minY = Math.min(b.minY, p[1] - pad);
  b.maxX = Math.max(b.maxX, p[0] + pad);
  b.maxY = Math.max(b.maxY, p[1] + pad);
  return b;
}

/** Centreline bounds of subpaths (sampled curves, exact lines). */
export function subpathBounds(sps: readonly Subpath[], pad = 0, into: Bounds = emptyBounds()): Bounds {
  for (const sp of sps) for (const s of sp.segments) for (const p of segSamples(s, 48)) extendBounds(into, p, pad);
  return into;
}

// ---------------------------------------------------------------------------
// SVG output
// ---------------------------------------------------------------------------

export function fmt(n: number): string {
  const r = Math.round(n * 1000) / 1000;
  return Object.is(r, -0) ? '0' : String(r);
}

const fp = (p: Vec): string => `${fmt(p[0])} ${fmt(p[1])}`;

function arcCommands(s: Segment & { type: 'arc' }): string[] {
  const sweepTotal = s.a1 - s.a0;
  // An SVG arc command can't draw >= 360°; split into chunks of at most 180°.
  const pieces = Math.max(1, Math.ceil(Math.abs(sweepTotal) / Math.PI - 1e-9));
  const out: string[] = [];
  for (let i = 1; i <= pieces; i++) {
    const a = s.a0 + (sweepTotal * i) / pieces;
    const delta = sweepTotal / pieces;
    const large = Math.abs(delta) > Math.PI + 1e-9 ? 1 : 0;
    const sweep = delta > 0 ? 1 : 0;
    out.push(`A${fmt(s.r)} ${fmt(s.r)} 0 ${large} ${sweep} ${fp(polar(s.c, s.r, a))}`);
  }
  return out;
}

export function subpathToD(sp: Subpath): string {
  if (sp.segments.length === 0) return '';
  const parts: string[] = [`M${fp(subpathStart(sp))}`];
  for (const s of sp.segments) {
    switch (s.type) {
      case 'line':
        parts.push(`L${fp(s.p1)}`);
        break;
      case 'arc':
        parts.push(...arcCommands(s));
        break;
      case 'cubic':
        parts.push(`C${fp(s.p1)} ${fp(s.p2)} ${fp(s.p3)}`);
        break;
    }
  }
  if (sp.closed) parts.push('Z');
  return parts.join('');
}

export function subpathsToD(sps: readonly Subpath[]): string {
  return sps.map(subpathToD).join('');
}

// ---------------------------------------------------------------------------
// Transforms
// ---------------------------------------------------------------------------

/** Rotate a subpath by `rad` (clockwise on screen) about `c`. Arcs stay arcs. */
export function rotateSubpath(sp: Subpath, rad: number, c: Vec): Subpath {
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const R = (p: Vec): Vec => {
    const d = sub(p, c);
    return [c[0] + d[0] * cos - d[1] * sin, c[1] + d[0] * sin + d[1] * cos];
  };
  const segments = sp.segments.map((s): Segment => {
    switch (s.type) {
      case 'line':
        return { type: 'line', p0: R(s.p0), p1: R(s.p1) };
      case 'arc':
        return { type: 'arc', c: R(s.c), r: s.r, a0: s.a0 + rad, a1: s.a1 + rad };
      case 'cubic':
        return { type: 'cubic', p0: R(s.p0), p1: R(s.p1), p2: R(s.p2), p3: R(s.p3) };
    }
  });
  return { closed: sp.closed, segments };
}

/** Scale a subpath uniformly about the origin. Arcs stay arcs. */
export function scaleSubpath(sp: Subpath, k: number): Subpath {
  if (k === 1) return sp;
  const S = (p: Vec): Vec => [p[0] * k, p[1] * k];
  const segments = sp.segments.map((s): Segment => {
    switch (s.type) {
      case 'line':
        return { type: 'line', p0: S(s.p0), p1: S(s.p1) };
      case 'arc':
        return { type: 'arc', c: S(s.c), r: s.r * k, a0: s.a0, a1: s.a1 };
      case 'cubic':
        return { type: 'cubic', p0: S(s.p0), p1: S(s.p1), p2: S(s.p2), p3: S(s.p3) };
    }
  });
  return { closed: sp.closed, segments };
}

/** A circular arc as cubics, one per ≤ 90° (max radial error ≈ 0.03% of r). */
export function arcToCubics(s: Segment & { type: 'arc' }): Segment[] {
  const sweep = s.a1 - s.a0;
  const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9));
  const d = sweep / n;
  const k = (4 / 3) * Math.tan(d / 4) * s.r;
  const out: Segment[] = [];
  for (let i = 0; i < n; i++) {
    const a = s.a0 + d * i;
    const b = a + d;
    const p0 = polar(s.c, s.r, a);
    const p3 = polar(s.c, s.r, b);
    const p1: Vec = [p0[0] - k * Math.sin(a), p0[1] + k * Math.cos(a)];
    const p2: Vec = [p3[0] + k * Math.sin(b), p3[1] - k * Math.cos(b)];
    out.push({ type: 'cubic', p0, p1, p2, p3 });
  }
  return out;
}

/** Map every point of a cubic/line subpath (arcs are converted to cubics first). */
export function mapSubpath(sp: Subpath, f: (p: Vec) => Vec): Subpath {
  const segments = sp.segments.flatMap((s): Segment[] => {
    if (s.type === 'arc') return arcToCubics(s).map((c) => mapSeg(c, f));
    return [mapSeg(s, f)];
  });
  return { closed: sp.closed, segments };
}

function mapSeg(s: Segment, f: (p: Vec) => Vec): Segment {
  switch (s.type) {
    case 'line':
      return { type: 'line', p0: f(s.p0), p1: f(s.p1) };
    case 'cubic':
      return { type: 'cubic', p0: f(s.p0), p1: f(s.p1), p2: f(s.p2), p3: f(s.p3) };
    case 'arc':
      throw new Error('mapSeg: convert arcs first');
  }
}
