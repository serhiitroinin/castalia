import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { PARCEL } from './package.ts';

/**
 * Three of package's parcels stacked one on two (UI units, centrelines). The stack spans package's own width
 * (PARCEL.l–PARCEL.r) and the live height (2.75–21.25); the corner reach steps down to 2 for the smaller box.
 * Parcels sit 3.5 apart on the centreline (4 at 20, 4.5 at 16, so a full stroke of air stays between them).
 */
const TOP = 2.75;
const BOTTOM = 21.25;
const REACH = 2;
/** Length of the tape strip. */
const TAPE = 3;

interface Box {
  readonly l: number;
  readonly t: number;
  readonly w: number;
  readonly h: number;
}

function stack(k: number): Box[] {
  const g = k > 2 ? 4.5 : k > 1.6 ? 4 : 3.5;
  const w = (PARCEL.r - PARCEL.l - g) / 2;
  const h = (BOTTOM - TOP - g) / 2;
  const lowT = TOP + h + g;
  return [
    { l: 12 - w / 2, t: TOP, w, h },
    { l: PARCEL.l, t: lowT, w, h },
    { l: PARCEL.r - w, t: lowT, w, h },
  ];
}

/**
 * package's tape, narrowed to a single strip down from the middle of the parcel's top edge (package's tab has no
 * room in a box this small). From 20px; 16 keeps three plain parcels.
 */
function tape({ p }: Ctx, b: Box): Element {
  const cx = b.l + b.w / 2;
  return line(p(cx, b.t), p(cx, b.t + TAPE), { min: 20 });
}

/** Boxes: three taped parcels (package's carton, smaller), one stacked on two. No solid. */
export default defineIcon({
  id: 'boxes',
  tier: 'standard',
  tags: ['packages', 'parcels', 'cubes', 'stock', 'inventory', 'group'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const boxes = stack(k);
    const parcel = (b: Box) =>
      part([roundedRect(...p(b.l, b.t), s(b.w), s(b.h), s(REACH)), tape(ctx, b)], { origin: p(b.l + b.w / 2, b.t + b.h) });
    return { top: parcel(boxes[0]!), left: parcel(boxes[1]!), right: parcel(boxes[2]!) };
  },
});
