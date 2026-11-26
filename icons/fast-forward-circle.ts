import { circle, defineIcon, part, type Ctx } from '@castalia/dsl';
import { fastForwardParts, type FastForwardSize } from './fast-forward.ts';

/**
 * fast-forward's pair scaled into the ring. 20/24: 5.5 along, 9 across, the back one 3.5 behind.
 * 16 (stroke 2.25): the back one sits 4.5 behind so the bases stay a stroke apart, so the triangles
 * shrink to 4.5 along and 5.5 across to stay a stroke clear of the ring.
 */
const markSize = (k: number): FastForwardSize =>
  k > 2 ? { along: 4.5, behind: 4.5, across: 5.5, shift: 0 } : { along: 5.5, behind: 3.5, across: 9, shift: 0 };

/** circle-plus's ring (ink on the 20 circle keyline) holding fast-forward's overlapping triangles. No solid. */
export default defineIcon({
  id: 'fast-forward-circle',
  tier: 'standard',
  tags: ['seek', 'skip', 'media', 'playback', 'video', 'audio', 'ahead'],
  category: 'media',
  parts: (ctx: Ctx) => {
    const { p, s, hw, stroke } = ctx;
    return {
      ring: part([circle(p(12, 12), s(10) - hw)]),
      ...fastForwardParts(ctx, markSize(stroke / s(1))),
    };
  },
});
