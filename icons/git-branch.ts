import { circle, defineIcon, line, part, path, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { OVERRUN } from './arrow-up.ts';

// ---------------------------------------------------------------------------
// The git family's shared parts (UI units). Every git-* icon builds from these, so all nodes are one size
// and every line meets a node the same way.
// ---------------------------------------------------------------------------

/** Node columns and rows as authored: two columns 14 apart (room for an arrow between), two rows 13 apart. Use `crisp` (or `layout`) to place them. */
export const COL = { l: 5, r: 19 } as const;
export const ROW = { t: 5.5, b: 18.5 } as const;

/** The stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24, 1.25 at Display). */
export const strokeU = ({ stroke, s }: Pick<Ctx, 'stroke' | 's'>): number => stroke / s(1);

/** True for the 16px drawing. */
export const at16 = (ctx: Pick<Ctx, 'stroke' | 's'>): boolean => strokeU(ctx) > 2;

/**
 * A coordinate moved onto this size's crisp grid (UI units): the half-pixel step is a third of the stroke at
 * 16/20/24 (0.75 / 0.6 / 0.5), offset half a step. Node centres and the lines through them are placed here
 * before the compiler snaps, so a ring's extremes and its line land on the grid together and the ring stays
 * round. Ties go away from the centre, so mirrored nodes stay mirrored. Display is not snapped.
 */
export function crisp(ctx: Pick<Ctx, 'stroke' | 's' | 'display'>, v: number): number {
  if (ctx.display) return v;
  const step = strokeU(ctx) / 3;
  const k = (v - step / 2) / step;
  const r = Math.abs(k - Math.round(k)) === 0.5 ? (v < 12 ? Math.floor(k) : Math.ceil(k)) : Math.round(k);
  return Math.round((r * step + step / 2) * 1000) / 1000;
}

/**
 * Node ring radius (centreline), a whole number of crisp steps so the ring's extremes sit on the grid with its
 * centre: 2.5 at 24 and Display, 2.4 at 20, and at 16 (stroke 2.25) 2.25, the smallest that keeps the ring open
 * (a 1.5 px hole). The rings' outer ink is 6.5 / 5.5 / 4.5 px, one node size stepping down with the canvas.
 */
export function nodeR(ctx: Pick<Ctx, 'stroke' | 's' | 'display'>): number {
  if (ctx.display) return 2.5;
  const step = strokeU(ctx) / 3;
  return at16(ctx) ? 3 * step : Math.round(2.5 / step) * step;
}

/**
 * The family layout at this size: crisp columns and rows, plus the node radius. `inset` moves the left column in
 * (UI units) for icons whose left side carries most of the ink (git-branch, git-merge), to keep the optical centre.
 */
export function layout(ctx: Pick<Ctx, 'stroke' | 's' | 'display'>, inset = 0) {
  return {
    l: crisp(ctx, COL.l + inset),
    r: crisp(ctx, COL.r),
    t: crisp(ctx, ROW.t),
    b: crisp(ctx, ROW.b),
    R: nodeR(ctx),
  };
}

/** A node: a ring of `nodeR` at (x, y). */
export function node(ctx: Ctx, x: number, y: number): Element {
  return circle(ctx.p(x, y), ctx.s(nodeR(ctx)));
}

/**
 * Where a line joins a node: on the ring's centreline, so the stroke runs into the ring with no seam.
 * Lines always join; they never stop short of a node they belong to.
 */
export const join = (ctx: Pick<Ctx, 'stroke' | 's' | 'display'>): number => nodeR(ctx);

/**
 * Stroke-to-ring gap: how far from a node's centre a free end (an arrow tip, an x, a dash) stops, so its ink
 * clears the ring's ink by one stroke at every size (ring centreline + half stroke + stroke + half stroke).
 */
export const clear = (ctx: Pick<Ctx, 'stroke' | 's' | 'display'>): number => nodeR(ctx) + 2 * strokeU(ctx);

/** Arrowhead wings in the git icons: 3 back and 3 out, arrow-right's 4.5 head scaled to the short shafts. */
export const HEAD = 3;
/** The head at this size: 2.5 at 16, so its wings keep a clear pixel from the turn beside it. */
export const headWing = (ctx: Pick<Ctx, 'stroke' | 's'>): number => (at16(ctx) ? 2.5 : HEAD);
/** Reach of the right-angle turns (PR and compare arrows): the inner reach, so the head keeps clear of the bend. */
export const TURN = 3.5;
/** The turn at this size: the small reach 2 at 16, where the head sits right against the bend. */
export const turnReach = (ctx: Pick<Ctx, 'stroke' | 's'>): number => (at16(ctx) ? 2 : TURN);

const fmt = (v: number): string => String(Math.round(v * 1000) / 1000);
/** A point in path data, UI units in, active grid out. */
export const q = ({ p }: Pick<Ctx, 'p'>, x: number, y: number): string => p(x, y).map(fmt).join(' ');

/** A point on node `c`'s ring (centreline), `deg` degrees round from straight down, positive towards +x. */
export function rim(ctx: Pick<Ctx, 'stroke' | 's' | 'display'>, c: Vec, deg: number): Vec {
  const a = (deg * Math.PI) / 180;
  const R = nodeR(ctx);
  return [c[0] + R * Math.sin(a), c[1] + R * Math.cos(a)];
}

/** Unit vector `deg` degrees round from straight down, positive towards +x (as `rim`). */
export const heading = (deg: number): Vec => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];

