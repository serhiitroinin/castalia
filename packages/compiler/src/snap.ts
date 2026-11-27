import { optical, pixelGrid, type PixelSize } from '@castalia/rulebook';
import { geometry as G, type Segment, type Subpath, type Vec } from '@castalia/dsl';
import type { WorkElement } from './types.js';

/**
 * Pixel snapping (hinting) for one UI pixel size, as in font hinting with IUP:
 * collect anchor coordinates per axis, snap each to the crisp grid (`optical.snap`), then move every
 * other point piecewise-linearly between the anchors either side of it. Arcs become cubics first.
 *
 * Anchors: horizontal / vertical lines, curve ends whose tangent is axis-aligned, the bounding-box
 * extremes of each subpath, and dot centres. Dots move rigidly so they stay round.
 *
 * The `off` slash (a 45° line in a part named `off`, whole or cut into collinear pieces) is pinned: it gives
 * no anchors and moves rigidly by its own rounding, never by the warp. Warping it moved one end by the
 * push-apart of an unrelated base anchor (2.75→21.75, slash off 45°) and bent cut pieces off one line.
 */
export function snapPass(els: WorkElement[], px: PixelSize): { x: Anchor[]; y: Anchor[] } {
  const sc = px / 24;
  const xs: number[] = [];
  const ys: number[] = [];
  const isDot = (e: WorkElement): boolean => e.source.kind === 'dot';
  const pinned = new Set(els.filter(isOffSlash));
  for (const e of els) {
    if (pinned.has(e)) continue;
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
  pinSlashes([...pinned], px);
  for (const e of els) {
    if (pinned.has(e)) continue;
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

/** A straight 45° stroke (or collinear 45° pieces) in the `off` part: the slash of every -off icon. */
function isOffSlash(e: WorkElement): boolean {
  if (e.part !== 'off' || e.source.kind === 'dot' || e.geometry.length === 0 || e.holes.length) return false;
  return e.geometry.every(
    (sp) =>
      !sp.closed &&
      sp.segments.every((s) => {
        if (s.type !== 'line') return false;
        const dx = s.p1[0] - s.p0[0];
        const dy = s.p1[1] - s.p0[1];
        return Math.abs(dx) > EPS && Math.abs(Math.abs(dx) - Math.abs(dy)) < 1e-3;
      }),
  );
}

/**
 * Move each part's pinned slashes rigidly, by the shift that puts the full slash's keyline end on the crisp grid,
 * so a piece left by a cut sits on the same line the whole slash would (e.g. mic-off's tail at 16). The full slash
 * runs corner to corner of the live area, from `padding + stroke / 2`. A slash on another 45° line falls back to
 * whichever of its extremes is nearer the grid (the other may be a cut end).
 */
function pinSlashes(els: readonly WorkElement[], px: PixelSize): void {
  const { step, offset } = optical.snap;
  const sc = px / 24;
  const crisp = (v: number): number => (Math.round((v * sc - offset) / step + 1e-9) * step + offset) / sc;
  const g = pixelGrid(px);
  const a = g.padding + g.stroke / 2;
  const onDiagonal = (q: Vec): boolean => Math.abs(q[0] - q[1]) < 1e-3;
  const onKeyDiagonal = (e: WorkElement): boolean =>
    e.geometry.every((sp) => sp.segments.every((sg) => sg.type === 'line' && onDiagonal(sg.p0) && onDiagonal(sg.p1)));
  const nearer = (lo: number, hi: number): number => {
    const [dl, dh] = [crisp(lo) - lo, crisp(hi) - hi];
    return Math.abs(dh) < Math.abs(dl) - EPS ? dh : dl;
  };
  for (const part of new Set(els.map((e) => e.part))) {
    const pe = els.filter((e) => e.part === part);
    const b = G.subpathBounds(pe.flatMap((e) => e.geometry));
    const d: Vec = pe.every(onKeyDiagonal)
      ? [crisp(a) - a, crisp(a) - a]
      : [nearer(b.minX, b.maxX), nearer(b.minY, b.maxY)];
    for (const e of pe) e.geometry = e.geometry.map((sp) => translate(sp, d));
  }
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
