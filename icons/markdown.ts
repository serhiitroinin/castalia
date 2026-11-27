import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { landscapeFrame } from './rectangle.ts';

/** The content row (UI units, centrelines): an `M` and a down arrow, both y 8.75–15.25, inside the frame. */
const ROW = { t: 8.75, b: 15.25, m: [6, 11.25], v: 15.25, arrow: 16.5, wing: 2.25 } as const;
/**
 * At 16 the frame goes: inside it the `M` and arrow cannot keep a stroke of air from the frame and from each
 * other (three stems and a head in about seven pixels). The pair alone, larger, is still the Markdown mark.
 */
const ROW16 = { t: 6, b: 18, m: [3.25, 10.75], v: 12.5, arrow: 17.25, wing: 3 } as const;

/** The `M`: two stems and a V (to the baseline in the frame, halfway down at 16), in the set's plain letter style. */
function letterM({ p }: Ctx, { t, b, m: [l, r], v }: typeof ROW | typeof ROW16) {
  return polyline([p(l, b), p(l, t), p((l + r) / 2, v), p(r, t), p(r, b)]);
}

/**
 * Markdown: rectangle.ts's landscape frame (reach 5) holding an `M` and a down arrow (arrow-up's head, smaller),
 * the common mark for Markdown; at 16 the pair alone. Strokes only, no solid.
 */
export default defineIcon({
  id: 'markdown',
  tier: 'standard',
  tags: ['md', 'markup', 'readme', 'formatting', 'document', 'syntax'],
  category: 'text-editing',
  parts: (ctx) => {
    const small = ctx.stroke / ctx.s(1) > 2;
    const row = small ? ROW16 : ROW;
    const mark = part([letterM(ctx, row), ...arrowBetween(ctx, [row.arrow, row.t], [row.arrow, row.b], row.wing)]);
    return small ? { mark } : { frame: landscapeFrame(ctx), mark };
  },
});
