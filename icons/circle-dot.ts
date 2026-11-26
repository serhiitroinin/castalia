import { circle, defineIcon, dot, part } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/** Centre dot radius (ink): 4 at 20 and up, 3.5 at 16 so it keeps more than a stroke clear of the ring. */
const dotR = (k: number): number => (k > 2 ? 3.5 : 4);

/**
 * circle-play's ring holding a solid centre dot (record, radio on). Solid: filled disc with a clear ring
 * cut a stroke wide around the dot, the dot left standing.
 */
export default defineIcon({
  id: 'circle-dot',
  tier: 'lean',
  tags: ['record', 'radio', 'selected', 'option', 'target', 'point'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke, solid } = ctx;
    const r = dotR(stroke / s(1));
    if (solid) {
      const { ring } = ringMedia(ctx, []);
      return {
        ring: part([...ring.elements, circle(p(12, 12), s(r) + stroke, { hole: true })]),
        mark: part([dot(p(12, 12), s(r))]),
      };
    }
    return ringMedia(ctx, [dot(p(12, 12), s(r))]);
  },
});
