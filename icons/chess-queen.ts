import { defineIcon, dot, part } from '@castalia/dsl';
import { BASE, NECK_R, chain, collar, pieceOutline } from './chess-pawn.ts';

/** The coronet's three points and two valleys, right to left (UI units, centrelines). */
const POINTS: [number, number][] = [
  [17.5, 6.5],
  [14.5, 9.25],
  [12, 5.5],
  [9.5, 9.25],
  [6.5, 6.5],
];
/** Ball radius (ink) and how far above each point it sits, so it rests on the tip. */
const BALL = { r: 1.35, lift: 1.75 } as const;

/**
 * Queen: the shared chess base under a cup that opens into a coronet of three points, a ball on each. Solid: the
 * outline fills; the collar and balls stay ink.
 */
export default defineIcon({
  id: 'chess-queen',
  tier: 'standard',
  tags: ['chess', 'queen', 'coronet', 'board game', 'piece', 'strategy'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const head = chain(NECK_R, [...POINTS.map(([x, y]) => [x, y, 1.2] as const), [BASE.neck.l, BASE.collarY]]);
    const tips = [POINTS[0]!, POINTS[2]!, POINTS[4]!];
    return {
      piece: part([pieceOutline(ctx, head, { fill: true }), collar(ctx)]),
      balls: part(tips.map(([x, y]) => dot(p(x, y - BALL.lift), s(BALL.r)))),
    };
  },
});
