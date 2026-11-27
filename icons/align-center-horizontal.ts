import { defineIcon } from '@castalia/dsl';
import { alignedBoxes } from './align-start-vertical.ts';

/** Two boxes centred on a horizontal axis, the axis drawn between and beyond them. Outline only. */
export default defineIcon({
  id: 'align-center-horizontal',
  tier: 'lean',
  tags: ['align', 'centre', 'middle', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => alignedBoxes(ctx, 'horizontal', 'center'),
});
