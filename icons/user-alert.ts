import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { badgedUser, is16 } from './user-plus.ts';

/** Exclamation centre (UI units), mail-alert's: upright in the corner; at 16 half a unit lower. */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [20, 18.25] : [20, 17.75]);

/** circle-alert's exclamation cut to badge height on `alertC`, as mail-alert (it exports none; copied). */
function cornerAlert(ctx: Ctx) {
  const [cx, cy] = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return is16(ctx) ? exclamation(at, 2.25, 3) : exclamation(at, 3.5, 3);
}

/**
 * User-alert: user-plus's person with mail-alert's corner exclamation, the right shoulder cut back around it with
 * the badge gap. A person needing attention. Solid: head and shoulders filled, the shoulders notched along the
 * same line.
 */
export default defineIcon({
  id: 'user-alert',
  tier: 'standard',
  tags: ['person', 'warning', 'error', 'exclamation', 'account', 'attention'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, cornerAlert(ctx), alertC(ctx)),
});
