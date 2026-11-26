import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { OVERRUN, WING } from './arrow-up.ts';

/** Tips at 4 and 20: the 16 span is arrow-right's length, so the heads match it exactly. */
const TIP = 4;

/** One vertical shaft with an arrow-right head (4.5 wings, 0.5 overrun) at each end: up–down, resize height. No solid. */
export default defineIcon({
  id: 'arrows-vertical',
  tier: 'lean',
  glyph: true,
  tags: ['up down', 'vertical', 'resize', 'height', 'expand', 'scroll'],
  category: 'arrows',
  parts: ({ p }) => ({
    arrows: part([
      line(p(12, TIP + OVERRUN), p(12, 24 - TIP - OVERRUN)),
      polyline([p(12 - WING, TIP + WING), p(12, TIP), p(12 + WING, TIP + WING)]),
      polyline([p(12 - WING, 24 - TIP - WING), p(12, 24 - TIP), p(12 + WING, 24 - TIP - WING)]),
    ]),
  }),
});
