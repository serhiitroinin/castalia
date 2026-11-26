import {
  defineIcon,
  elementGeometry,
  geometry as G,
  part,
  path,
  polygon,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { clearOf } from './camera.ts';
import { insideOf } from './image.ts';

/**
 * The house, centrelines in UI units. Walls x 4–20 standing on the floor at y 21, eaves at y 10, the roof
 * rising to a soft apex at (12, 2.75) (reach 2: a rounded gable, not a point). The shoulders where roof
 * meets wall take reach 2, the floor corners `r.inner`. The door is a notch in the floor, 5 wide (x 9.5–14.5)
 * and up to y 15.5, its top corners reach 1.5 and its foot joints 1.2, so outline and solid share one
 * silhouette.
 */
export const HOUSE = { l: 4, r: 20, b: 21, eave: 10, apex: 2.75, doorL: 9.5, doorR: 14.5, doorT: 15.5 } as const;

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/** The rulebook's squircle reach ladder (rulebook/tokens.ts `reaches`; the DSL does not re-export it). */
const LADDER = [1.2, 1.5, 2, 3.5, 4.5, 5] as const;
/** The ladder reach nearest to `n` (a scaled house keeps its corners on the scale). */
const onLadder = (n: number): number => LADDER.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));

/**
 * The house outline as one closed squircle polygon, starting at the apex (so a corner badge cut leaves one
 * piece). `door: false` drops the notch (badged and marked houses). `c` and `f` place a scaled copy: the
 * house authored about (12, 12) lands on `c` at scale `f`, its reaches snapped to the nearest ladder step
 * (shield-home's small house).
 */
export function houseOutline(
  { p, s }: Ctx,
  { fill = false, door = true, c = [12, 12] as Vec, f = 1 }: { fill?: boolean; door?: boolean; c?: Vec; f?: number } = {},
): Element {
  const { l, r, b, eave, apex, doorL, doorR, doorT } = HOUSE;
  const at = (x: number, y: number, reach: number): [number, number, number] => [
    ...p(c[0] + (x - 12) * f, c[1] + (y - 12) * f),
    s(f === 1 ? reach : onLadder(reach * f)),
  ];
  const notch = door
    ? [at(doorR, b, 1.2), at(doorR, doorT, 1.5), at(doorL, doorT, 1.5), at(doorL, b, 1.2)]
    : [];
  return polygon(
    [at(12, apex, 2), at(r, eave, 2), at(r, b, 3.5), ...notch, at(l, b, 3.5), at(l, eave, 2)],
    fill ? { fill: true } : {},
  );
}

/** Corner badge centre (UI units): the rulebook badge (18 18), over the house's lower-right corner. */
export const HOME_BADGE_C: Vec = [18, 18];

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

/**
 * The house (no door) with a corner modifier (`glyph`, drawn bottom right), as folder-check's `badgedFolder`:
 * outline cut back wherever it comes within the badge gap (a stroke at 16, where wider) of the glyph's ink.
 * Solid: the filled house notched along the same clearance line, the glyph drawn as lines in the notch.
 */
export function badgedHome(ctx: Ctx, glyph: readonly Element[], origin: Vec = HOME_BADGE_C) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  if (!ctx.solid) {
    return { house: part(clearOf(ctx, [houseOutline(ctx, { door: false })], glyph, gap), { origin: p(12, 12) }), badge };
  }
  const R = gap + stroke;
  const samples = glyphSamples(ctx, glyph).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(houseOutline(ctx, { door: false }), grid);
  const open = G.removeIntervals(sp!, G.insideIntervals(sp!, near)).reduce((x, y) =>
    G.subpathLength(y) > G.subpathLength(x) ? y : x,
  );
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
  // From the end back to the start round the side that lies inside the house.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  // 1° steps keep each chord under the min-gap lint's floor.
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return { house: part([path(`${d}Z`, { fill: true })], { origin: p(12, 12) }), badge };
}

/**
 * Home: a house outline with a pitched roof and a soft gable, the door a notch in the floor. The anchor for
 * every home-* icon (and shield-home's small house). Solid: the same silhouette filled, the door left open.
 * Motion: the house hops up on hover.
 */
export default defineIcon({
  id: 'home',
  tier: 'standard',
  tags: ['house', 'homepage', 'start', 'main', 'dashboard', 'residence'],
  category: 'navigation',
  solid: true,
  parts: (ctx) => ({ house: part([houseOutline(ctx, { fill: true })], { origin: ctx.p(12, 21) }) }),
  motion: { recipes: [nudge('house', [0, -1])] },
});
