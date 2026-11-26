import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-bottom with circle-x's x in the main area: close the panel. No solid. */
export default defineIcon({
  id: 'panel-bottom-x',
  tier: 'lean',
  tags: ['drawer', 'hide', 'dismiss', 'collapse', 'dock', 'bottom'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'bottom', 'x'),
});
