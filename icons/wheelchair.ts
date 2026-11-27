import { circle, defineIcon, dot, part, polyline } from '@castalia/dsl';

/**
 * The chair (UI units, centrelines): a big rear wheel (radius 4.75 about (9, 15.5)) with its hub from 20px, a solid
 * front caster (radius 2 about (18.5, 19.5)), and one frame stroke: push handle, backrest, seat at y 6.5 above the
 * wheel, and the front leg raking down into the caster.
 */
export const CHAIR = { wheel: { c: [9, 15.5], r: 4.75 }, caster: { c: [18.5, 19.5], r: 2 }, seat: 6.5 } as const;

/**
 * Wheelchair: the chair alone, seen from the side, facing right. No rider, no solid.
 */
export default defineIcon({
  id: 'wheelchair',
  tier: 'standard',
  tags: ['accessibility', 'mobility', 'disabled', 'chair', 'wheels', 'medical'],
  category: 'health',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { wheel, caster, seat } = CHAIR;
    return {
      wheel: part([circle(p(...wheel.c), s(wheel.r)), dot(p(...wheel.c), undefined, { min: 20 })], {
        origin: p(...wheel.c),
      }),
      frame: part([
        polyline([
          [...p(4, 2.5), 0],
          [...p(6.5, 2.5), s(1.5)],
          [...p(6.5, seat), s(1.5)],
          [...p(16, seat), s(1.5)],
          [...p(...caster.c), 0],
        ]),
        dot(p(...caster.c), s(caster.r)),
      ]),
    };
  },
});
