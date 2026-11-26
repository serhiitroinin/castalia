import { defineIcon, part } from '@castalia/dsl';
import { chevron } from './chevrons-right.ts';

/**
 * Collapse: the chevrons-up-down heads flipped so the tips point in at the centre. Tips 5 apart:
 * close enough to read as squeezing together, still a clear gap at 16px. A glyph: no solid.
 */
export default defineIcon({
  id: 'chevrons-down-up',
  tier: 'lean',
  glyph: true,
  tags: ['collapse', 'fold', 'shrink', 'compact', 'unfold less', 'close'],
  category: 'arrows',
  parts: (ctx) => ({
    down: part([chevron(ctx, 12, 9.5, 'down')]),
    up: part([chevron(ctx, 12, 14.5, 'up')]),
  }),
});
