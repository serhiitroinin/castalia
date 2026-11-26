import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-right with circle-x's x in the main area: close the panel. No solid. */
export default defineIcon({
  id: 'panel-x-right',
  tier: 'lean',
  tags: ['sidebar', 'hide', 'dismiss', 'collapse', 'drawer', 'right'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'right', 'x'),
});
