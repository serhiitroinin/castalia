import { defineIcon, elementGeometry, geometry as G, line, part, path, roundedRect, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { copyParts, FRONT, FRONT_C, H, R, W } from './copy-check.ts';

/**
 * Copy-off: copy.ts's two sheets (no text lines) crossed by the `off` slash, the line of `badge('off')`
 * from the top-left corner. It lies over the back sheet's corner and the front sheet's top-left corner,
 * which are cut back by the badge gap (`clearOf`, as bookmark-off); inside the front sheet it stops the
 * badge gap short of the sheet's bottom-right corner, so that corner stays whole. No solid.
 */
export default defineIcon({
  id: 'copy-off',
  tier: 'standard',
  tags: ['copy', 'duplicate', 'disabled', 'blocked', 'slash', 'off'],
  category: 'files',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const gap = grid.badge.gap;
    const [outline] = elementGeometry(roundedRect(...p(FRONT.x, FRONT.y), s(W), s(H), s(R)), grid);
    const near = (q: Vec): boolean => q[0] > p(...FRONT_C)[0] && G.nearestOnSubpath(outline!, q).distance < gap + stroke;
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const cut = G.insideIntervals(full!, near);
    const e = G.subpathPointAt(full!, cut.length ? cut[0]![0] : G.subpathLength(full!));
    const slash = line([a, a], e);
    const { back, front } = copyParts(ctx, []);
    return {
      back: part(clearOf(ctx, back.elements as Element[], [slash])),
      front: part(clearOf(ctx, front.elements as Element[], [slash])),
      off: part([path(`M${a} ${a}L${e[0]} ${e[1]}`)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
