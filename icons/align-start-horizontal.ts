import { defineIcon } from '@castalia/dsl';
import { alignedBoxes } from './align-start-vertical.ts';

/** align-start-vertical turned: the tabs hang from a guide along the top edge. Outline only. */
export default defineIcon({
  id: 'align-start-horizontal',
  tier: 'lean',
  tags: ['align', 'top', 'top edge', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => alignedBoxes(ctx, 'horizontal', 'start'),
});
