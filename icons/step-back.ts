import { defineIcon } from '@castalia/dsl';
import { stepParts } from './step-forward.ts';

/** step-forward mirrored: a play triangle pointing left with the bar behind it. No solid. */
export default defineIcon({
  id: 'step-back',
  tier: 'standard',
  glyph: true,
  tags: ['previous', 'frame', 'reverse', 'media', 'playback', 'left'],
  category: 'arrows',
  parts: (ctx) => stepParts(ctx, -1),
});
