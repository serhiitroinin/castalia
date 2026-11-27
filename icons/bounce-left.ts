import { defineIcon } from '@castalia/dsl';
import { bounceParts } from './bounce-right.ts';

/** Bounce-left: bounce-right mirrored, the ball rebounding to the left. No solid. */
export default defineIcon({
  id: 'bounce-left',
  tier: 'standard',
  tags: ['bounce', 'ball', 'rebound', 'animation', 'trajectory', 'left'],
  category: 'design',
  parts: (ctx) => bounceParts(ctx, -1),
});
