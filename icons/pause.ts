import { defineIcon, line, part } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Bars as circle-pause / play-pause draw them (plain round-capped strokes), grown to the standalone
 * media control's height: 15.5 on centre (ink 17, as tall as play's triangle reads) and 7 apart, so the
 * heavy solid bars keep more than a stroke of gap at 16.
 */
const BAR = { dx: 3.5, half: 7.75 } as const;

/**
 * Pause: two upright bars. Solid (selected): the same bars at the heavy weight. Motion: a small pop when
 * it toggles, as play.
 */
export default defineIcon({
  id: 'pause',
  tier: 'lean',
  tags: ['hold', 'halt', 'break', 'media', 'player', 'audio'],
  category: 'media',
  solid: true,
  parts: ({ p, solid }) => {
    const o = solid ? { weight: 'heavy' as const } : {};
    return {
      bars: part(
        [
          line(p(12 - BAR.dx, 12 - BAR.half), p(12 - BAR.dx, 12 + BAR.half), o),
          line(p(12 + BAR.dx, 12 - BAR.half), p(12 + BAR.dx, 12 + BAR.half), o),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [pop(['bars'], 'state', 'press')] },
});
