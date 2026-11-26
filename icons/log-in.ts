import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * The door frame (centrelines): a portrait bracket 8 wide on square-check's 3–21 height, reach 3.5 at its two
 * corners. Narrower than box-arrow-left's open square, so it reads as a doorway rather than a box.
 */
export const DOOR = { width: 8, top: 4.5, bottom: 19.5, reach: 3.5 } as const;

/**
 * The doorway bracket standing against the `side` edge of the square (x 3 or 21), open towards the centre.
 * log-in and log-out share it; only the side and the arrow change.
 */
export function doorway({ p, s }: Pick<Ctx, 'p' | 's'>, side: 'left' | 'right', edge = side === 'right' ? 21 : 3) {
  const { width, top, bottom, reach } = DOOR;
  const open = side === 'right' ? edge - width : edge + width;
  return polyline([p(open, top), [...p(edge, top), s(reach)], [...p(edge, bottom), s(reach)], p(open, bottom)]);
}

/**
 * Log in: the doorway on the right and arrow-right's arrow coming in from the left, its head already
 * through the open side. No solid.
 */
export default defineIcon({
  id: 'log-in',
  tier: 'lean',
  glyph: true,
  tags: ['login', 'sign in', 'enter', 'account', 'access', 'door'],
  category: 'navigation',
  parts: (ctx) => ({
    door: part([doorway(ctx, 'right', 20)]),
    arrow: part(arrowBetween(ctx, [3, 12], [15, 12])),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
