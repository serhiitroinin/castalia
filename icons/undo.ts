import { arc, defineIcon, part, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/** Height of the straight back arrow (UI units): its head's wings reach 3.25 at the top. */
const SHAFT_Y = 7.75;
/** Where the shaft turns into the hook (undo; redo mirrors it). */
const TURN_X = 11.25;
/** The tip of the head (undo). */
const TIP_X = 3.5;
/** How far past the hook's rightmost point the arc runs on (degrees, clockwise from east). */
const HOOK_END = 30;

/**
 * A hooked arrow: arrow-left (shaft, 0.5 overrun, 4.5 wings) along the top, whose tail bends down into
 * an arc of circle-plus's ring radius (9.25 at 24, 8.875 at 16) that runs past its rightmost point and
 * starts back. `dir` -1 is undo (head left); 1 mirrors it for redo. Two strokes plus the head.
 */
export function hookArrow(ctx: Ctx, dir: -1 | 1) {
  const { p, s, hw } = ctx;
  const R = 10 - hw / s(1);
  const mx = (x: number) => (dir === -1 ? x : 24 - x);
  const c: [number, number] = [mx(TURN_X), SHAFT_Y + R];
  const [a0, a1] = dir === -1 ? [-90, HOOK_END] : [180 - HOOK_END, 270];
  return [...arrowBetween({ p }, [mx(TURN_X), SHAFT_Y], [mx(TIP_X), SHAFT_Y]), arc(p(...c), s(R), a0, a1)];
}

/** Hooked back arrow: head left along the top, tail curling down on the right. A direction glyph: no solid. */
export default defineIcon({
  id: 'undo',
  tier: 'lean',
  glyph: true,
  tags: ['undo', 'revert', 'back', 'history', 'reverse', 'edit'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(hookArrow(ctx, -1)) }),
  motion: { recipes: [nudge('arrow', [-1, 0])] },
});
