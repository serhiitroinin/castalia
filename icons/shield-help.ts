import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { smallQuestion } from './circle-help.ts';
import { questionMark } from './help.ts';

/**
 * The shield, centreline in UI units, ink on the 16 × 20 portrait keyline. A soft crown: the top leaves the
 * centre (y 2.75) level and eases down to the shoulders (y 5) in one S-curve, so there is no point at the top.
 * Shoulders are squircle corners of reach 2; straight sides run to y 11.5, then the lower half sweeps in to a
 * rounded point on the centre line at the bottom (the heart's point angle, about 30° off level).
 */
export const SHIELD_D =
  'M12 2.75 C13.6 2.75 15 5 17.25 5 C18.85 5 19.25 5.4 19.25 7 V11.5 C19.25 16.4 16 19.6 12 21.25 ' +
  'C8 19.6 4.75 16.4 4.75 11.5 V7 C4.75 5.4 5.15 5 6.75 5 C9 5 10.4 2.75 12 2.75 Z';

/** Optical centre of the shield's inside (its lower half narrows), where a centred mark sits. */
export const SHIELD_MARK_Y = 11.75;

/** The shield outline at this size (`fill` for the solid). Shared by every shield-* icon. */
export function shieldOutline({ s }: Ctx, options: { fill?: boolean } = {}): Element {
  return path(transformPath(SHIELD_D, { scale: s(1) }), options);
}

/** The shield holding circle-help's question mark, set a quarter up. Solid: filled shield, the mark cut out. */
export default defineIcon({
  id: 'shield-help',
  tier: 'standard',
  tags: ['security', 'question', 'help', 'privacy', 'unknown', 'protection'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({
    shield: part([shieldOutline(ctx, { fill: true })], { origin: ctx.p(12, 12) }),
    mark: part(
      questionMark(ctx, { ...smallQuestion(ctx), drop: SHIELD_MARK_Y - 12 }).map((el) => ({
        ...el,
        options: { ...el.options, knock: true },
      })),
    ),
  }),
});
