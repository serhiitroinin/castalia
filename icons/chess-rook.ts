import { defineIcon, part } from '@castalia/dsl';
import { NECK_R, chain, collar, is16, pieceOutline } from './chess-pawn.ts';

/** The rook's top (UI units, centrelines): 11 wide on y 3.5, crenels cut 2 deep. */
const TOP = { l: 6.5, r: 17.5, y: 3.5, depth: 2 } as const;

/**
 * Battlements, right to left: three merlons and two crenels 2.5 wide at 20 and up; at 16 one crenel 4.5 wide
 * between two merlons, so the notch stays open at 1.5px.
 */
function battlements(small: boolean): [number, number][] {
  const { y, depth } = TOP;
  const notches: [number, number][] = small
    ? [[14.25, 9.75]]
    : [
        [15.5, 13],
        [11, 8.5],
      ];
  return notches.flatMap(
    ([a, b]) =>
      [
        [a, y],
        [a, y + depth],
        [b, y + depth],
        [b, y],
      ] as [number, number][],
  );
}

/**
 * Rook: the shared chess base under a tower that widens from the neck to a battlemented top. Solid: the outline
 * fills; the collar stays a line.
 */
export default defineIcon({
  id: 'chess-rook',
  tier: 'standard',
  tags: ['chess', 'rook', 'castle', 'tower', 'board game', 'piece'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const top = [[TOP.r, TOP.y], ...battlements(is16(ctx)), [TOP.l, TOP.y]] as [number, number][];
    const head = chain(NECK_R, [...top.map(([x, y]) => [x, y, 1.2] as const), [9.5, 13.5]]);
    return { piece: part([pieceOutline(ctx, head, { fill: true }), collar(ctx)]) };
  },
});
