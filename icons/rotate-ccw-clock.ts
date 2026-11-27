import { circle, defineIcon, dot, part, polyline } from '@castalia/dsl';
import { rotateArc } from './rotate-cw.ts';

/**
 * The small clock inside the arrow (UI units, about 12 12): ring radius 4, hands one bent stroke from 12 o'clock
 * to about 4 o'clock. At 16 the hands, which would fill so small a ring, give way to a centre dot, and the ring keeps
 * radius 4: any smaller and the dot merges with it.
 */
const clock = (k: number) => (k > 2 ? { r: 4, up: 0, out: [0, 0] as const } : { r: 4, up: 2.25, out: [1.5, 1] as const });

/**
 * Rotate-ccw-clock: rotate-ccw's arc at full size around a small clock face (its own ring, hands inside; a centre dot at 16), so it reads
 * as "turn back to an earlier time" and stays apart from `history`, whose clock face is the arc itself. No solid.
 */
export default defineIcon({
  id: 'rotate-ccw-clock',
  tier: 'lean',
  tags: ['history', 'restore', 'recent', 'past', 'time', 'revert'],
  category: 'arrows',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const c = clock(stroke / s(1));
    return {
      arrow: part(rotateArc(ctx, -1), { origin: p(12, 12) }),
      hands: part(
        [
          circle(p(12, 12), s(c.r)),
          c.up ? polyline([p(12, 12 - c.up), [...p(12, 12), ctx.r.detail], p(12 + c.out[0], 12 + c.out[1])]) : dot(p(12, 12)),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
