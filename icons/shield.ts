import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { SHIELD_MARK_Y, shieldOutline } from './shield-help.ts';

/** The shield family's shared outline and mark line, re-exported so every shield-* can import from the base. */
export { SHIELD_D, SHIELD_MARK_Y, shieldOutline } from './shield-help.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The house highlight for the shield (UI units): a short arc inside the upper-left shoulder, a stroke of air
 * clear of the crown and the side, from 24px only.
 */
export function shieldHighlight({ s }: Ctx, options: { knock?: boolean } = {}): Element {
  return path(transformPath('M7.75 14V10.25a2.75 2.75 0 0 1 2.75 -2.75', { scale: s(1) }), { min: 24, ...options });
}

/**
 * Shield: the plain shield every shield-* icon is drawn on (shield-help's outline: a soft S-curve crown, reach-2
 * shoulders, a rounded point at the bottom), empty but for the highlight. Solid: filled, the highlight cut out.
 */
export default defineIcon({
  id: 'shield',
  tier: 'standard',
  tags: ['security', 'protection', 'safety', 'guard', 'defense', 'secure'],
  category: 'security',
  solid: true,
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx, { fill: true }), shieldHighlight(ctx, { knock: ctx.solid })], {
      origin: ctx.p(12, SHIELD_MARK_Y),
    }),
  }),
});
