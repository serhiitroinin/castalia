import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { badgedCloud, is16 } from './cloud.ts';

/** Exclamation centre (UI units), mail-alert's: upright in the corner; at 16 half a unit lower. */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [20, 18.25] : [20, 17.75]);

/** circle-alert's exclamation cut to badge height on `alertC`, as mail-alert (it exports none; copied). */
function cornerAlert(ctx: Ctx) {
  const [cx, cy] = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return is16(ctx) ? exclamation(at, 2.25, 3) : exclamation(at, 3.5, 3);
}

/**
 * Cloud-alert: the cloud with mail-alert's corner exclamation, the outline cut back around it with the badge gap.
 * Solid: the filled cloud notched along the same line.
 */
export default defineIcon({
  id: 'cloud-alert',
  tier: 'standard',
  tags: ['cloud', 'warning', 'error', 'exclamation', 'sync problem', 'attention'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, cornerAlert(ctx), alertC(ctx)),
});
