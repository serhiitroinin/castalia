import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { WING } from './arrow-up.ts';

/**
 * Exchange: two full-width arrows in opposite directions, each with a single wing on its outer side (a harpoon
 * head, the currency-exchange mark), so they stay apart from arrow-left-right's staggered pair of full heads. Top
 * row at 8.5 points right with its wing up; bottom row at 15.5 points left with its wing down. Shafts run 3.5 to
 * 20.5 and the wings are arrow-right's (4.5 back, 4.5 out). No solid.
 */
const ROWS = { top: 8.5, bottom: 15.5, from: 3.5, to: 20.5 } as const;

function harpoon({ p }: Ctx, y: number, tail: number, tip: number, out: number) {
  const back = Math.sign(tip - tail) * WING;
  return polyline([p(tail, y), p(tip, y), p(tip - back, y + out * WING)]);
}

export default defineIcon({
  id: 'exchange',
  tier: 'standard',
  glyph: true,
  tags: ['swap', 'convert', 'forex', 'trade', 'transfer', 'currency exchange'],
  category: 'finance',
  parts: (ctx) => ({
    right: part([harpoon(ctx, ROWS.top, ROWS.from, ROWS.to, -1)]),
    left: part([harpoon(ctx, ROWS.bottom, ROWS.to, ROWS.from, 1)]),
  }),
});
