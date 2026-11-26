import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { cameraParts, clearOf } from './camera.ts';

/**
 * Camera-off: the camera exactly as drawn, crossed by the `off` slash (full diagonal, the same line as
 * `badge('off')`). Outline: body, lens and flash are cut back around the slash with the badge gap (1.5)
 * by `clearOf` (the badge itself can't be used: the compiler's knockout refuses the flash dot). The
 * lens is only trimmed where the slash covers it (gap 0), as eye-off's iris is: with the full gap the
 * 16px lens vanishes and the larger ones break into crumbs.
 * Solid: as on eye-off, the slash is drawn over the fill with a heavy (2×) knock on the same line.
 */
export default defineIcon({
  id: 'camera-off',
  tier: 'rich',
  tags: ['camera', 'disabled', 'no camera', 'video off', 'privacy', 'slash'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const cam = cameraParts(ctx);
    if (solid) return { ...cam, off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]) };
    const cut = (els: readonly Element[], gap?: number) => clearOf(ctx, els, [slash], gap);
    const flash = cam.flash ? cut(cam.flash.elements as Element[]) : [];
    return {
      body: part(cut(cam.body.elements as Element[])),
      lens: part(cut(cam.lens.elements as Element[], 0), { origin: cam.lens.origin ?? p(12, 12) }),
      ...(flash.length ? { flash: part(flash) } : {}),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
