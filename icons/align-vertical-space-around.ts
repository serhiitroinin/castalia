import { defineIcon } from '@castalia/dsl';
import { spacedAround } from './align-horizontal-space-around.ts';

/** align-horizontal-space-around turned: guides at the top and bottom, two boxes evenly spaced between. Outline only. */
export default defineIcon({
  id: 'align-vertical-space-around',
  tier: 'standard',
  tags: ['distribute', 'spacing', 'evenly', 'layout', 'flex', 'around'],
  category: 'text-editing',
  parts: (ctx) => spacedAround(ctx, 'horizontal'),
});
