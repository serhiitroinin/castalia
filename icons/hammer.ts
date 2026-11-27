import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * The hand-tool pose shared by axe, hammer, gavel and wrench: each tool is authored upright (head at the top,
 * handle hanging down the centre line x = 12) and turned 45 degrees clockwise about the centre, so the handle runs
 * from the lower left to the head at the upper right. Upright points must keep |x - 12| + |y - 12| <= 13.5 to
 * stay inside the live area once turned.
 */
export const TOOL_TURN = 45;

/** Upright handle: where it leaves the head (`top`, set per tool) and its free end, the same for every tool. */
export const HANDLE_END = 23.5;

/**
 * Upright path data (UI units) turned into the shared tool pose, then moved by `shift` (screen units) to balance
 * the tool optically. The move is folded into the pivot of the turn: turning about `c + δ` moves every point by
 * `(I - R)·δ`, so `δ = (I - R)⁻¹·shift`.
 */
export function toolPose({ s }: Ctx, d: string, shift: readonly [number, number] = [0, 0]): string {
  const a = (TOOL_TURN * Math.PI) / 180;
  const [c, sn] = [Math.cos(a), Math.sin(a)];
  const det = 2 - 2 * c;
  const [tx, ty] = shift;
  const about: [number, number] = [12 + ((1 - c) * tx - sn * ty) / det, 12 + (sn * tx + (1 - c) * ty) / det];
  return transformPath(d, { rotate: TOOL_TURN, scale: s(1), about });
}

/** The shared handle: one stroke down the centre line from `top` to the common end, turned into the pose. */
export function toolHandle(ctx: Ctx, top: number, shift: readonly [number, number] = [0, 0]): Element {
  return path(toolPose(ctx, `M12 ${top}V${HANDLE_END}`, shift));
}

/**
 * Claw hammer head (upright): a flat-faced block to the right of the handle and a claw that sweeps left and down
 * to a tip beside the handle.
 */
/** Optical balance: the head sits high, so the tool moves down a little. */
const SHIFT = [0, 0.5] as const;
const HEAD = 'M9.5 4.5H16C17 4.5 17.5 5 17.5 6V8.5C17.5 9.5 17 10 16 10H9.5C7 10 5.5 10.5 3.75 12.25C3.5 7.5 5.5 4.5 9.5 4.5Z';

/**
 * Hammer: a claw hammer in the shared hand-tool pose (handle lower left, head upper right): a single-stroke handle
 * and a closed head, flat striking face on one side, curved claw on the other. No solid (a tool, not a state).
 */
export default defineIcon({
  id: 'hammer',
  tier: 'standard',
  tags: ['build', 'construction', 'repair', 'tool', 'carpentry', 'diy', 'nail'],
  category: 'tools',
  parts: (ctx) => ({
    hammer: part([path(toolPose(ctx, HEAD, SHIFT)), toolHandle(ctx, 10, SHIFT)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [wiggle('hammer')] },
});
