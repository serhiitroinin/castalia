import { defineIcon, geometry, path, type Ctx, type Element } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';
import { dashSpans, outlineOf, segmentDashes, spansToD } from './diamond.ts';

/**
 * square-dashed with its top run solid: the top side dash and the two top corner dashes join into one stroke
 * that ends where those corner dashes end, and the other five dashes stay as on square-dashed.
 */
function topSolid(ctx: Ctx): string {
  const sp = outlineOf(ctx, arrowBox(ctx).elements[0] as Element);
  const L = sp.segments.reduce((a, s) => a + geometry.segLength(s), 0);
  const spans = dashSpans(ctx, sp, segmentDashes(sp));
  // The top side is the straight segment with the smallest y; its neighbours are the top corners.
  const ys = sp.segments.map((s) => (s.type === 'line' ? (s.p0[1] + s.p1[1]) / 2 : Infinity));
  const top = ys.indexOf(Math.min(...ys));
  const n = spans.length;
  const first = (top + n - 1) % n;
  const last = (top + 1) % n;
  const solid: [number, number] = [spans[first]![0] - (first > top ? L : 0), spans[last]![1] + (last < top ? L : 0)];
  return spansToD(sp, [solid, ...spans.filter((_, i) => i !== first && i !== top && i !== last)]);
}

/** square.ts's box, top edge solid and the rest dashed (a top border). No solid. */
export default defineIcon({
  id: 'square-dashed-top',
  tier: 'lean',
  tags: ['dashed', 'border', 'top', 'square', 'layout', 'frame'],
  category: 'shapes',
  parts: (ctx) => ({ box: path(topSolid(ctx)) }),
});
