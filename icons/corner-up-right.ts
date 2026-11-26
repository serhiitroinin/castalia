import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, up, then right: forward / redo. */
export default defineIcon({
  id: 'corner-up-right',
  tier: 'lean',
  glyph: true,
  tags: ['forward', 'share', 'redo', 'turn', 'next', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [0, -1], [1, 0])) }),
});
