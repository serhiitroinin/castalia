import { defineIcon, dot, part, path } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/** Eye dot radius (ink) per size: big enough to read, a full stroke of gap to the S at every size. */
const eyeR = (k: number): number => (k > 2 ? 1.125 : k > 1.6 ? 1.3 : 1.5);

/**
 * Yin-yang: circle's ring (circle-play's `ringMedia`) split by the S, lying on its side: two half circles of half
 * the ring's radius (the left one bulging up, the right one down), and an eye dot at the centre of each. On its
 * side because the upright drawing is the reference libraries' own (L1 near-copy). No solid.
 */
export default defineIcon({
  id: 'yin-yang',
  tier: 'standard',
  tags: ['balance', 'harmony', 'taoism', 'tao', 'symbol', 'duality'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s, hw, stroke } = ctx;
    const k = stroke / s(1);
    const R = s(10) - hw;
    const h = R / 2;
    const [cx, cy] = p(12, 12);
    const d = `M${cx - R} ${cy}A${h} ${h} 0 0 1 ${cx} ${cy}A${h} ${h} 0 0 0 ${cx + R} ${cy}`;
    return {
      ring: ringMedia(ctx, []).ring,
      wave: part([path(d)]),
      eyes: part([dot([cx - h, cy], s(eyeR(k))), dot([cx + h, cy], s(eyeR(k)))]),
    };
  },
});
