import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The HDMI port (UI units, centrelines): the connector's mouth across the live width (2.75–21.25), 7 to 17
 * high. Its sides drop straight for 4, then chamfer in by 3.5 to a narrower floor, so the outline is the
 * familiar trapezoid. Corners are soft small joints (reach 2 on top, 1.5 at the chamfers). Inside, the pin
 * strip is one bar across the middle of the mouth, ending where the chamfers start. At 16 the mouth grows
 * a quarter each way so the strip keeps a stroke of air above and below.
 */
export const HDMI = { l: 2.75, r: 21.25, t: 7, b: 17, side: 11, chamfer: 3.5 } as const;

/** HDMI port: the trapezoid port outline with its inner pin strip. No solid. */
export default defineIcon({
  id: 'hdmi-port',
  tier: 'standard',
  tags: ['hdmi', 'port', 'connector', 'socket', 'video', 'display', 'input'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const g = is16(ctx) ? { ...HDMI, t: 6.75, b: 17.25, side: 11.25 } : HDMI;
    const { l, r, t, b, side, chamfer } = g;
    const strip = (t + b) / 2;
    return {
      port: part([
        polygon([
          [...p(l, t), s(2)],
          [...p(r, t), s(2)],
          [...p(r, side), s(1.5)],
          [...p(r - chamfer, b), s(1.5)],
          [...p(l + chamfer, b), s(1.5)],
          [...p(l, side), s(1.5)],
        ]),
      ]),
      pins: part([line(p(l + chamfer + 0.75, strip), p(r - chamfer - 0.75, strip))]),
    };
  },
});
