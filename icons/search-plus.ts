import { circle, defineIcon, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { scaledCheck } from './check.ts';

/** A magnifier: ring centre and radius, and where the 45° handle ends (UI units). */
export type Lens = { c: Vec; r: number; tip: number };

/** search.ts's magnifier (it exports none; copied): ring r 7 at (10.5, 10.5), handle from 0.25 off the rim to 20.5. */
export const SEARCH_LENS: Lens = { c: [10.5, 10.5], r: 7, tip: 20.5 };

/**
 * The lens that holds a mark: search's ring (r 7) and handle end, the ring moved half a unit down the handle
 * axis so the marked glass sits on the canvas centre line and the handle is a touch shorter. On search's exact
 * spot the plus and minus came out as near-copies of a reference drawing.
 */
export const MARKED_LENS: Lens = { c: [11, 11], r: 7, tip: 20.5 };

export type LensMarkKind = 'plus' | 'minus' | 'check' | 'x';

/** The ring and its handle, drawn as search.ts draws them. */
export function lensRing({ p, s }: Ctx, { c, r, tip }: Lens): Element[] {
  const [cx, cy] = c;
  const off = r * Math.SQRT1_2 + 0.25;
  return [circle(p(cx, cy), s(r)), line(p(cx + off, cy + off), p(tip, cy - cx + tip))];
}

/** Room for a mark's centreline inside the ring: ring radius less two strokes, so the gap stays ≥ a stroke. */
export const markRoom = ({ stroke, s }: Ctx, lens: Lens): number => lens.r - (2 * stroke) / s(1);

/**
 * A mark centred in the lens. `arm` is the plus's arm (circle-plus's mark cut down); the minus is its bar, the
 * x circle-x's (half run 0.75 of the arm), the check check.ts's mark at twice the arm wide. Each shrinks to
 * the room the ring leaves at this size.
 */
export function lensMark(ctx: Ctx, kind: LensMarkKind, lens: Lens, arm: number): Element[] {
  const { p, s } = ctx;
  const [cx, cy] = lens.c;
  const room = markRoom(ctx, lens);
  if (kind === 'x') {
    const d = Math.min(arm * 0.75, room * Math.SQRT1_2);
    return [line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))];
  }
  if (kind === 'check') {
    // check.ts's points reach 9.3 from their centre (the up-stroke's end); fit that to the room.
    const k = Math.min((2 * arm) / 15, room / Math.hypot(7.5, 5.5));
    const [a, b, e] = scaledCheck(k).map(([u, v]) => p(u - 12 + cx, v - 12 + cy));
    return [polyline([a!, [...b!, s(1.2)], e!])];
  }
  const a = Math.min(arm, room);
  const h = line(p(cx - a, cy), p(cx + a, cy));
  return kind === 'minus' ? [h] : [h, line(p(cx, cy - a), p(cx, cy + a))];
}

/** Search's arm inside the lens: 3, so the mark keeps air to the ring (2.5 at 16, where the room runs out). */
export const SEARCH_ARM = 3;

/** The magnifier with a mark in place of the highlight (the two would collide). */
export function markedLens(ctx: Ctx, kind: LensMarkKind, lens: Lens = MARKED_LENS, arm = SEARCH_ARM) {
  return {
    lens: part(lensRing(ctx, lens), { origin: ctx.p(...lens.c) }),
    mark: part(lensMark(ctx, kind, lens, arm), { origin: ctx.p(...lens.c) }),
  };
}

/**
 * Search-plus: search's magnifier (ring r 7, handle to 20.5; `MARKED_LENS`) with a plus in the lens, arms 3
 * (2.5 at 16).
 * The highlight goes: the mark takes its place. No solid.
 */
export default defineIcon({
  id: 'search-plus',
  tier: 'lean',
  tags: ['magnifier', 'find', 'add', 'lookup', 'search', 'plus'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'plus'),
});
