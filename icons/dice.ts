import { defineIcon, dot, part } from '@castalia/dsl';
import { frameRect } from './image.ts';

/** The five pips (UI units): a quincunx, the corner pips 4.5 in from the middle on each axis. */
const PIPS: readonly (readonly [number, number])[] = [
  [7.5, 7.5],
  [16.5, 7.5],
  [12, 12],
  [7.5, 16.5],
  [16.5, 16.5],
];
const PIP_R = 1.5;

/**
 * Dice: one die face on, image's 18 square frame (the square keyline, outer corner radius) showing five. Solid:
 * filled die, the pips cut out.
 */
export default defineIcon({
  id: 'dice',
  tier: 'standard',
  tags: ['die', 'game', 'random', 'roll', 'chance', 'board game'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    return {
      die: part([frameRect(ctx)]),
      pips: part(PIPS.map(([x, y]) => dot(p(x, y), s(PIP_R), { knock: solid }))),
    };
  },
});
