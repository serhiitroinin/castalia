import { defineIcon, line, part } from '@castalia/dsl';
import { BASE, NECK_R, chain, collar, pieceOutline } from './chess-pawn.ts';

/** The king's flat-topped cup (UI units, centrelines) and the cross standing on it; the arm sits 4.5 above the top. */
const CUP = { l: 7, r: 17, y: 8.5 } as const;
const CROSS = { top: 2.5, arm: 4, half: 2.25 } as const;

/**
 * King: the shared chess base under a flat-topped cup with a cross standing on it. Solid: the outline fills; the
 * collar and cross stay lines.
 */
export default defineIcon({
  id: 'chess-king',
  tier: 'standard',
  tags: ['chess', 'king', 'cross', 'checkmate', 'board game', 'piece'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const head = chain(NECK_R, [
      [CUP.r, CUP.y, 2],
      [CUP.l, CUP.y, 2],
      [BASE.neck.l, BASE.collarY],
    ]);
    return {
      piece: part([pieceOutline(ctx, head, { fill: true }), collar(ctx)]),
      cross: part([
        line(p(12, CROSS.top), p(12, CUP.y)),
        line(p(12 - CROSS.half, CROSS.arm), p(12 + CROSS.half, CROSS.arm)),
      ]),
    };
  },
});
