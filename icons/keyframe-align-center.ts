import { defineIcon } from '@castalia/dsl';
import { keyframeRow } from './keyframe-align-vertical.ts';

/**
 * Keyframe align center: a large and a small keyframe diamond side by side, their centres on one horizontal
 * guide (centred on the middle line, as align-middle draws bars of different heights). The guide runs from
 * the left edge through both tips to the right edge. Outline only.
 */
export default defineIcon({
  id: 'keyframe-align-center',
  tier: 'standard',
  tags: ['keyframe', 'animation', 'timeline', 'align', 'center', 'middle'],
  category: 'media',
  parts: (ctx) => keyframeRow(ctx, 'x', 12, [[7.5, 6], [15, 9]]),
});
