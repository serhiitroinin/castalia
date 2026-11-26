import { defineIcon } from '@castalia/dsl';
import { panel } from './panel-left.ts';

/** panel-left's frame with the strip along the bottom. No solid. */
export default defineIcon({
  id: 'panel-bottom',
  tier: 'lean',
  tags: ['drawer', 'dock', 'console', 'layout', 'window', 'bottom'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'bottom'),
});
