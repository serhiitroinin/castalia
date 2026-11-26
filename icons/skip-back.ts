import { defineIcon } from '@castalia/dsl';
import { skipParts } from './skip-forward.ts';

/** skip-forward mirrored: the play triangle points left into the bar. Solid: triangle filled, bar a line. */
export default defineIcon({
  id: 'skip-back',
  tier: 'standard',
  tags: ['previous', 'previous track', 'media', 'music', 'audio', 'playback'],
  category: 'media',
  solid: true,
  parts: (ctx) => skipParts(ctx, -1),
});
