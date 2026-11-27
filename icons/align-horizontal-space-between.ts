import { defineIcon } from '@castalia/dsl';
import { spacedBoxes } from './align-start-vertical.ts';

/** Guides at the left and right edges, a tab on each, the free space between them. Outline only. */
export default defineIcon({
  id: 'align-horizontal-space-between',
  tier: 'standard',
  tags: ['distribute', 'spacing', 'justify', 'layout', 'flex', 'between'],
  category: 'text-editing',
  parts: (ctx) => spacedBoxes(ctx, 'vertical', 'between'),
});
