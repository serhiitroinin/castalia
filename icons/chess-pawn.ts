import {
  defineIcon,
  geometry as G,
  line,
  part,
  path,
  squircleCorner,
  transformPath,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';

export { is16 } from './heart-plus.ts';

/**
 * The shared chess base (UI units, centrelines). Every piece stands on the same foot and wears the same collar;
 * only the head above the collar differs. The neck is 5 wide at the collar (y 13.5); below it the sides flare in
 * one soft curve out to a flat foot 13.5 wide on y 20.75, its corners rounded at 1.25.
 */
export const BASE = {
  neck: { l: 9.5, r: 14.5 },
  collarY: 13.5,
  collar: { l: 7.25, r: 16.75 },
  foot: { l: 5.25, r: 18.75, y: 20.75, reach: 1.25 },
} as const;

const f = G.fmt;
const pt = ([x, y]: Vec): string => `${f(x)} ${f(y)}`;

/**
 * Path data (UI units) running from the current point through `pts` with squircle corners: each interior vertex
 * may carry a reach as a third number; the last point is reached with a straight line.
 */
export function chain(
  from: Vec,
  pts: readonly (readonly [number, number] | readonly [number, number, number])[],
): string {
  let out = '';
  let prev: Vec = from;
  for (let i = 0; i < pts.length; i++) {
    const v: Vec = [pts[i]![0], pts[i]![1]];
    const r = pts[i]![2] ?? 0;
    const next = pts[i + 1];
    if (!next || r <= 0) {
      out += `L${pt(v)}`;
    } else {
      const c = squircleCorner(prev, v, [next[0], next[1]], r);
      const a = c.arc as Extract<G.Segment, { type: 'cubic' }>;
      out += `L${pt(c.t1)}C${pt(a.p1)} ${pt(a.p2)} ${pt(c.t2)}`;
    }
    prev = v;
  }
  return out;
}

/** The base from the left side of the neck, down the flare, along the foot and back up to the right side of the neck. */
function baseD(): string {
  const { neck, collarY: y, foot } = BASE;
  const k = foot.reach;
  return [
    `M${f(neck.l)} ${f(y)}`,
    `C${f(neck.l)} ${f(y + 3)} ${f(foot.l)} ${f(y + 3.25)} ${f(foot.l)} ${f(foot.y - k)}`,
    `C${f(foot.l)} ${f(foot.y - 0.2 * k)} ${f(foot.l + 0.2 * k)} ${f(foot.y)} ${f(foot.l + k)} ${f(foot.y)}`,
    `L${f(foot.r - k)} ${f(foot.y)}`,
    `C${f(foot.r - 0.2 * k)} ${f(foot.y)} ${f(foot.r)} ${f(foot.y - 0.2 * k)} ${f(foot.r)} ${f(foot.y - k)}`,
    `C${f(foot.r)} ${f(y + 3.25)} ${f(neck.r)} ${f(y + 3)} ${f(neck.r)} ${f(y)}`,
  ].join('');
}

/**
 * A whole piece: the shared base closed by `head`, path data (UI units) that starts at the right side of the neck
 * (14.5 13.5) and ends at the left side (9.5 13.5). One outline, filled in the solid.
 */
export function pieceOutline(ctx: Ctx, head: string, options: { fill?: boolean } = {}): Element {
  return path(transformPath(`${baseD()}${head}Z`, { scale: ctx.s(1) }), options);
}

/** The collar: a line across the neck, standing out past it on both sides. Drawn as a line in the solid too. */
export function collar({ p }: Ctx): Element {
  const { collar: c, collarY: y } = BASE;
  return line(p(c.l, y), p(c.r, y));
}

/** The right side of the neck, where every head starts. */
export const NECK_R: Vec = [BASE.neck.r, BASE.collarY];

/** The pawn's ball (UI units): it meets the neck 1.5 above the collar. */
const BALL = { c: [12, 8.5] as Vec, meetY: 12 };

/**
 * Pawn: the shared base (flared foot, collar) under a round ball on a short neck. The other five pieces import
 * the base and change only the head. No solid.
 */
export default defineIcon({
  id: 'chess-pawn',
  tier: 'standard',
  tags: ['chess', 'pawn', 'board game', 'piece', 'strategy', 'game'],
  category: 'gaming',
  parts: (ctx) => {
    const { neck } = BASE;
    const r = Math.hypot(neck.r - BALL.c[0], BALL.meetY - BALL.c[1]);
    const head = `L${f(neck.r)} ${f(BALL.meetY)}A${f(r)} ${f(r)} 0 1 0 ${f(neck.l)} ${f(BALL.meetY)}`;
    return { piece: part([pieceOutline(ctx, head), collar(ctx)]) };
  },
});
