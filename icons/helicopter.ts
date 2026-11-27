import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The helicopter (UI units, centrelines), facing right: a bubble cabin (rear wall `l`, roof `t`, belly `b`, the nose
 * rounding down to the front `nose`), the tail boom from the cabin's rear to the tail fin at the left edge, the main
 * rotor along `rotor` on a short mast, and the skids along `skid` on two struts.
 */
export const HELI = { l: 9, t: 8.5, b: 15, nose: 20.25, rotor: 4, skid: 19.25, struts: [11.5, 17] } as const;

/**
 * Helicopter: side on, facing right: a rounded cabin, a tail boom with a small fin, the main rotor blade across the
 * top on its mast, the skids under it. Solid: the cabin fills.
 */
export default defineIcon({
  id: 'helicopter',
  tier: 'rich',
  solid: true,
  tags: ['chopper', 'rotorcraft', 'aircraft', 'flight', 'rescue', 'aviation'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, t, b, nose, struts } = HELI;
    const rotor = k > 2 ? 3.75 : HELI.rotor;
    const skid = k > 2 ? 19.75 : HELI.skid;
    const mast = 14;
    const boom = (t + b) / 2 - 1;
    return {
      cabin: part([
        polygon(
          [
            [...p(l, t), s(2)],
            [...p(15, t), s(3.5)],
            [...p(nose, b), s(4.5)],
            [...p(l, b), s(2)],
          ],
          { fill: true },
        ),
      ]),
      tail: part([polyline([p(l, boom), p(3.5, boom), p(2.75, 8.25)])]),
      rotor: part([line(p(5.5, rotor), p(21.25, rotor)), line(p(mast, rotor), p(mast, t))], { origin: p(mast, rotor) }),
      skids: part([
        line(p(struts[0], b), p(struts[0], skid)),
        line(p(struts[1], b), p(struts[1], skid)),
        line(p(8, skid), p(21.25, skid)),
      ]),
    };
  },
});
