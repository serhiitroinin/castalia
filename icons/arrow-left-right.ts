import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * Two full arrow-right arrows stacked, top one pointing left, bottom one right (a swap). Rows at 7.5 and
 * 16.5, so each head clears the other's shaft by exactly a 16px stroke; the pair is staggered 2.5 along
 * the shaft, each arrow 14.5 long, so the heads overhang the other arrow's tail. `arrow-up-down`
 * is the same pair turned upright. No solid.
 */
export const PAIR = { near: 7.5, far: 16.5, from: 3.5, to: 20.5, lag: 2.5 } as const;

export default defineIcon({
  id: 'arrow-left-right',
  tier: 'lean',
  glyph: true,
  tags: ['swap', 'exchange', 'transfer', 'switch', 'horizontal', 'trade'],
  category: 'arrows',
  parts: (ctx) => ({
    left: part(arrowBetween(ctx, [PAIR.to - PAIR.lag, PAIR.near], [PAIR.from, PAIR.near])),
    right: part(arrowBetween(ctx, [PAIR.from + PAIR.lag, PAIR.far], [PAIR.to, PAIR.far])),
  }),
});
