import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { markArm } from './circle-plus.ts';

/** True at 16px (stroke 2.25 in 24-unit space), where filter.ts widens the spout. */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** filter.ts's funnel (it exports none; copied): 18-wide mouth at y 4, spout 4 wide (4.5 at 16) from 13 to 20.5. */
export function funnel(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  const w = is16(ctx) ? 2.25 : 2;
  return polygon(
    [
      [...p(3, 4), s(2)],
      [...p(21, 4), s(2)],
      [...p(12 + w, 13), s(1.5)],
      [...p(12 + w, 20.5), s(1.5)],
      [...p(12 - w, 20.5), s(1.5)],
      [...p(12 - w, 13), s(1.5)],
    ],
    options,
  );
}

/**
 * Badge centre and arm (UI units), bottom right in the pocket beside the spout. Arm 2.25 (bell-plus's corner
 * mark) at 24; at 20 the clearance grows with the stroke, so the mark drops to arm 2 and moves into the corner,
 * clearing the spout whole. At 16 there is no room for a legible mark that clears it (arm 1.5 blurs to a dot),
 * so the mark keeps arm 2 and the spout's lower right wall is trimmed instead.
 */
export function funnelBadge(ctx: Ctx): { c: Vec; arm: number } {
  const k = ctx.stroke / ctx.s(1);
  if (k > 2) return { c: [19.75, 19.5], arm: markArm - 2 };
  if (k > 1.6) return { c: [19.75, 19.25], arm: markArm - 2 };
  return { c: [19.5, 19], arm: markArm - 1.75 };
}

/** The corner modifiers: plus, its bar, and circle-x's x (half run 0.75 of the arm). */
export function funnelGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'x'): Element[] {
  const { p } = ctx;
  const {
    c: [x, y],
    arm: a,
  } = funnelBadge(ctx);
  if (kind === 'x') {
    const d = a * 0.75;
    return [line(p(x - d, y - d), p(x + d, y + d)), line(p(x + d, y - d), p(x - d, y + d))];
  }
  const h = line(p(x - a, y), p(x + a, y));
  return kind === 'minus' ? [h] : [h, line(p(x, y - a), p(x, y + a))];
}

/** The funnel cut back around a corner glyph (`clearOf`, gap the badge gap or a stroke where wider). Outline only. */
export function badgedFunnel(ctx: Ctx, glyph: readonly Element[]) {
  return {
    funnel: part(clearOf(ctx, [funnel(ctx)], glyph, Math.max(ctx.grid.badge.gap, ctx.stroke)), { origin: ctx.p(12, 12) }),
    badge: part([...glyph]),
  };
}

/**
 * Filter-plus: filter's funnel with circle-plus's mark cut down to the bottom-right pocket beside the spout
 * (arm 2.25; 2 at 20 and 16), the funnel cut back around it with the badge gap where they meet (only at
 * 16, the spout's lower right wall). No solid.
 */
export default defineIcon({
  id: 'filter-plus',
  tier: 'lean',
  tags: ['funnel', 'add filter', 'new filter', 'refine', 'criteria', 'plus'],
  category: 'actions',
  parts: (ctx) => badgedFunnel(ctx, funnelGlyph(ctx, 'plus')),
});
