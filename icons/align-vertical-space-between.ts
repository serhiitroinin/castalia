import { defineIcon } from '@castalia/dsl';
import { spacedBoxes } from './align-start-vertical.ts';

/** Guides at the top and bottom edges, a tab on each, the free space between them. Outline only. */
export default defineIcon({
  id: 'align-vertical-space-between',
  tier: 'standard',
  tags: ['distribute', 'spacing', 'justify', 'layout', 'flex', 'between'],
  category: 'text-editing',
  parts: (ctx) => spacedBoxes(ctx, 'horizontal', 'between'),
});
