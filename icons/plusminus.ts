import { defineIcon, line, part } from '@castalia/dsl';

/** Arm of the plus (UI units): plus.ts's 7.5 cut down so the pair fits the live area. */
const ARM = 5;
/** Centre of the plus and the line of the minus (UI units). */
const PLUS_Y = 9.5;
const MINUS_Y = 19.5;

/**
 * Plus-minus: plus.ts's plus (arms 5) over minus.ts's bar at the same width, 5 below the plus's foot.
 * A bare glyph: no solid.
 */
export default defineIcon({
  id: 'plusminus',
  tier: 'lean',
  glyph: true,
  tags: ['tolerance', 'math', 'sign', 'plus', 'minus', 'approximately'],
  category: 'actions',
  parts: ({ p }) => ({
    plus: part([line(p(12 - ARM, PLUS_Y), p(12 + ARM, PLUS_Y)), line(p(12, PLUS_Y - ARM), p(12, PLUS_Y + ARM))], {
      origin: p(12, PLUS_Y),
    }),
    minus: part([line(p(12 - ARM, MINUS_Y), p(12 + ARM, MINUS_Y))], { origin: p(12, MINUS_Y) }),
  }),
});
