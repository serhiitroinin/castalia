import { defineIcon, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { SEAL_C, sealOutline, sealValley } from './badge.ts';
import { scaledCheck } from './check.ts';

/**
 * check.ts's mark scaled to sit inside the seal with two strokes (a stroke of ink gap) to the valleys:
 * 7.5 wide at 24, 7 at 20, 5.4 at 16. Nudged half a unit down and left, since the check's mass sits
 * in its long rising leg.
 */
export function sealCheck({ p, s, stroke }: Ctx, options: { knock?: boolean } = {}): Element {
  const k = stroke / s(1);
  const room = sealValley(k) - 2 * k; // centreline radius the mark may reach
  // 8.4: how far the check reaches toward the valleys per unit of scale (its tips lie between lobes).
  const scale = Math.min(0.5, room / 8.4);
  const pts = scaledCheck(scale).map(([x, y]) => p(x + SEAL_C[0] - 12 - 0.25, y + SEAL_C[1] - 12 + 0.25));
  return polyline([pts[0]!, [...pts[1]!, s(1.2)], pts[2]!], options);
}

/**
 * Badge-check: the badge seal with check.ts's mark inside. Solid: the seal fills, the check is cut out.
 */
export default defineIcon({
  id: 'badge-check',
  tier: 'standard',
  tags: ['verified', 'approved', 'certified', 'seal', 'confirmed', 'official'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({
    seal: part([sealOutline(ctx, { fill: true })], { origin: ctx.p(...SEAL_C) }),
    mark: part([sealCheck(ctx, ctx.solid ? { knock: true } : {})]),
  }),
  motion: { recipes: [drawOn(['mark'], 'reveal', 'verify')] },
});
