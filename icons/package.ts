import { defineIcon, line, part, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { strokeK } from './file-check.ts';

/**
 * The parcel (UI units, centrelines): a landscape squircle box 18.5 × 15 (x 2.75–21.25, y 4.5–19.5, the
 * container reach 4.5) seen from the front; wider than tall so it reads as a carton, not a floppy disk.
 * A strip of tape runs down from the top edge over the middle and ends in a squared tab (`tape.l`..`tape.r`
 * wide, down to `tape.b`, soft turns of reach 1.2). 16: the tab is a little wider and longer so a stroke
 * of space stays inside it.
 */
export const PARCEL = { l: 2.75, r: 21.25, t: 4.5, b: 19.5 } as const;
const TAPE = { l: 9.5, r: 14.5, b: 10.5 } as const;
const TAPE16 = { l: 9.25, r: 14.75, b: 11 } as const;

/** The tape tab: two sides down from the top edge, joined across the bottom. Knocked out in the solid. */
export function parcelTape(ctx: Ctx): Element {
  const { p, s, solid } = ctx;
  const t = strokeK(ctx) > 2 ? TAPE16 : TAPE;
  // Solid: the cut starts on the box's top edge so the tape reads as a notch in the filled box.
  return polyline([p(t.l, PARCEL.t), [...p(t.l, t.b), s(1.2)], [...p(t.r, t.b), s(1.2)], p(t.r, PARCEL.t)], solid ? { knock: true } : {});
}

/**
 * Package: a parcel box from the front, a tape tab down from its top edge and a shipping label low on the
 * right (from 24px). Unlike archive (a lid over a narrower box), it is one wide box. Solid: the box
 * fills, tape and label cut out. Hover: the parcel rocks.
 */
export default defineIcon({
  id: 'package',
  tier: 'standard',
  tags: ['parcel', 'box', 'delivery', 'shipping', 'order', 'cardboard'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const knock = solid ? ({ knock: true } as const) : {};
    return {
      box: part(
        [
          roundedRect(...p(PARCEL.l, PARCEL.t), s(PARCEL.r - PARCEL.l), s(PARCEL.b - PARCEL.t), s(4.5), { fill: true }),
          parcelTape(ctx),
          line(p(14.5, 15.5), p(17.75, 15.5), { ...knock, min: 24 }),
        ],
        { origin: p(12, PARCEL.b) },
      ),
    };
  },
  motion: { recipes: [wiggle('box')] },
});
