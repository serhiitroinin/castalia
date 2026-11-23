import { optical } from '@castalia/rulebook';
import { geometry as G, type Subpath, type Vec } from '@castalia/dsl';
import type { CompiledIcon } from '@castalia/compiler';
import type { Issue } from './rules.js';

export interface InkCoverage {
  /** Inked share of the whole canvas (0..1). Resolution-independent ink density. */
  readonly density: number;
  /** Ink bounding box in grid units. */
  readonly bbox: { readonly minX: number; readonly minY: number; readonly maxX: number; readonly maxY: number };
  /** Ink bbox area / live area² (how much of the live area the glyph spans). */
  readonly footprint: number;
}

function polylineOf(sp: Subpath): Vec[] {
  const pts: Vec[] = [];
  for (const s of sp.segments) {
    const n = s.type === 'line' ? 1 : Math.max(8, Math.ceil(G.segLength(s) / 0.25));
    const samples = s.type === 'line' ? [s.p0, s.p1] : G.segSamples(s, n);
    for (const p of samples) {
      const last = pts[pts.length - 1];
      if (!last || G.dist(last, p) > 1e-9) pts.push(p);
    }
  }
  return pts;
}

/** Even-odd point-in-polygon over several closed polylines. */
function insideEvenOdd(polys: readonly Vec[][], x: number, y: number): boolean {
  let inside = false;
  for (const poly of polys) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i]!;
      const b = poly[j]!;
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
  }
  return inside;
}

/**
 * Geometric ink coverage of a compiled icon, sampled on a `res`-unit grid: a sample is ink when it
 * lies within half a stroke of a stroked subpath (round caps/joins) or inside a filled region.
 * Matches the rasteriser's alpha sum to ~1% without needing one.
 */
export function inkCoverage(c: CompiledIcon, res = 0.1): InkCoverage {
  const n = Math.round(c.grid.viewBox / res);
  const ink = new Uint8Array(n * n);
  const mark = (x: number, y: number): void => {
    ink[y * n + x] = 1;
  };
  for (const part of c.parts) {
    for (const el of part.elements) {
      const hw = el.strokeWidth / 2;
      const polys = el.subpaths.map(polylineOf);
      if (el.filled || el.kind === 'dot') {
        const holes = el.holes.map(polylineOf);
        const all = [...polys, ...holes];
        const b = G.subpathBounds(el.subpaths);
        for (let yi = Math.max(0, Math.floor(b.minY / res)); yi < Math.min(n, Math.ceil(b.maxY / res)); yi++) {
          for (let xi = Math.max(0, Math.floor(b.minX / res)); xi < Math.min(n, Math.ceil(b.maxX / res)); xi++) {
            if (insideEvenOdd(all, (xi + 0.5) * res, (yi + 0.5) * res)) mark(xi, yi);
          }
        }
      }
      if (el.kind === 'dot' || el.strokeWidth <= 0) continue;
      for (const pts of polys) {
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i]!;
          const b = pts[i + 1]!;
          const ab = G.sub(b, a);
          const l2 = G.dot(ab, ab);
          const x0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - hw) / res));
          const x1 = Math.min(n - 1, Math.ceil((Math.max(a[0], b[0]) + hw) / res));
          const y0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - hw) / res));
          const y1 = Math.min(n - 1, Math.ceil((Math.max(a[1], b[1]) + hw) / res));
          for (let yi = y0; yi <= y1; yi++) {
            for (let xi = x0; xi <= x1; xi++) {
              const p: Vec = [(xi + 0.5) * res, (yi + 0.5) * res];
              const t = l2 > 0 ? Math.max(0, Math.min(1, G.dot(G.sub(p, a), ab) / l2)) : 0;
              if (G.dist(p, G.add(a, G.mul(ab, t))) <= hw) mark(xi, yi);
            }
          }
        }
      }
    }
  }
  let count = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let yi = 0; yi < n; yi++) {
    for (let xi = 0; xi < n; xi++) {
      if (!ink[yi * n + xi]) continue;
      count++;
      minX = Math.min(minX, xi * res);
      minY = Math.min(minY, yi * res);
      maxX = Math.max(maxX, (xi + 1) * res);
      maxY = Math.max(maxY, (yi + 1) * res);
    }
  }
  const live = c.grid.live * c.grid.live;
  return {
    density: count / (n * n),
    bbox: { minX, minY, maxX, maxY },
    footprint: count ? ((maxX - minX) * (maxY - minY)) / live : 0,
  };
}

export interface DensityEntry {
  readonly id: string;
  /** UI outline compile of the icon. */
  readonly compiled: CompiledIcon;
}

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Glyphs spanning less than this share of the live area (a minus, dots) are exempt: neighbours mean nothing there. */
const MIN_FOOTPRINT = 0.2;

/**
 * Ink-density band (warning): each icon's density against the median of its `optical.density.neighbours`
 * golden neighbours of closest footprint. Catches glyphs that are too busy or too sparse for their size.
 */
export function inkDensity(entries: readonly DensityEntry[], golden: readonly string[]): Issue[] {
  const cov = new Map(entries.map((e) => [e.id, inkCoverage(e.compiled)] as const));
  const pool = entries.filter((e) => golden.includes(e.id) && cov.get(e.id)!.footprint >= MIN_FOOTPRINT);
  const { neighbours, band } = optical.density;
  const issues: Issue[] = [];
  if (pool.length < neighbours + 1) return issues;
  for (const e of entries) {
    const me = cov.get(e.id)!;
    if (me.footprint < MIN_FOOTPRINT) continue;
    const near = pool
      .filter((g) => g.id !== e.id)
      .map((g) => cov.get(g.id)!)
      .sort((a, b) => Math.abs(a.footprint - me.footprint) - Math.abs(b.footprint - me.footprint))
      .slice(0, neighbours);
    const ref = median(near.map((x) => x.density));
    const ratio = me.density / ref;
    if (ratio < band[0] || ratio > band[1]) {
      issues.push({
        icon: e.id,
        rule: 'ink-density',
        severity: 'warning',
        message: `ink density ${G.fmt(me.density)} is ${G.fmt(ratio)}× its golden neighbours' median ${G.fmt(ref)} (band ${band[0]}–${band[1]})`,
        fix: ratio < band[0] ? 'Grow the glyph to its keyline or add a detail.' : 'Drop a detail or open the counters.',
        target: 'ui',
      });
    }
  }
  return issues;
}
