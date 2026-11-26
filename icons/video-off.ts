import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { videoParts, WEDGE } from './video.ts';

/**
 * Video-off: the camcorder exactly as drawn, crossed by the `off` slash (full diagonal, the same line as
 * `badge('off')`), as camera-off. Outline: body, wedge and light are cut back around the slash with the
 * badge gap (1.5) by camera's `clearOf`. The diagonal crosses the body's top-left and bottom-right corners,
 * so the body splits into two long L-shaped halves and the wedge stays whole. Solid: as camera-off, the
 * slash is drawn over the fill with a heavy (2×) knock on the same line. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'video-off',
  tier: 'standard',
  tags: ['video', 'camera off', 'disabled', 'no video', 'camcorder', 'slash'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const video = videoParts(ctx);
    if (solid) return { ...video, off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const cut = (els: readonly Element[]) => clearOf(ctx, els, [slash]);
    const light = video.light ? cut(video.light.elements as Element[]) : [];
    return {
      body: part(cut(video.body.elements as Element[])),
      lens: part(cut(video.lens.elements as Element[]), { origin: video.lens.origin ?? p(WEDGE.x0, WEDGE.cy) }),
      ...(light.length ? { light: part(light) } : {}),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
