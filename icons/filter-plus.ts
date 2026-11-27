import { defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { BADGE_C, badgeGap, cornerGlyph } from './_badge.ts';
import { clearOf } from './camera.ts';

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

/** The corner modifiers: `_badge`'s plus, minus and x (the rulebook badge, bottom right). */
export function funnelGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'x'): Element[] {
  return cornerGlyph(ctx, kind);
}

/** The funnel cut back around a corner glyph (`clearOf`, `badgeGap`). Outline only. */
export function badgedFunnel(ctx: Ctx, glyph: readonly Element[]) {
  return {
    funnel: part(clearOf(ctx, [funnel(ctx)], glyph, badgeGap(ctx)), { origin: ctx.p(12, 12) }),
    badge: part([...glyph], { origin: ctx.p(...BADGE_C) }),
  };
}

/**
 * Filter-plus: filter's funnel with `_badge`'s corner plus (the rulebook badge, bottom right, beside the spout),
 * the funnel cut back around it with the badge gap where they meet. No solid.
 */
export default defineIcon({
  id: 'filter-plus',
  tier: 'lean',
  tags: ['funnel', 'add filter', 'new filter', 'refine', 'criteria', 'plus'],
  category: 'actions',
  parts: (ctx) => badgedFunnel(ctx, funnelGlyph(ctx, 'plus')),
});