/**
 * A free bend from `a` to `b`: leaves `a` along unit `da`, arrives at `b` along unit `db`, each handle `k` of
 * the chord long. The general form of `branchCurve`.
 */
export function bend(ctx: Ctx, a: Vec, da: Vec, b: Vec, db: Vec, k = 0.55): Element {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * k;
  const c1: Vec = [a[0] + da[0] * L, a[1] + da[1] * L];
  const c2: Vec = [b[0] - db[0] * L, b[1] - db[1] * L];
  return path(`M${q(ctx, ...a)}C${q(ctx, ...c1)} ${q(ctx, ...c2)} ${q(ctx, ...b)}`);
}

/**
 * The branch curve: a soft curve from `a` to `b` whose ends run along an axis, so it peels off one line and runs
 * into another tangentially, with no notch. `axis` gives the direction at each end: 'v' an S leaving and landing
 * vertically, 'h' the same horizontally, 'vh' a bend leaving vertically and landing horizontally (into a node's
 * side). `k` is how far along the run each handle reaches (0.55: a steady middle, round shoulders).
 */
export function branchCurve(ctx: Ctx, a: Vec, b: Vec, axis: 'v' | 'h' | 'vh' = 'v', k = 0.55): Element {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const c1: Vec = axis === 'h' ? [a[0] + k * dx, a[1]] : [a[0], a[1] + k * dy];
  const c2: Vec = axis === 'v' ? [b[0], b[1] - k * dy] : [b[0] - k * dx, b[1]];
  return path(`M${q(ctx, ...a)}C${q(ctx, ...c1)} ${q(ctx, ...c2)} ${q(ctx, ...b)}`);
}

/**
 * A right-angle turn from `a` through `corner` to `b` (axis-aligned legs), the corner rounded with reach `reach`
 * and squircle handles (0.8 of the way to the corner), as the set's container corners.
 */
export function turn(ctx: Ctx, a: Vec, corner: Vec, b: Vec, reach = turnReach(ctx)): Element {
  const u = (from: Vec, to: Vec): Vec => {
    const l = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [(to[0] - from[0]) / l, (to[1] - from[1]) / l];
  };
  const [ia, ib] = [u(corner, a), u(corner, b)];
  const at = (d: Vec, t: number): Vec => [corner[0] + d[0] * t, corner[1] + d[1] * t];
  const h = reach * 0.2;
  return path(
    `M${q(ctx, ...a)}L${q(ctx, ...at(ia, reach))}C${q(ctx, ...at(ia, h))} ${q(ctx, ...at(ib, h))} ${q(ctx, ...at(ib, reach))}L${q(ctx, ...b)}`,
  );
}

/** An open arrowhead at `tip` pointing along unit vector `dir`, wings `wing` back and `wing` out. */
export function head(ctx: Ctx, tip: Vec, dir: Vec, wing = headWing(ctx)): Element {
  const [ux, uy] = dir;
  const at = (back: number, out: number) => ctx.p(tip[0] - back * ux - out * uy, tip[1] - back * uy + out * ux);
  return polyline([at(wing, wing), ctx.p(...tip), at(wing, -wing)]);
}

/**
 * The git arrow: from `a` (usually a node's rim) to `tip`, straight or turning once at `corner`, the shaft
 * stopping arrow-up's 0.5 short of the tip, plus the open head. The last leg must be axis-aligned.
 */
export function gitArrow(ctx: Ctx, a: Vec, tip: Vec, corner?: Vec): Element[] {
  const from = corner ?? a;
  const l = Math.hypot(tip[0] - from[0], tip[1] - from[1]);
  const dir: Vec = [(tip[0] - from[0]) / l, (tip[1] - from[1]) / l];
  const end: Vec = [tip[0] - OVERRUN * dir[0], tip[1] - OVERRUN * dir[1]];
  return [corner ? turn(ctx, a, corner, end) : line(ctx.p(...a), ctx.p(...end)), head(ctx, tip, dir)];
}

/** The pull-request left column: a top node and a foot node joined by a line (also git-branch's trunk). */
export function trunk(ctx: Ctx, inset = 0): Element[] {
  const { l, t, b, R } = layout(ctx, inset);
  return [node(ctx, l, t), line(ctx.p(l, t + R), ctx.p(l, b - R)), node(ctx, l, b)];
}

// ---------------------------------------------------------------------------
// git-branch
// ---------------------------------------------------------------------------

/** Where the branch curve lands on the trunk: two thirds of the way down, clear of the foot node. */
const LAND = 14.25;
/** The trunk sits 1 in from the family's left column: it carries two nodes against the branch's one. */
export const TRUNK_INSET = 1;

/**
 * A Y of three nodes: the trunk a vertical line between a top and a foot node on the left, the branch a node
 * top right whose line drops and bends into the trunk (branchCurve, tangent at both ends). No solid.
 * Motion: the branch node pops on hover.
 */
export default defineIcon({
  id: 'git-branch',
  tier: 'standard',
  tags: ['branch', 'git', 'version control', 'source control', 'diverge', 'repository'],
  category: 'dev',
  parts: (ctx) => {
    const { p } = ctx;
    const { l, r, t, R } = layout(ctx, TRUNK_INSET);
    return {
      trunk: part(trunk(ctx, TRUNK_INSET)),
      branch: part([branchCurve(ctx, [r, t + R], [l, LAND])]),
      tip: part([node(ctx, r, t)], { origin: p(r, t) }),
    };
  },
  motion: { recipes: [pop(['tip'], 'hover')] },
});
