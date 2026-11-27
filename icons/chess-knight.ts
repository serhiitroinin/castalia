import { defineIcon, dot, part } from '@castalia/dsl';
import { BASE, chain, collar, pieceOutline } from './chess-pawn.ts';

/**
 * The horse's head in profile, facing left (UI units, centrelines), from the right side of the neck: the mane
 * bows out to the right and rises to the ear, the forehead runs down to a rounded muzzle, and the jaw tucks back
 * into the throat on the left side of the neck.
 */
const MANE = 'C16 11 17.25 7.5 15.25 4.5';
const FACE: [number, number, number][] = [
  [13, 2.75, 1.2], // ear
  [12, 4.25, 1.2], // ear base
  [6.5, 7.75, 2], // nose
  [6.75, 10.25, 1.5], // chin
  [10.5, 9.25, 1.2], // jaw
];

/**
 * Knight: the shared chess base under a horse's head in profile, facing left, with an eye from 20. Solid: the
 * outline fills and the eye cuts out; the collar stays a line.
 */
export default defineIcon({
  id: 'chess-knight',
  tier: 'standard',
  tags: ['chess', 'knight', 'horse', 'board game', 'piece', 'strategy'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const head = `${MANE}${chain([15.25, 4.5], [...FACE, [BASE.neck.l, BASE.collarY]])}`;
    return {
      piece: part([pieceOutline(ctx, head, { fill: true }), collar(ctx)]),
      eye: part([dot(p(11.75, 6.5), undefined, { knock: solid, min: 20 })]),
    };
  },
});
