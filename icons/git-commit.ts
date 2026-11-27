import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { crisp, strokeU } from './git-branch.ts';

/** Where the history line's ends sit (UI units, centreline): 2.5 in, so its caps reach the live area's edge. */
export const END = 2.5;

/** The air between the commit ring and the history line either side, in strokes (1 at 24, 1.5 px at 16). */
const GAP = 2 / 3;

/** The commit ring's radius as authored: well above the family node's 2.5, so the commit is the focus. */
export const COMMIT_R = 4;

/**
 * A ring radius `r` (UI units, centreline) rounded to a whole number of this size's crisp steps, so a ring on
 * a crisp centre keeps its extremes on the grid and stays round (4 → 4 at 24, 4.2 at 20, 3.75 at 16).
 */
export function ringR(ctx: Pick<Ctx, 'stroke' | 's' | 'display'>, r = COMMIT_R): number {
  if (ctx.display) return r;
  const step = strokeU(ctx) / 3;
  return Math.round(Math.round(r / step) * step * 1000) / 1000;
}

/**
 * One commit in a history, `axis` 'v' (git-commit) or 'h' (git-commit-horizontal): a large commit ring in the
 * centre and the history line running out to the live area's edges either side, broken clean at the ring (a
 * stroke of air, the git graph's node on its line) so the ring reads as a node, not a knob riding a track.
 */
export function commit(ctx: Ctx, axis: 'v' | 'h') {
  const c = crisp(ctx, 12);
  const R = ringR(ctx);
  const stop = R + strokeU(ctx) * (1 + GAP);
  const [a, b] = [crisp(ctx, END), crisp(ctx, 24 - END)];
  const pt = (along: number) => (axis === 'v' ? ctx.p(c, along) : ctx.p(along, c));
  return {
    line: part([line(pt(a), pt(c - stop)), line(pt(c + stop), pt(b))]),
    node: part([circle(pt(c), ctx.s(R))], { origin: pt(c) }),
  };
}

/**
 * A commit on a vertical history line: a large ring, the line broken clean above and below it. No solid. A glyph:
 * an abstract mark.
 */
export default defineIcon({
  id: 'git-commit',
  tier: 'standard',
  glyph: true,
  tags: ['commit', 'git', 'version control', 'history', 'checkpoint', 'revision'],
  category: 'dev',
  parts: (ctx) => commit(ctx, 'v'),
});
