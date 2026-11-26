import { defineIcon, part } from '@castalia/dsl';
import { leftHead, replyArrow } from './reply.ts';

/**
 * Heads 7 apart, so the ink gap between the two parallel heads stays at least a 16px stroke after
 * snapping (6.5 snapped to a 1.99 gap).
 */
const STEP = 7;

/** reply's return arrow moved right with a second, bare head in front of it: answer everyone. No solid. */
export default defineIcon({
  id: 'reply-all',
  tier: 'standard',
  glyph: true,
  tags: ['answer', 'everyone', 'respond', 'message', 'mail', 'group'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(replyArrow(ctx, 2.75 + STEP, 13)),
    head: part([leftHead(ctx, 2.75)]),
  }),
});
