import { defineIcon, geometry as G, elementGeometry, part, path, roundedRect, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { dashed, segmentDashes } from './diamond.ts';
import { pointer } from './mouse-pointer.ts';

/**
 * The drop zone (UI units): a 10 × 10 box at (3, 2) at the container reach 3.5, drawn dashed like
 * square-dashed. The dragged item, a 7 × 7 tile (reach 1.5), hangs over the zone's lower-right corner, two units
 * out on each side. The cursor (mouse-pointer's arrow at 0.5) has its tip one unit inside the tile's lower-right
 * corner, head and tail running out down and right.
 */
const BOX = { x: 3, y: 2, size: 10, r: 3.5 };
const ITEM = { x: 8, y: 7, size: 7, r: 1.5 };
const TIP = { x: 14, y: 13, f: 0.5 };

/**
 * Drag-drop: a cursor carrying a tile out over the edge of a dashed drop zone. The cursor bites the tile's corner,
 * a stroke of ink clear; the zone's dashes stop a stroke of ink short of tile and cursor, and none run under the
 * tile. No solid, no motion.
 */
export default defineIcon({
  id: 'drag-drop',
  tier: 'standard',
  tags: ['drag', 'drop', 'move', 'cursor', 'pointer', 'upload', 'reorder'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, grid, stroke } = ctx;
    const tile = roundedRect(...p(ITEM.x, ITEM.y), s(ITEM.size), s(ITEM.size), s(ITEM.r));
    const box = roundedRect(...p(BOX.x, BOX.y), s(BOX.size), s(BOX.size), s(BOX.r));
    const { head, tail } = pointer(ctx, TIP);
    const pad = 2 * stroke;
    const [l, t] = p(ITEM.x, ITEM.y);
    const w = s(ITEM.size);
    const underTile = ([x, y]: Vec): boolean => x > l - pad && x < l + w + pad && y > t - pad && y < t + w + pad;
    // At 16 the gaps (two strokes) leave the side dashes no length: keep the four corner dashes only.
    const corners = stroke / s(1) > 2 ? (sp: Subpath) => segmentDashes(sp).filter((d) => d.weight === 3) : undefined;
    const zone = elementGeometry(path(dashed(ctx, box, corners)), grid).flatMap((sp) =>
      G.removeIntervals(sp, G.insideIntervals(sp, underTile)),
    );
    const dashes: Element[] = [path(G.subpathsToD(zone))];
    return {
      zone: part(clearOf(ctx, dashes, [head, tail], stroke)),
      item: part(clearOf(ctx, [tile], [head, tail], stroke), { origin: p(TIP.x, TIP.y) }),
      cursor: part([head, tail], { origin: p(TIP.x, TIP.y) }),
    };
  },
});
