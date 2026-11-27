import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { placed } from './pencil-off.ts';

/**
 * The eyedropper authored lying flat, tip left (UI units, centrelines), then turned as the pencil is (45°, tip bottom
 * left): a glass tube `hw` either side of y 12 from the collar at x 12.5 to a soft tip at x 1; the collar, a bar
 * 8 tall across the tube's end; the squeeze bulb, a round-ended cap from the collar to x 23. The tube's half-width
 * is a stroke (at least 1.5) and a quarter, so a stroke of air stays inside it at every size once turned and snapped.
 */
function dropper({ stroke, s }: Ctx): { tube: string; collar: string; bulb: string } {
  const hw = Math.max(1.5, stroke / s(1)) + 0.25;
  const t = 12 - hw;
  const b = 12 + hw;
  return {
    tube: `M12.5 ${t}H4.5C3.5 ${t} 1 11.4 1 12C1 12.6 3.5 ${b} 4.5 ${b}H12.5`,
    collar: 'M12.5 8V16',
    bulb: 'M12.5 9H20A3 3 0 0 1 20 15H12.5',
  };
}

/**
 * Pipette: the colour picker's eyedropper at a slant, bulb top right, glass tip bottom left. No solid. Hover: the
 * dropper dips toward its tip.
 */
export default defineIcon({
  id: 'pipette',
  tier: 'standard',
  tags: ['eyedropper', 'color picker', 'dropper', 'sample', 'pick color', 'colour'],
  category: 'design',
  parts: (ctx) => {
    const d = dropper(ctx);
    return {
      dropper: part([placed(ctx, d.tube), placed(ctx, d.collar), placed(ctx, d.bulb)], { origin: ctx.p(12, 12) }),
    };
  },
  motion: { recipes: [nudge('dropper', [-1, 1])] },
});
