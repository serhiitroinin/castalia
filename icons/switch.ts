import { defineIcon, line, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * Corner-to-corner reach of the two diagonals (UI units from the centre, both axes). 8.75 puts the tips
 * at 3.25 / 20.75 so the two right-hand heads (arrow-right's 4.5 wings, arms 6.36 flat and upright)
 * still clear each other by a 16px stroke.
 */
const REACH = 8.75;
/** Half-gap (along each axis) where the falling arrow passes under the rising one: g·√2 ≥ 2 strokes at 16px. */
const UNDER = 3.25;
/** The pair sits 1 left of centre, away from the heads, as arrow-right sits off centre away from its head. */
const CX = 11;

/**
 * Two diagonal arrows crossing, both heading right: one rises to the top right, the other falls to the
 * bottom right and breaks where it passes under (switch lanes, swap tracks). No solid.
 */
export default defineIcon({
  id: 'switch',
  tier: 'standard',
  glyph: true,
  tags: ['swap', 'exchange', 'change', 'cross', 'lanes', 'arrows'],
  category: 'arrows',
  parts: (ctx) => {
    const { p } = ctx;
    const [l, r, t, d] = [CX - REACH, CX + REACH, 12 - REACH, 12 + REACH];
    return {
      rise: part(arrowBetween(ctx, [l, d], [r, t])),
      fall: part([line(p(l, t), p(CX - UNDER, 12 - UNDER)), ...arrowBetween(ctx, [CX + UNDER, 12 + UNDER], [r, d])]),
    };
  },
});
