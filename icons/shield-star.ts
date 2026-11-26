import { defineIcon, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { SHIELD_MARK_Y, shieldOutline } from './shield-help.ts';

/**
 * A small soft five-point star (bookmark-star's construction): outer radius `R`, inner radius half of it, the
 * points rounded with the smallest reach. At 16 the stroke swallows a soft star, so the points go sharp and
 * the inner radius drops to 0.42 to keep it a star. The star's box runs −R … 0.81R about its centre, so the
 * centre drops 0.095R to put the box on `c`.
 */
export function softStar({ p, s, stroke }: Ctx, c: Vec, R: number): Element {
  const small = stroke / s(1) > 2;
  const inner = small ? 0.42 : 0.5;
  const cy = c[1] + 0.095 * R;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const t = (i * Math.PI) / 5;
    const r = i % 2 ? inner * R : R;
    return [...p(c[0] + r * Math.sin(t), cy - r * Math.cos(t)), s(i % 2 || small ? 0 : 1.2)] as [number, number, number];
  });
  return polygon(pts);
}

/** shield-help's shield holding a soft star (R 4.5; 4 at 16 so its points clear the shield by a stroke). No solid. */
export default defineIcon({
  id: 'shield-star',
  tier: 'standard',
  tags: ['security', 'star', 'premium', 'featured', 'rating', 'protection'],
  category: 'status',
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx)], { origin: ctx.p(12, 12) }),
    star: part([softStar(ctx, [12, SHIELD_MARK_Y], ctx.stroke / ctx.s(1) > 2 ? 4 : 4.5)], { origin: ctx.p(12, SHIELD_MARK_Y) }),
  }),
});
