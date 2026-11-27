import { defineIcon, elementGeometry, geometry as G, line, part, path } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { TORCH, torchParts } from './flashlight.ts';

/**
 * Flashlight-off: flashlight.ts with its rays dropped (the light is off), crossed by the `off` slash (full diagonal,
 * the line of `badge('off')`). The torch is a body, as the capsule on mic-off: it stays whole and the slash passes
 * behind it, cut back the badge gap clear of its ink (camera's `clearOf`), leaving a tip above the head and a tail
 * below the barrel. The torch sits on the diagonal, so the pieces are short at 16px: keep any of at least 1.25
 * strokes (a dash, never a dot). No solid (as flashlight). Motion: the slash draws on.
 */
export default defineIcon({
  id: 'flashlight-off',
  tier: 'standard',
  tags: ['torch off', 'light off', 'dark', 'disabled', 'slash', 'no light'],
  category: 'tools',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const torch = torchParts(ctx);
    const pieces = clearOf(ctx, [line([a, a], [b, b])], torch).flatMap((el) => elementGeometry(el, grid));
    const slash = pieces.filter((sp) => G.subpathLength(sp) >= 1.25 * stroke).map((sp) => path(G.subpathsToD([sp])));
    return {
      torch: part(torch, { origin: p(TORCH.x, TORCH.bottom) }),
      off: part(slash),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
