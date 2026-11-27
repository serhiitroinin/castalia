import { circle, defineIcon, part, roundedRect } from '@castalia/dsl';
import { inkFill } from './square-half.ts';

/** The mask tile (UI units, centrelines): a landscape thumbnail, smaller than the frame icons so its fill stays light. */
const TILE = { x: 4, y: 6, w: 16, h: 12 } as const;

/**
 * Mask: the layer-mask button. A landscape tile filled solid with ink (square-half's fill, even-odd over the tile
 * and a circle) with a round hole through the middle (centreline radius 4.75, 4.5 at 16): the dark tile is what the
 * mask hides, the clear disc what shows through. The tile is kept small so the fill holds the library's ink weight.
 * A solid tile, not a ring or corners, so it stays apart from record (a dot) and vignette (an outlined frame with
 * dark corners round a wide oval). No solid.
 */
export default defineIcon({
  id: 'mask',
  tier: 'standard',
  tags: ['layer mask', 'clipping mask', 'clip', 'masking', 'cutout', 'hide'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, r, stroke } = ctx;
    const R = stroke / s(1) > 2 ? 4.5 : 4.75;
    const outline = [roundedRect(...p(TILE.x, TILE.y), s(TILE.w), s(TILE.h), r.inner), circle(p(12, 12), s(R))];
    return { fill: part(inkFill(ctx, outline)) };
  },
});
