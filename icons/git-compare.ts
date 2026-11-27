import { circle, defineIcon, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { HEAD, at16, crisp, head, layout, turn } from './git-branch.ts';
import { ringR } from './git-commit.ts';

/** Reach of the bends: the inner container reach at every size, so each path rounds off the ring's line softly. */
const REACH = 3.5;

/** Arrowhead wings: a size down from git-branch's, so the rings, not the heads, carry the icon (2 at 16, 2.5 above). */
export const wing = (ctx: Pick<Ctx, 'stroke' | 's'>): number => (at16(ctx) ? 2 : HEAD - 0.5);

/**
 * One branch of a comparison: a ring at `c` (git-commit's larger ring, so the branches read first) whose path
 * leaves it vertically (`dy` ±1), bends at `corner` and runs level to an open head at `tip`.
 */
export function branchTo(ctx: Ctx, c: Vec, corner: Vec, tip: Vec): Element[] {
  const R = ringR(ctx, 3);
  const dy = Math.sign(corner[1] - c[1]);
  const dir: Vec = [Math.sign(tip[0] - corner[0]), 0];
  const end: Vec = [tip[0] - OVERRUN * dir[0], tip[1]];
  return [circle(ctx.p(...c), ctx.s(R)), turn(ctx, [c[0], c[1] + dy * R], corner, end, REACH), head(ctx, tip, dir, wing(ctx))];
}

/**
 * Two branches on opposite corners, each a ring whose path drops (or rises) out of it, bends and runs across to
 * the other branch's side, the two heads meeting the middle from opposite rows. `mirror` puts the rings top right
 * and foot left; `tip` is where the heads stop (UI x of the top row's head).
 */
export function compare(ctx: Ctx, { mirror = false, tip = 12 } = {}) {
  const { l, r, t, b } = layout(ctx);
  const [x1, x2] = mirror ? [r, l] : [l, r];
  const [t1, t2] = mirror ? [crisp(ctx, 24 - tip), crisp(ctx, tip)] : [crisp(ctx, tip), crisp(ctx, 24 - tip)];
  return {
    base: part(branchTo(ctx, [x1, t], [x1, b], [t2, b])),
    head: part(branchTo(ctx, [x2, b], [x2, t], [t1, t])),
  };
}

/**
 * Two branches compared: a ring top left whose path drops, bends and runs right to a head at the middle, and a
 * ring at the foot right whose path rises, bends and runs left to a head at the middle. No solid.
 */
export default defineIcon({
  id: 'git-compare',
  tier: 'standard',
  tags: ['compare', 'diff', 'git', 'version control', 'changes', 'review'],
  category: 'dev',
  parts: (ctx) => compare(ctx),
});
