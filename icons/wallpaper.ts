import { defineIcon, elementGeometry, line, part, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { insideOf, sun, trim } from './image.ts';

/** Monitor: landscape squircle screen, centreline 2.75–21.25 × 3–16.5 (reach 4.5), on a neck and foot. */
export const MONITOR = { l: 2.75, r: 21.25, t: 3, b: 16.5, reach: 4.5, foot: { half: 4, y: 21 } } as const;

/** image's ridge re-fitted to the shorter screen: long slope from the left, peak right of centre (reach 3.5). */
const RIDGE = [
  [0.5, 16.5],
  [15, 8.5, 3.5],
  [23.5, 14.5],
] as const;

/**
 * Wallpaper: a desktop monitor showing image's picture (its ridge clipped to the screen, and its sun) as the
 * background. No solid.
 */
export default defineIcon({
  id: 'wallpaper',
  tier: 'standard',
  tags: ['background', 'desktop', 'backdrop', 'picture', 'screen', 'theme'],
  category: 'media',
  parts: (ctx: Ctx) => {
    const { p, s, grid } = ctx;
    const { l, r, t, b, reach, foot } = MONITOR;
    const screen: Element = roundedRect(...p(l, t), s(r - l), s(b - t), s(reach));
    const inside = insideOf(elementGeometry(screen, grid)[0]!);
    const raw = polyline(RIDGE.map((v) => (v.length === 3 ? ([...p(v[0], v[1]), s(v[2])] as const) : p(v[0], v[1]))));
    return {
      screen: part([screen]),
      ridge: part(trim(ctx, raw, (q) => !inside(q))),
      sun: part([sun(ctx, [8, 8])]),
      stand: part([line(p(12, b), p(12, foot.y)), line(p(12 - foot.half, foot.y), p(12 + foot.half, foot.y))]),
    };
  },
});
