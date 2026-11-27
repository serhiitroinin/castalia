import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, cutSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { cameraParts } from './camera.ts';

/**
 * Camera-off: the camera exactly as drawn, crossed by the `off` slash (full diagonal, the same line as
 * `badge('off')`). Outline: body and flash are cut back around the slash with the badge gap (bell-off). The lens
 * sits on the slash, and the badge gap would erase it at 16 and break it into crumbs above, so it stays whole and
 * the slash is cut around it with the same gap (candy-off).
 * Solid: the slash is drawn over the fill with a heavy (2×) knock on the same line, as bell-off.
 */
export default defineIcon({
  id: 'camera-off',
  tier: 'rich',
  tags: ['camera', 'disabled', 'no camera', 'video off', 'privacy', 'slash'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const cam = cameraParts(ctx);
    if (ctx.solid) return { ...cam, off: part(solidOff(ctx)) };
    const lens = cam.lens.elements as Element[];
    const flash = cam.flash ? cutBase(ctx, cam.flash.elements as Element[]) : [];
    return {
      body: part(cutBase(ctx, cam.body.elements as Element[])),
      lens: part(lens, { origin: cam.lens.origin ?? p(12, 12) }),
      ...(flash.length ? { flash: part(flash) } : {}),
      off: part(cutSlash(ctx, lens)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
