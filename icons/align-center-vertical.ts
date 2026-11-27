import { defineIcon } from '@castalia/dsl';
import { alignedBoxes } from './align-start-vertical.ts';

/** Two boxes centred on a vertical axis, the axis drawn between and beyond them. Outline only. */
export default defineIcon({
  id: 'align-center-vertical',
  tier: 'lean',
  tags: ['align', 'centre', 'middle', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => alignedBoxes(ctx, 'vertical', 'center'),
});
