import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { badgedFile, FILE, FILE_BADGE_C, fileFold, filePage } from './file-check.ts';
import { insideOf } from './image.ts';

/** Glyph centreline samples (grid units) with their ink radius, every 0.1 grid units. */
function glyphSamples({ grid, stroke }: Ctx, els: readonly Element[]): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / (0.1 * grid.scale)));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/**
 * The sheet with a corner modifier in both variants. Outline: file-check's `badgedFile`. Solid: folder-
 * check's `badgedFolder` cut for the page: the filled page notched along the line a badge gap (a stroke at
 * 16) plus a stroke clear of the glyph's ink, the fold knocked out as usual, the glyph drawn in the notch.
 */
export function badgedFileSolid(ctx: Ctx, glyph: readonly Element[], origin: Vec = FILE_BADGE_C) {
  if (!ctx.solid) return badgedFile(ctx, glyph, origin);
  const { grid, stroke, p } = ctx;
  const R = Math.max(grid.badge.gap, stroke) + stroke;
  const samples = glyphSamples(ctx, glyph).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(filePage(ctx, { fill: true }), grid);
  // The page's path starts at the fold, so the cut leaves two pieces: rejoin them round the start.
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, near));
  const open: Subpath =
    pieces.length === 2 ? { closed: false, segments: [...pieces[1]!.segments, ...pieces[0]!.segments] } : pieces[0]!;
  const c = p(...origin);
  // The clearance line is star-shaped about the badge centre: its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(6);
    for (let k = 0; k < 40; k++) {
      const m = (lo + hi) / 2;
      if (near(G.add(c, G.mul(u, m)))) lo = m;
      else hi = m;
    }
    return G.add(c, G.mul(u, (lo + hi) / 2));
  };
  const a = G.subpathStart(open);
  const b = G.subpathEnd(open);
  const ang = (q: Vec): number => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const t0 = ang(b);
  let ccw = ang(a) - t0;
  while (ccw <= 0) ccw += 2 * Math.PI;
  // From the end back to the start round the side that lies inside the page.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  // 1° steps keep each chord under the min-gap lint's 0.25 floor, so the curve is not read as strokes.
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
  // Unlike the folder, the cut stops just under the fold, leaving a sliver of fill under the knocked
  // fold line. So the page's right side below the fold goes, and the clearance line runs only to its
  // top, from where the fill's edge rises straight to the fold line (which the fold knock then trims).
  const first = open.segments[0];
  const sideOnly = first?.type === 'line' && Math.abs(first.p0[0] - first.p1[0]) < 1e-6;
  const body: Subpath = sideOnly ? { closed: false, segments: open.segments.slice(1) } : open;
  const arc: Vec[] = [];
  for (let i = 1; i < n; i++) arc.push(rho(t0 + (span * i) / n));
  const top = arc.reduce((m, q, i) => (q[1] < arc[m]![1] ? i : m), 0);
  const kept = sideOnly ? [...arc.slice(0, top + 1), [arc[top]![0], p(0, FILE.foldY)[1]] as Vec] : arc;
  let d = G.subpathToD(body);
  for (const q of kept) d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  return {
    page: part([path(`${d}Z`, { fill: true }), fileFold(ctx)], { origin: p(12, 12) }),
    badge: part([...glyph], { origin: p(...origin) }),
  };
}

/**
 * File-lock: the sheet with book-lock's padlock as the corner badge, bottom right, the page cut back around
 * it (as folder-lock: a centred padlock has no room for its counters at 16). Solid: the filled sheet
 * notched along the same line, the padlock drawn in the notch.
 */
export default defineIcon({
  id: 'file-lock',
  tier: 'standard',
  tags: ['document', 'locked', 'private', 'secure', 'protected', 'padlock'],
  category: 'files',
  solid: true,
  parts: (ctx) => badgedFileSolid(ctx, padlock(ctx)),
});
