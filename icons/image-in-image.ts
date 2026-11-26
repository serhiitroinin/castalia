import { defineIcon, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** The screen: the rulebook's 20 × 16 landscape keyline (centreline 2–22 × 4–20), container reach 5. */
export const SCREEN = { x: 2, y: 4, w: 20, h: 16 } as const;

/** The screen element (centreline), `fill` for the solid. */
export const screenRect = ({ p, s, r }: Ctx): Element =>
  roundedRect(...p(SCREEN.x, SCREEN.y), s(SCREEN.w), s(SCREEN.h), r.outer, { fill: true });

/** The inset window: a 7.5 × 5.5 landscape rounded rectangle (centreline), corner reach 2. */
export const INSET = { w: 7.5, h: 5.5, r: 2 } as const;

/**
 * The inset's centreline box at the active size, tucked into the screen's bottom-right corner with a
 * full stroke of ink gap (plus snap slack) to the screen on the right and below. `shrink` (UI units)
 * pulls the top-left corner in along the diagonal, for a variant that needs room beside it.
 */
export function insetBox({ s, stroke }: Ctx, shrink = 0): { x: number; y: number; w: number; h: number } {
  const u = stroke / s(1);
  const right = SCREEN.x + SCREEN.w - 2 * u - 0.25;
  const bottom = SCREEN.y + SCREEN.h - 2 * u - 0.25;
  const w = INSET.w - shrink;
  const h = INSET.h - shrink;
  return { x: right - w, y: bottom - h, w, h };
}

/**
 * The inset as a closed rounded rectangle. Solid: a hole the size of its outer ink edge, so the window
 * shows as a clean cut-out in the filled screen.
 */
export function inset(ctx: Ctx, shrink = 0): Element {
  const { p, s, solid, hw } = ctx;
  const b = insetBox(ctx, shrink);
  if (solid) return roundedRect(p(b.x, b.y)[0] - hw, p(b.x, b.y)[1] - hw, s(b.w) + 2 * hw, s(b.h) + 2 * hw, s(3.5), { hole: true });
  return roundedRect(...p(b.x, b.y), s(b.w), s(b.h), s(INSET.r));
}

/**
 * Picture in picture: a landscape screen (the video convention, not the image's square frame) with a
 * small, complete window sitting in its bottom-right corner, clear of the edge. No ridge or sun: the
 * second window is the whole message. Solid: filled screen with the inset cut out.
 */
export default defineIcon({
  id: 'image-in-image',
  tier: 'standard',
  tags: ['picture in picture', 'pip', 'inset', 'overlay', 'floating', 'window'],
  category: 'media',
  solid: true,
  parts: (ctx) => ({
    frame: part([screenRect(ctx)]),
    inset: part([inset(ctx)]),
  }),
});
