import { arc, defineIcon, line, part, polyline, roundedRect } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** Dome (centrelines): x 6.75–17.25, top 9, squircle reach 5, standing on the base's top edge at 16.75. */
const DOME = { l: 6.75, r: 17.25, t: 9 } as const;
/** Base: a wide squircle block 3.75–20.25 × 16.75–21.25 (reach 2); its counter is a stroke tall at 16. */
const BASE = { l: 3.75, r: 20.25, t: 16.75, b: 21.25 } as const;

/**
 * Siren: a beacon dome on a wide base, with three flash rays above (one up, two at the upper corners),
 * each two strokes clear of the dome at 16. From 24 the house highlight in the dome's upper left.
 * No solid. Motion: the rays flash in a loop.
 */
export default defineIcon({
  id: 'siren',
  tier: 'standard',
  tags: ['alarm', 'emergency', 'beacon', 'police', 'alert', 'warning light'],
  category: 'status',
  parts: ({ p, s }) => ({
    lamp: part([
      polyline([p(DOME.l, BASE.t), [...p(DOME.l, DOME.t), s(5)], [...p(DOME.r, DOME.t), s(5)], p(DOME.r, BASE.t)]),
      arc(p(12.25, 14.5), s(2.5), 200, 260, { min: 24 }),
    ]),
    base: part([roundedRect(...p(BASE.l, BASE.t), s(BASE.r - BASE.l), s(BASE.b - BASE.t), s(2))]),
    rays: part([line(p(12, 2.75), p(12, 4.25)), line(p(3.5, 4), p(5, 5.5)), line(p(20.5, 4), p(19, 5.5))]),
  }),
  motion: { recipes: [pulse(['rays'], 'opacity', 'flash')] },
});
