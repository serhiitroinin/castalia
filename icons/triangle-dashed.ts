import { defineIcon, elementGeometry, geometry, path, type Ctx, type Subpath } from '@castalia/dsl';
import { triangleShape } from './triangle.ts';

/** Share of each run between dash centres that a corner dash takes (a side dash takes the rest). */
const CORNER_SHARE = 0.6;

/**
 * triangle.ts's outline cut into six dashes: one bent round each corner and one in the middle of each side.
 * A corner dash takes 0.6 of the run between its centre and the next (1.5× a side dash) because a bent dash
 * reads shorter than a straight one. The centreline gap is two strokes at every size, so after the
 * round caps the ink gap is one stroke (the rulebook's minimum). Emitted as one path, so it counts as one element.
 */
function dashes(ctx: Ctx): string {
  const sp = elementGeometry(triangleShape(ctx), ctx.grid)[0]!;
  // The closed subpath runs: side, corner, side, corner, side, corner. Dash centres sit at the middle of each.
  const lens = sp.segments.map((s) => geometry.segLength(s));
  const L = lens.reduce((a, b) => a + b, 0);
  const centres: number[] = [];
  let acc = 0;
  for (const len of lens) {
    centres.push(acc + len / 2);
    acc += len;
  }
  const gap = 2 * ctx.stroke;
  const out: Subpath[] = centres.map((c, i) => {
    const prev = centres[(i + centres.length - 1) % centres.length]! - (i === 0 ? L : 0);
    const next = centres[(i + 1) % centres.length]! + (i === centres.length - 1 ? L : 0);
    // Odd segments are the corners: their dashes take CORNER_SHARE of each run, as a bent dash reads short.
    const share = i % 2 ? CORNER_SHARE : 1 - CORNER_SHARE;
    let d0 = c - (c - prev - gap) * share;
    let d1 = c + (next - c - gap) * share;
    if (d0 < 0) d0 += L;
    if (d1 > L) d1 -= L;
    if (d0 < d1) return geometry.sliceSubpath(sp, d0, d1);
    // The dash wraps past the subpath's start: join the tail and the head.
    const tail = geometry.sliceSubpath(sp, d0, L);
    const head = geometry.sliceSubpath(sp, 0, d1);
    return { closed: false, segments: [...tail.segments, ...head.segments] };
  });
  return geometry.subpathsToD(out);
}

/** Triangle-dashed: the family triangle, outline only, broken into six even dashes. No solid. */
export default defineIcon({
  id: 'triangle-dashed',
  tier: 'lean',
  tags: ['dashed', 'triangle', 'shape', 'placeholder', 'draft', 'missing'],
  category: 'shapes',
  parts: (ctx) => ({ triangle: path(dashes(ctx)) }),
});
