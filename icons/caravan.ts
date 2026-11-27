import { defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { SIDE, sideBody } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The caravan (UI units, centrelines): a soft box (x `l`–`r`, roof `t`, big reaches) on one wheel at `wheel` on car's
 * floor line, a drawbar sloping down from the front wall to the hitch, and from 20 a window in the upper left.
 */
export const CARAVAN = { l: 2.75, r: 17.5, t: 5.5, wheel: 12.5, bar: [14, 16.25], window: [6.5, 9.25, 10.75, 13] } as const;

/**
 * Caravan: a touring trailer side on: a rounded box on one wheel with a drawbar to the hitch on the right, from 20 a
 * window. One wheel and the drawbar set it apart from van and bus. Solid: the box fills, the window cut out.
 */
export default defineIcon({
  id: 'caravan',
  tier: 'standard',
  solid: true,
  tags: ['trailer', 'camper', 'rv', 'camping', 'motorhome', 'holiday'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, wheel, bar, window: w } = CARAVAN;
    const { b } = SIDE;
    const k = strokeK(ctx);
    const { body, wheels } = sideBody(
      ctx,
      [
        [l, b, 2],
        [l, t, 4.5],
        [r, t, 4.5],
        [r, b, 2],
      ],
      [wheel],
    );
    const [x0, y0, x1, y1] = w;
    return {
      caravan: part([
        ...body,
        roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), s(1.5), solid ? { hole: true, min: 20 } : { min: 20 }),
        ...wheels,
      ]),
      drawbar: part([line(p(r, bar[0] - (k > 2 ? 0.5 : 0)), p(SIDE.r, bar[1] + (k > 2 ? 0.5 : 0)))]),
    };
  },
});
