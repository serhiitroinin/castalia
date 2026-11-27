import { defineIcon, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgeCentre, badgeGap, cornerGlyph } from './_badge.ts';
import { clearOf } from './camera.ts';
import { gearWheel } from './gear.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** gear.ts's outline wheel, re-exported for the settings-* family. */
export { gearWheel };

/**
 * The gear cut back around a corner glyph (`clearOf`, `badgeGap`), as bell-plus cuts the bell. `origin` is the
 * glyph's centre. Outline only.
 */
export function badgedGear(ctx: Ctx, glyph: readonly Element[], origin: Vec) {
  const { p } = ctx;
  return {
    wheel: part(clearOf(ctx, gearWheel(ctx), glyph, badgeGap(ctx)), { origin: p(12, 12) }),
    badge: part([...glyph], { origin: p(...origin) }),
  };
}

/**
 * Settings-alert: gear.ts's wheel with `_badge`'s corner exclamation standing bottom right, the wheel cut back
 * around it with the badge gap (the lower-right tooth goes). No solid.
 */
export default defineIcon({
  id: 'settings-alert',
  tier: 'standard',
  tags: ['gear', 'cog', 'settings error', 'configuration', 'warning', 'exclamation'],
  category: 'system',
  parts: (ctx) => badgedGear(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
