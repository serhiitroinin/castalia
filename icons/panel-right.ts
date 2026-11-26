import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-left's frame with the strip on the right. No solid. */
export default defineIcon({
  id: 'panel-right',
  tier: 'lean',
  tags: ['sidebar', 'layout', 'drawer', 'inspector', 'window', 'right'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'right'),
});
