import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The knife laid flat along x (UI units, centrelines), then turned -45° about the centre so the tip points up
 * right. Blade: a straight spine easing down to the point, a square heel dropping below the handle, and an edge
 * that runs flat and sweeps up into the point, chef's knife fashion. Handle: a bar open at the blade end, its back
 * on the spine line, butting the heel.
 */
const SPINE = 9.75;
const EDGE = 16.5;
const HEEL = 10.25;
const BUTT = 2;
const GRIP = 14.5;
const BLADE = `M${HEEL} ${SPINE}H17.5C20.5 ${SPINE} 22.75 10.25 24 11.5C22.5 14 19.5 ${EDGE} 15.5 ${EDGE}H${HEEL}Z`;

/**
 * Knife: a kitchen (chef's) knife side on, on the diagonal: a broad blade with a flat spine, the heel dropping below
 * the handle and the belly sweeping up to the point, and a squared-off handle. No solid.
 */
export default defineIcon({
  id: 'knife',
  tier: 'standard',
  tags: ['kitchen knife', 'chef knife', 'cut', 'chop', 'slice', 'cooking'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s } = ctx;
    const d = (x: string) => transformPath(x, { scale: s(1), rotate: -45, about: [12, 12] });
    return {
      blade: part([path(d(BLADE), { min: 16 })], { origin: p(12, 12) }),
      handle: part([path(d(`M${HEEL} ${SPINE}H${BUTT + 1.2}Q${BUTT} ${SPINE} ${BUTT} ${SPINE + 1.2}V${GRIP - 1.2}Q${BUTT} ${GRIP} ${BUTT + 1.2} ${GRIP}H${HEEL}`))], {
        origin: p(12, 12),
      }),
    };
  },
});
