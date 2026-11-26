import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBetween, OVERRUN } from './arrow-up.ts';

/**
 * The crossing: two rows at y 6 and 18, each run leaving the left edge flat, bending (reach 3.5) into a
 * diagonal that crosses the other at the centre, and bending flat again into arrow-right's open head at the
 * right edge. The bends sit 0.75 left of symmetric, so the heads' mass lands on centre. Heads come from arrow-up's `arrowBetween` at a 3.5 wing (rotate-cw's head size): a 4.5 wing
 * would push past the live area this close to the edge, and the two heads would touch at 16px.
 */
export const SHUFFLE = { top: 6, bottom: 18, left: 2.5, bends: [7.5, 15.25], right: 20.75, reach: 3.5, wing: 3.5 } as const;

/** One run: from the left at `from` y to the right at `to` y, with its head. */
function run(ctx: Ctx, from: number, to: number) {
  const { p, s } = ctx;
  const { left, bends, right, reach, wing } = SHUFFLE;
  const [, head] = arrowBetween(ctx, [bends[1], to], [right, to], wing);
  return [
    polyline([p(left, from), [...p(bends[0], from), s(reach)], [...p(bends[1], to), s(reach)], p(right - OVERRUN, to)]),
    head!,
  ];
}

/** Shuffle: two arrows crossing on their way right. A control glyph: no solid. */
export default defineIcon({
  id: 'shuffle',
  tier: 'standard',
  glyph: true,
  tags: ['random', 'mix', 'music', 'playback', 'crossed', 'arrows'],
  category: 'media',
  parts: (ctx) => ({
    down: part(run(ctx, SHUFFLE.top, SHUFFLE.bottom)),
    up: part(run(ctx, SHUFFLE.bottom, SHUFFLE.top)),
  }),
});
