import { defineIcon } from '@castalia/dsl';
import { alignedBoxes } from './align-start-vertical.ts';

/** align-start-vertical mirrored: the tabs grow left from a guide down the right edge. Outline only. */
export default defineIcon({
  id: 'align-end-vertical',
  tier: 'lean',
  tags: ['align', 'right', 'right edge', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => alignedBoxes(ctx, 'vertical', 'end'),
});
