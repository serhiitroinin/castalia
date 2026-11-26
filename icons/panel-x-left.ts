import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-left with circle-x's x in the main area: close the sidebar. No solid. */
export default defineIcon({
  id: 'panel-x-left',
  tier: 'lean',
  tags: ['sidebar', 'hide', 'dismiss', 'collapse', 'drawer', 'left'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'left', 'x'),
});
