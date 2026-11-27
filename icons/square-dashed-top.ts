import { defineIcon, geometry, path, type Ctx, type Element } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';
import { dashSpans, outlineOf, segmentDashes, spansToD } from './diamond.ts';

/**
 * square-dashed with only its top dashed: both sides, the bottom and its corners join into one solid U, and the
 * top keeps square-dashed's three dashes (the two top corners and the top side's), so four gaps along the top read
 * at every size.
 */
function topDashed(ctx: Ctx): string {
  const sp = outlineOf(ctx, arrowBox(ctx).elements[0] as Element);
  const L = sp.segments.reduce((a, s) => a + geometry.segLength(s), 0);
  const spans = dashSpans(ctx, sp, segmentDashes(sp));
  // The top side is the straight segment with the smallest y; its neighbours are the top corners.
  const ys = sp.segments.map((s) => (s.type === 'line' ? (s.p0[1] + s.p1[1]) / 2 : Infinity));
  const top = ys.indexOf(Math.min(...ys));
  const n = spans.length;
  const before = (top + n - 1) % n;
  const after = (top + 1) % n;
  // From the dash after the top's right corner, round the far side, to the end of the dash before its left corner.
  let [from, to] = [spans[(after + 1) % n]![0], spans[(before + n - 1) % n]![1]];
  if (to < from) from -= L;
  return spansToD(sp, [[from, to], spans[before]!, spans[top]!, spans[after]!]);
}

/** square.ts's box with its top side dashed, the other three sides solid (a dashed top border). No solid. */
export default defineIcon({
  id: 'square-dashed-top',
  tier: 'lean',
  tags: ['dashed', 'border', 'top', 'square', 'layout', 'frame'],
  category: 'shapes',
  parts: (ctx) => ({ box: path(topDashed(ctx)) }),
});
