import { defineIcon } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { lockParts } from './lock.ts';

/**
 * Lock-open: lock's padlock with the shackle open, its right leg lifted free of the body (`padlock({ open })`).
 * Solid: the body fills, the keyhole cut out, the shackle stays a line.
 */
export default defineIcon({
  id: 'lock-open',
  tier: 'standard',
  tags: ['unlocked', 'unlock', 'padlock', 'open', 'unsecured', 'access'],
  category: 'security',
  solid: true,
  parts: (ctx) => lockParts(ctx, { open: true, fill: true }),
  motion: { recipes: [pop(['shackle'], 'state', 'unlock')] },
});
