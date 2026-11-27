import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { alignFrame, box } from './align-start-vertical.ts';
import { strokeK } from './type.ts';

/**
 * A divider between two blocks (UI units, centrelines), written for a horizontal rule: the rule runs the full
 * width 2.5–21.5 on the centre line; above and below it a squircle block (align-start-vertical's box, reach 2)
 * from the live edge (3; 2.5 at 16) to a clear gap off the rule (3.5, or two 16px strokes), and narrower (6–18).
 * The rule overshooting the blocks is what makes it a separator, not a frame. `vertical` turns the drawing a quarter.
 */
export function separator(ctx: Ctx, vertical: boolean) {
  const pt = alignFrame(ctx, vertical ? 'vertical' : 'horizontal');
  // alignFrame's 'horizontal' maps (u, v) → (v, u): u is across the rule, v along it.
  const k = strokeK(ctx);
  const gap = Math.max(3.5, 2 * k);
  // At 16 the gap grows, so the blocks take the padding's last half unit to keep a counter.
  const outer = k > 2 ? 2.5 : 3;
  const [v0, v1] = [6, 18];
  return {
    rule: part([line(pt(12, 2.5), pt(12, 21.5))]),
    blocks: part([
      box(ctx, pt, outer, 12 - gap, v0, v1),
      box(ctx, pt, 12 + gap, 24 - outer, v0, v1),
    ]),
  };
}

/** Separator-horizontal: a full-width rule between a block above and a block below. No solid. */
export default defineIcon({
  id: 'separator-horizontal',
  tier: 'lean',
  tags: ['divider', 'horizontal rule', 'hr', 'split', 'section break', 'separator'],
  category: 'text-editing',
  parts: (ctx) => separator(ctx, false),
});
