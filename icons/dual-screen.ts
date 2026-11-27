import { defineIcon, elementGeometry, geometry as G, line, part, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { is16 } from './monitor.ts';
import { insideOf, trim } from './image.ts';

/**
 * Two of monitor's landscape screens (UI units, centrelines), the same size, 13 × 9 with reach 3.5, offset
 * 5.5 right and 4.5 up. The front one, lower left at x 2.75–15.75, y 7.25–16.25, stands on monitor's stand (a
 * centred neck and a foot on the floor, both a quarter higher at 16). The back one, upper right at
 * x 8.25–21.25, y 2.75–11.75, shows only where it clears the front by a stroke of ink, as copy and bookmarks
 * trim their back sheets.
 */
export const DUAL = {
  w: 13,
  h: 9,
  reach: 3.5,
  front: [2.75, 7.25] as Vec,
  back: [8.25, 2.75] as Vec,
  foot: { half: 3.5, y: 21 },
} as const;

/** Dual-screen: two screens, one behind the other, the front one on a stand. No solid. */
export default defineIcon({
  id: 'dual-screen',
  tier: 'standard',
  tags: ['monitors', 'multi-monitor', 'second screen', 'extend display', 'desktop', 'workstation'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const { w, h, reach, front, back, foot } = DUAL;
    const lift = is16(ctx) ? 0.25 : 0;
    const screen = ([x, y]: Vec, dy = 0) => roundedRect(...p(x, y), s(w), s(h - dy), s(reach));
    const fr = screen(front, lift);
    const sp = elementGeometry(fr, grid)[0]!;
    const inFront = insideOf(sp);
    const hidden = (q: Vec): boolean => inFront(q) || G.nearestOnSubpath(sp, q).distance < 2 * stroke;
    const cx = front[0] + w / 2;
    const b = front[1] + h - lift;
    const footY = foot.y - lift;
    return {
      back: part(trim(ctx, screen(back), hidden)),
      front: part([fr]),
      stand: part([line(p(cx, b), p(cx, footY)), line(p(cx - foot.half, footY), p(cx + foot.half, footY))]),
    };
  },
});
