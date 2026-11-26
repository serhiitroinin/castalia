import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { loopParts } from './repeat.ts';

/**
 * repeat with a "1" in the loop. The 1 is a stem with a short flag and a foot, sized to clear both runs by a stroke
 * at each size; at 16px only the stem fits, which still reads as a 1 inside the loop. No solid.
 */
export default defineIcon({
  id: 'repeat-once',
  tier: 'lean',
  glyph: true,
  tags: ['loop', 'once', 'single', 'one', 'music', 'playback'],
  category: 'arrows',
  parts: (ctx) => {
    const { p, stroke, s } = ctx;
    const k = stroke / s(1);
    // Half-height of the 1: the gap to the runs' inner ink must be ≥ the stroke.
    const h = Math.min(2.25, 5.5 - 1.5 * k);
    const small = k > 2;
    const one = small
      ? [polyline([p(12, 12 - h), p(12, 12 + h)])]
      : [
          polyline([p(10.5, 12 - h + 1.25), p(12, 12 - h), p(12, 12 + h)]),
          line(p(10.75, 12 + h), p(13.25, 12 + h)),
        ];
    return { ...loopParts(ctx), one: part(one) };
  },
});
