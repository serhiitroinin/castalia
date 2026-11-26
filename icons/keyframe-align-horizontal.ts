import { defineIcon } from '@castalia/dsl';
import { keyframeAlignParts } from './keyframe.ts';

/** Keyframe aligned on the horizontal guide: stubs to the left and right. The small keyframe diamond (shared with keyframe) sits on the centre. Outline only. */
export default defineIcon({
  id: 'keyframe-align-horizontal',
  tier: 'standard',
  tags: ['keyframe', 'animation', 'timeline', 'align', 'horizontal', 'row'],
  category: 'media',
  parts: (ctx) => keyframeAlignParts(ctx, { horizontal: true, vertical: false }),
});
