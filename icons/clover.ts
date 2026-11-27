import { defineIcon, geometry as G, line, parsePath, part, path, transformPath, type Ctx, type Segment, type Subpath, type Vec } from '@castalia/dsl';

/** heart's outline (UI units, 20px and up): point at (12, 20.35), notch at (12, 6.8). */
const HEART =
  'M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z';
const POINT: Vec = [12, 20.35];

/** The four leaflets meet here (UI units). */
const C: Vec = [12, 10.25];
/** Leaflet size as a fraction of heart. */
const F = 0.47;
/** Leaflet width as a fraction of its height's scale: narrower than heart, so neighbours overlap only near the centre. */
const SQUEEZE = 0.8;
/** Each leaflet's point sits this far out from C (UI units). */
const OFF = 0;
/** Leaflet bearings (degrees clockwise from up): an X, so the stem drops straight down between the lower two. */
const BEARINGS = [45, 135, 225, 315] as const;

/** One leaflet: heart scaled by F, its point on C, its notch out along `deg` (UI units). */
function leaflet(deg: number): Subpath {
  const a = (deg * Math.PI) / 180;
  const [sp] = parsePath(HEART);
  return G.mapSubpath(sp!, ([x, y]) => {
    // Heart space: point at origin, notch up (−y). Scale, then turn so "up" faces the bearing.
    const u = (x - POINT[0]) * F * SQUEEZE;
    const v = (y - POINT[1]) * F - OFF;
    return [C[0] + u * Math.cos(a) - v * Math.sin(a), C[1] + u * Math.sin(a) + v * Math.cos(a)];
  });
}

/** Even-odd point-in-polygon. */
function insidePoly(poly: readonly Vec[], q: Vec): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * The four leaflets merged into one outline (UI units): each heart keeps only the part of its outline outside its
 * neighbours, and the pieces run on round the centre into one closed curve, notched deep between leaflets and
 * shallow at each heart's own notch. Also returns where neighbouring leaflets meet.
 */
function cloverOutline(): { d: string; joins: Vec[] } {
  const hearts = BEARINGS.map(leaflet);
  const polys = hearts.map((sp) => {
    const L = G.subpathLength(sp);
    return Array.from({ length: 400 }, (_, i) => G.subpathPointAt(sp, (i / 400) * L));
  });
  const pieces = hearts.map((sp, i) => {
    const cut = G.insideIntervals(sp, (q) => polys.some((poly, j) => j !== i && insidePoly(poly, q)), 0.01);
    const rest = G.removeIntervals(sp, cut);
    return rest.reduce((a, b) => (G.subpathLength(b) > G.subpathLength(a) ? b : a));
  });
  // Hearts run anticlockwise; chain each piece to the next leaflet anticlockwise (the previous bearing).
  const order = [0, 3, 2, 1];
  const segs: Segment[] = [];
  const joins: Vec[] = [];
  for (const k of order) {
    segs.push(...pieces[k]!.segments);
    joins.push(G.subpathEnd(pieces[k]!));
  }
  return { d: `${G.subpathToD({ segments: segs, closed: false })}Z`, joins };
}

const OUT = cloverOutline();

/**
 * Clover: a four-leaf clover, four of heart's hearts (scaled to 0.47) meeting point-first in an X and merged into
 * one outline, with a stem dropping from the join of the lower two and curving off to the right. From 20px the
 * leaflets are parted by short creases from the centre to where they meet. Solid: the clover fills, the creases
 * cut out; the stem stays a line.
 */
export default defineIcon({
  id: 'clover',
  tier: 'standard',
  tags: ['luck', 'lucky', 'shamrock', 'four leaf', 'irish', 'plant'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const low = OUT.joins.reduce((a, b) => (b[1] > a[1] ? b : a));
    const creases = OUT.joins.map((j) => line(p(...C), p(...j), { knock: true, min: 20 }));
    return {
      leaves: part([path(T(OUT.d), { fill: true }), ...creases], { origin: p(...C) }),
      stem: part([path(T(`M${G.fmt(low[0])} ${G.fmt(low[1])}C12 18 13.5 20.25 16 21.25`))]),
    };
  },
});
