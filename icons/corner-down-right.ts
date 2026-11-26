import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, down, then right (mirrored). */
export default defineIcon({
  id: 'corner-down-right',
  tier: 'lean',
  glyph: true,
  tags: ['indent', 'reply', 'nested', 'turn', 'right', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [0, 1], [1, 0])) }),
});
