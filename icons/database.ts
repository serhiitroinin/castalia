import {
  defineIcon,
  elementGeometry,
  geometry as G,
  part,
  path,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { ellipseArc, ellipseD, hwUi } from './cube.ts';
import { insideOf } from './image.ts';
import { cutBack } from './mail-open.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/**
 * The database cylinder (UI units, ink): 17 wide (x 3.5–20.5), standing in the live height (2.25–21.75; at 16
 * the full 2–22, so the three discs keep a stroke of air between their front edges). The rims are flatter than
 * the cylinder solid's 2:1 (`ry` 2.75 / 2.5 / 2 at 24 / 20 / 16), so three discs fit. The top rim is whole, the
 * two band arcs and the base are front halves only, spaced evenly: three equal discs.
 */
export const DB = { half: 8, top: 2.25, bottom: 21.75, top16: 2, bottom16: 22 } as const;

/** The cylinder's centreline numbers at this size: rim radii, the top and base rim centres, the two band centres. */
export function dbGeom(ctx: Ctx) {
  const hw = hwUi(ctx);
  const small = is16(ctx);
  const k = strokeK(ctx);
  const ry = small ? 2 : k > 1.6 ? 2.5 : 2.75;
  const rx = DB.half - hw;
  const top = (small ? DB.top16 : DB.top) + hw + ry;
  const bot = (small ? DB.bottom16 : DB.bottom) - hw - ry;
  const step = (bot - top) / 3;
  return { rx, ry, top, bot, bands: [top + step, top + 2 * step] as const, l: 12 - rx, r: 12 + rx };
}

/** The top rim, whole (the lid). */
export function dbLid(ctx: Ctx): Element {
  const { rx, ry, top } = dbGeom(ctx);
  return path(ellipseD(ctx, 12, top, rx, ry));
}

/** The walls and the base's front arc as one stroke. */
export function dbBody(ctx: Ctx): Element {
  const { rx, ry, top, bot, l, r } = dbGeom(ctx);
  const P = (x: number, y: number) => ctx.p(x, y).join(' ');
  return path(`M${P(l, top)}L${P(l, bot)}${ellipseArc(ctx, 12, bot, rx, ry, 180, 0, false)}L${P(r, top)}`);
}

/**
 * An arc of the front half at `y`. In solid it is knocked out and runs `OUT` past each wall, so the cut parts the
 * discs cleanly instead of leaving a round bite in the wall.
 */
const OUT = 1.5;
function frontArc(ctx: Ctx, y: number): Element {
  const { rx, ry, l, r } = dbGeom(ctx);
  if (!ctx.solid) return path(ellipseArc(ctx, 12, y, rx, ry, 180, 0));
  const P = (x: number, v: number) => ctx.p(x, v).join(' ');
  return path(`M${P(l - OUT, y)}L${P(l, y)}${ellipseArc(ctx, 12, y, rx, ry, 180, 0, false)}L${P(r + OUT, y)}`, { knock: true });
}

/** The two band arcs (front halves), knocked out in solid. */
export function dbBands(ctx: Ctx): Element[] {
  return dbGeom(ctx).bands.map((y) => frontArc(ctx, y));
}

/** Solid: the silhouette (the lid's back half, the walls, the base's front), filled. */
export function dbSilhouette(ctx: Ctx): Element {
  const { rx, ry, top, bot, l, r } = dbGeom(ctx);
  const P = (x: number, y: number) => ctx.p(x, y).join(' ');
  return path(
    `M${P(l, top)}L${P(l, bot)}${ellipseArc(ctx, 12, bot, rx, ry, 180, 0, false)}L${P(r, top)}` +
      `${ellipseArc(ctx, 12, top, rx, ry, 0, -180, false)}Z`,
    { fill: true },
  );
}

/** Solid: the lid's front edge, knocked out of the filled silhouette. */
export function dbLidEdge(ctx: Ctx): Element {
  return frontArc({ ...ctx, solid: true } as Ctx, dbGeom(ctx).top);
}

/** The cylinder's strokes, outline: lid, body, bands. */
export function cylinder(ctx: Ctx): Element[] {
  return [dbLid(ctx), dbBody(ctx), ...dbBands(ctx)];
}

/** database.ts exactly: `lid` and `body` parts (solid: filled silhouette with the lid edge and bands cut out). */
export function dbParts(ctx: Ctx) {
  if (ctx.solid) {
    return {
      lid: part([dbLidEdge(ctx)], { origin: ctx.p(12, dbGeom(ctx).top) }),
      body: part([dbSilhouette(ctx), ...dbBands(ctx)], { origin: ctx.p(12, 12) }),
    };
  }
  return {
    lid: part([dbLid(ctx)], { origin: ctx.p(12, dbGeom(ctx).top) }),
    body: part([dbBody(ctx), ...dbBands(ctx)], { origin: ctx.p(12, 12) }),
  };
}

/** Glyph centreline samples (grid units) with their ink radius. */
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

/** Corner badge centre (UI units): mail-open's `MAIL_BADGE_C`, over the cylinder's rounded lower-right corner. */
export const DB_BADGE_C: Vec = [19.25, 19.25];

/**
 * The cylinder with a corner modifier (`glyph`, drawn bottom right), as mail-open's `badgedMail`: lid, body and
 * bands cut back wherever they come within the badge gap (a stroke at 16, where that is wider) of the glyph's
 * ink, stubs shorter than 4 dropped (mail-open's `cutBack`). Solid: the filled silhouette is notched along the
 * same clearance line (traced round the glyph from `origin`, as `badgedFolder`), the lid edge and bands knocked
 * out and cut back the same way, and the glyph stays drawn as lines in the notch. The anchor for every badged
 * database-* icon.
 */
export function badgedDatabase(ctx: Ctx, glyph: readonly Element[], origin: Vec = DB_BADGE_C) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  if (!ctx.solid) {
    return { database: part(cutBack(ctx, cylinder(ctx), glyph, gap), { origin: p(12, 12) }), badge };
  }
  const R = gap + stroke;
  const samples = glyphSamples(ctx, glyph).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(dbSilhouette(ctx), grid);
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, near));
  const open = pieces.reduce((x, y) => (G.subpathLength(y) > G.subpathLength(x) ? y : x));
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
  // From the end back to the start round the side that lies inside the cylinder.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  // 1° steps keep each chord under the min-gap lint's floor, so the curve is not read as strokes.
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return {
    database: part([path(`${d}Z`, { fill: true }), ...cutBack(ctx, [dbLidEdge(ctx), ...dbBands(ctx)], glyph, gap)], {
      origin: p(12, 12),
    }),
    badge,
  };
}

/**
 * Database: a cylinder of three stacked discs: the lid whole, two band arcs and the base's front edge, rims a
 * little flatter than the cylinder solid's so the three discs fit. The anchor for every database-* icon (the
 * drawing, its numbers and the corner badge cut live here). Solid: the filled silhouette with the lid's front
 * edge and the bands cut out. Motion: the lid lifts on hover.
 */
export default defineIcon({
  id: 'database',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'sql', 'records', 'datastore'],
  category: 'dev',
  solid: true,
  parts: (ctx) => dbParts(ctx),
  motion: { recipes: [nudge('lid', [0, -1])] },
});
