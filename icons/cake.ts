import { defineIcon, dot, line, part, path, polygon, transformPath } from '@castalia/dsl';
import { is16 } from './server.ts';

/** The cake (UI units, centrelines): body, candle columns and the icing line's height. */
const BODY = { left: 3.5, right: 20.5, top: 10.5, bottom: 21 } as const;
const CANDLES = [7.5, 12, 16.5] as const;
const CANDLE_TOP = 7.5;
const FLAME_Y = 3;
const ICING = 15.75;

/** The icing: a wave across the body, crest to trough 2. */
const WAVE =
  `M3.5 ${ICING}C5 ${ICING + 2} 6.5 ${ICING + 2} 7.75 ${ICING}C9 ${ICING - 2} 10.75 ${ICING - 2} 12 ${ICING}` +
  `C13.25 ${ICING + 2} 15 ${ICING + 2} 16.25 ${ICING}C17.5 ${ICING - 2} 19 ${ICING - 2} 20.5 ${ICING}`;

/**
 * Cake: a birthday cake, a wide tier with an icing wave across it and three candles, each with a flame dot.
 * At 16px one candle (three read as a fence) and the icing is a straight band (a wave would crowd the top). No solid.
 */
export default defineIcon({
  id: 'cake',
  tier: 'rich',
  tags: ['birthday', 'party', 'celebration', 'dessert', 'candles', 'anniversary'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    // At 16 the lone thin candle leaves the ink bottom-heavy: a shorter tier (the candle keeps its length).
    const { left, right, top } = BODY;
    const [bottom, icing] = small ? [BODY.bottom - 1.25, ICING - 0.5] : [BODY.bottom, ICING];
    const candles = small ? [12] : CANDLES;
    return {
      cake: part([
        polygon([[...p(left, top), s(2)], [...p(right, top), s(2)], [...p(right, bottom), s(3.5)], [...p(left, bottom), s(3.5)]]),
        small ? line(p(left, icing), p(right, icing)) : path(transformPath(WAVE, { scale: s(1) })),
      ]),
      candles: part(candles.map((x) => line(p(x, top), p(x, CANDLE_TOP)))),
      flames: part(candles.map((x) => dot(p(x, FLAME_Y)))),
    };
  },
});
