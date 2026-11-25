import { optical, type PixelSize } from '@castalia/rulebook';
import { geometry as G, type Segment, type Subpath, type Vec } from '@castalia/dsl';
import type { WorkElement } from './types.js';

/**
 * Pixel snapping (hinting) for one UI pixel size, as in font hinting with IUP:
 * collect anchor coordinates per axis, snap each to the crisp grid (`optical.snap`), then move every
 * other point piecewise-linearly between the anchors either side of it. Arcs become cubics first.
 *
 * Anchors: horizontal / vertical lines, curve ends whose tangent is axis-aligned, the bounding-box
 * extremes of each subpath, and dot centres. Dots move rigidly so they stay round.
 */
export function snapPass(els: WorkElement[], px: PixelSize): { x: Anchor[]; y: Anchor[] } {
  const sc = px / 24;
  const xs: number[] = [];
  const ys: number[] = [];
  const isDot = (e: WorkElement): boolean => e.source.kind === 'dot';
  for (const e of els) {
    if (isDot(e)) {
      const c = dotCentre(e);
      xs.push(c[0]);
      ys.push(c[1]);
      continue;
    }
    e.geometry = e.geometry.map((sp) => G.mapSubpath(sp, (p) => p));
    e.holes = e.holes.map((sp) => G.mapSubpath(sp, (p) => p));
    for (const sp of [...e.geometry, ...e.holes]) anchorsOf(sp, xs, ys);
  }
  const AX = plan(xs, sc);
  const AY = plan(ys, sc);
  const W = (p: Vec): Vec => [warp(p[0], AX), warp(p[1], AY)];
  for (const e of els) {
    if (isDot(e)) {
      const c = dotCentre(e);
      const d = G.sub(W(c), c);
      e.geometry = e.geometry.map((sp) => translate(sp, d));
      continue;
    }
    e.geometry = e.geometry.map((sp) => G.mapSubpath(sp, W));
    e.holes = e.holes.map((sp) => G.mapSubpath(sp, W));
  }
  return { x: AX, y: AY };
}

/** An anchor: its authored coordinate and where it snapped to (grid units). */
export interface Anchor {
  readonly from: number;
  readonly to: number;
}

const EPS = 1e-6;

function dotCentre(e: WorkElement): Vec {
  const seg = e.geometry[0]?.segments[0];
  if (seg?.type === 'arc') return seg.c;
  if (e.source.kind === 'dot') return e.source.c;
  throw new Error('snap: dot without a centre');
}

function translate(sp: Subpath, d: Vec): Subpath {
  const T = (p: Vec): Vec => G.add(p, d);
  return {
    closed: sp.closed,
    segments: sp.segments.map((s): Segment => {
      switch (s.type) {
        case 'line':
          return { type: 'line', p0: T(s.p0), p1: T(s.p1) };
        case 'arc':
          return { ...s, c: T(s.c) };
        case 'cubic':
          return { type: 'cubic', p0: T(s.p0), p1: T(s.p1), p2: T(s.p2), p3: T(s.p3) };
      }
    }),
  };
}

function anchorsOf(sp: Subpath, xs: number[], ys: number[]): void {
  const pts: Vec[] = [];
  for (const s of sp.segments) {
    if (s.type === 'line') {
      const [a, b] = [s.p0, s.p1];
      if (Math.abs(a[1] - b[1]) < EPS) ys.push(a[1]);
      if (Math.abs(a[0] - b[0]) < EPS) xs.push(a[0]);
    } else if (s.type === 'cubic') {
      for (const [a, b] of [
        [s.p0, s.p1],
        [s.p3, s.p2],
      ] as const) {
        if (Math.abs(a[1] - b[1]) < EPS && Math.abs(a[0] - b[0]) > EPS) ys.push(a[1]);
        if (Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) > EPS) xs.push(a[0]);
      }
    }
    pts.push(...G.segSamples(s, 16));
  }
  if (pts.length === 0) return;
  xs.push(Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])));
  ys.push(Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1])));
}

/** Cluster anchor values and snap each cluster to the crisp grid; equal targets are pushed apart. */
export function plan(vals: readonly number[], sc: number): Anchor[] {
  const { step, offset, cluster } = optical.snap;
  const sorted = [...new Set(vals.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
  const groups: number[][] = [];
  for (const v of sorted) {
    const g = groups[groups.length - 1];
    if (g && v - g[g.length - 1]! < cluster) g.push(v);
    else groups.push([v]);
  }
  const out: Anchor[] = [];
  let last = -Infinity;
  for (const g of groups) {
    const c = g.reduce((a, b) => a + b, 0) / g.length;
    let t = Math.round((c * sc - offset) / step + 1e-9) * step + offset;
    if (t <= last) t = last + step; // distinct strokes never merge
    last = t;
    out.push({ from: c, to: t / sc });
  }
  return out;
}

/** Piecewise-linear interpolation between anchors; outside them, shift with the nearest one. */
export function warp(v: number, A: readonly Anchor[]): number {
  if (A.length === 0) return v;
  const first = A[0]!;
  const lastA = A[A.length - 1]!;
  if (v <= first.from) return v + first.to - first.from;
  if (v >= lastA.from) return v + lastA.to - lastA.from;
  let i = 1;
  while (A[i]!.from < v) i++;
  const a = A[i - 1]!;
  const b = A[i]!;
  return a.to + ((v - a.from) * (b.to - a.to)) / (b.from - a.from);
}
