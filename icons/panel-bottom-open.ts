import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-bottom with a chevron in the main area pointing up, away from the strip: the panel expands. No solid. */
export default defineIcon({
  id: 'panel-bottom-open',
  tier: 'lean',
  tags: ['drawer', 'expand', 'show', 'reveal', 'dock', 'bottom'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'bottom', 'open'),
});
