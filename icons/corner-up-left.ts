import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, up, then left: reply / undo. */
export default defineIcon({
  id: 'corner-up-left',
  tier: 'lean',
  glyph: true,
  tags: ['reply', 'back', 'undo', 'return', 'turn', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [0, -1], [-1, 0])) }),
});
