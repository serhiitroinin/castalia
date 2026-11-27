import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { insideOf } from './image.ts';
import { tagAt, tagBody, tagElements, type TagPlace } from './tag.ts';

/** The front tag: tag's shape at 0.8, low and right. */
const FRONT: TagPlace = { c: [13, 14], f: 0.8 };
/**
 * The tag behind: the front one moved 0.75 along its axis (towards the point; not at 16, where the points would
 * crowd) and up and left across it, far enough that the parallel sides keep a stroke of air plus snapping (UI
 * units: 2 strokes + 1, + 0.5 at 16).
 */
const backPlace = ({ stroke, s }: Ctx): TagPlace => {
  const k = stroke / s(1);
  return { c: tagAt(FRONT, k > 2 ? 0 : 0.75, -(2 * k + (k > 2 ? 0.5 : 1)) / FRONT.f), f: FRONT.f };
};

/** The back tag's outline with whatever the front tag covers removed, kept the badge gap (a stroke at 16) clear of it. */
function backTag(ctx: Ctx): Element[] {
  const { grid, stroke } = ctx;
  const front = tagBody(ctx, FRONT);
  const [fsp] = elementGeometry(front, grid);
  const inside = insideOf(fsp!);
  const [bsp] = elementGeometry(tagBody(ctx, backPlace(ctx)), grid);
  const outside = G.removeIntervals(bsp!, G.insideIntervals(bsp!, inside));
  const cut = clearOf(ctx, [path(G.subpathsToD(outside))], [front], Math.max(grid.badge.gap, stroke));
  return cut.flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
    return sps.length ? [path(G.subpathsToD(sps))] : [];
  });
}

/**
 * Tags: two of tag's price tags stacked, the front one whole (with its hole) and the one behind showing as its upper
 * left side and point (it sits a little further along, so its point peeks out), cut back the badge gap clear of the front tag. Solid: the front tag filled with its hole cut
 * as a disc; the back tag stays a line.
 */
export default defineIcon({
  id: 'tags',
  tier: 'standard',
  solid: true,
  tags: ['labels', 'categories', 'price tags', 'tagging', 'taxonomy', 'sale'],
  category: 'commerce',
  parts: (ctx) => ({
    back: part(backTag(ctx), { origin: ctx.p(...backPlace(ctx).c) }),
    front: part(tagElements(ctx, FRONT), { origin: ctx.p(...FRONT.c) }),
  }),
});
