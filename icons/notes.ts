import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { NOTEBOOK, strokeK } from './notebook.ts';

/**
 * The notepad (UI units, centrelines): a portrait pad 4.5–19.5 × `PAD.t`–21.25, its bound top corners
 * tight (notebook's reach 2) and the free bottom ones the container's 4.5. Three binding rings cross the
 * top edge as notebook's cross its left one: notebook's ring spacing (x 7.25, 12, 16.75) and lengths,
 * turned upright, 2.75 out and 1.5 in.
 */
const PAD = { l: 4.5, r: 19.5, t: 5.5, b: 21.25 } as const;
const RING = { out: PAD.t - (NOTEBOOK.ringIn - NOTEBOOK.ringOut) + 1.5, in: PAD.t + 1.5 } as const;

/** Ruled lines on the pad, under the rings: three from y 11 at 24, the last short; two at 20 and 16. */
function ruled(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  if (k > 2) return [line(p(8.5, 11.5), p(15.5, 11.5)), line(p(8.5, 16), p(12.5, 16))];
  if (k > 1.6) return [line(p(8, 11.25), p(16, 11.25)), line(p(8, 15.25), p(12.5, 15.25))];
  return [line(p(8, 11), p(16, 11)), line(p(8, 14.25), p(16, 14.25)), line(p(8, 17.5), p(12, 17.5))];
}

/**
 * Notes: a notepad, a single ruled pad bound along its top by three rings. Unlike notebook (rings down the
 * left side of a cover) it is bound at the top; unlike note (a sticky square with a peeled corner) it is
 * a pad; and it is one sheet, not copy's pair. No solid.
 */
export default defineIcon({
  id: 'notes',
  tier: 'standard',
  tags: ['notepad', 'memo', 'writing', 'jotter', 'list', 'scratchpad'],
  category: 'files',
  parts: (ctx) => {
    const { p, s } = ctx;
    const pad = roundedRect(...p(PAD.l, PAD.t), s(PAD.r - PAD.l), s(PAD.b - PAD.t), [s(2), s(2), s(4.5), s(4.5)]);
    return {
      pad: part([pad, ...ruled(ctx)]),
      rings: part(NOTEBOOK.rings.map((x) => line(p(x, RING.out), p(x, RING.in)))),
    };
  },
});
