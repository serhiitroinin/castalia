import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-left with a chevron in the main area pointing right, away from the strip: the panel expands. No solid. */
export default defineIcon({
  id: 'panel-open-left',
  tier: 'lean',
  tags: ['sidebar', 'expand', 'show', 'reveal', 'drawer', 'left'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'left', 'open'),
});
