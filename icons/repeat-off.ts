import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { loopParts } from './repeat.ts';

/**
 * Repeat off: the loop of `repeat` left whole, crossed by the `off` slash (full diagonal, same line as
 * `badge('off')`). The diagonal runs through both squircle corners, so the badge knockout would cut
 * the loop into corner brackets; here the slash passes under the loop instead and is cut back around
 * it with the badge gap, as candy-off (`cutSlash`), leaving a tip outside each corner and a run across
 * the middle. No solid.
 */
export default defineIcon({
  id: 'repeat-off',
  tier: 'lean',
  glyph: true,
  tags: ['loop', 'off', 'disabled', 'no repeat', 'music', 'playback'],
  category: 'arrows',
  parts: (ctx) => {
    const loop = loopParts(ctx);
    return {
      upper: part(cutBase(ctx, loop.upper.elements as Element[])),
      lower: part(cutBase(ctx, loop.lower.elements as Element[])),
      off: part([offSlash(ctx)]),
    };
  },
});
