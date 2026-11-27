import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';
import { LANDSCAPE } from './rectangle.ts';
import { inkFill } from './square-half.ts';

/** An oval about the centre (four quarter cubics), radii in UI units. */
const K = 0.5523;
const oval = (rx: number, ry: number): string =>
  `M${12 - rx} 12C${12 - rx} ${12 - K * ry} ${12 - K * rx} ${12 - ry} 12 ${12 - ry}C${12 + K * rx} ${12 - ry} ${12 + rx} ${12 - K * ry} ${12 + rx} 12` +
  `C${12 + rx} ${12 + K * ry} ${12 + K * rx} ${12 + ry} 12 ${12 + ry}C${12 - K * rx} ${12 + ry} ${12 - rx} ${12 + K * ry} ${12 - rx} 12Z`;

/**
 * Vignette: a photo darkened toward its corners. rectangle.ts's landscape frame, half a unit smaller all round (corners at the inner reach 3.5, so the dark corners keep their room), filled with ink (square-half's fill)
 * everywhere outside a clear oval that just meets the frame's four sides, so the dark gathers in four heavy corner
 * wedges round a bright oval middle. The outlined frame and wide oval keep it apart from mask's small solid tile with a round hole. No
 * solid.
 */
export default defineIcon({
  id: 'vignette',
  tier: 'standard',
  tags: ['vignette', 'darken edges', 'photo effect', 'fade', 'corners', 'filter'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    // rectangle.ts's frame pulled in by half a unit all round, so the corner fill holds the library's ink weight.
    const [x, y, w, h] = [LANDSCAPE.x + 0.5, LANDSCAPE.y + 0.5, LANDSCAPE.w - 1, LANDSCAPE.h - 1];
    const rx = w / 2 - 0.25;
    const ry = h / 2 - 0.25;
    const outline = [roundedRect(...p(x, y), s(w), s(h), r.inner), path(transformPath(oval(rx, ry), { scale: s(1) }))];
    return { frame: part([roundedRect(...p(x, y), s(w), s(h), r.inner)]), corners: part(inkFill(ctx, outline)) };
  },
});
