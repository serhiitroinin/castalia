import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { is16 } from './file-check.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Exclamation centre (UI units): upright, right of the mail badge where a narrow mark keeps its gap to the
 * flap; at 16 half a unit lower, since the shorter mark has room below.
 */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [20, 18.25] : [20, 17.75]);

/**
 * circle-alert's exclamation moved from (12, 12) onto `alertC`, cut to badge height: stem 3.5, dot gap 3
 * (book-alert's 16px cut); at 16 stem 2.25 and gap 3, so the dot stays in the live area and clear of the stem.
 */
function cornerAlert(ctx: Ctx) {
  const [cx, cy] = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return is16(ctx) ? exclamation(at, 2.25, 3) : exclamation(at, 3.5, 3);
}

/**
 * Mail-alert: mail's envelope with circle-alert's exclamation standing in the lower-right corner as a badge,
 * body and flap cut back around it with the badge gap. Solid: the filled envelope notched along the same line.
 */
export default defineIcon({
  id: 'mail-alert',
  tier: 'standard',
  tags: ['email', 'envelope', 'warning', 'error', 'exclamation', 'important'],
  category: 'communication',
  solid: true,
  parts: (ctx) => badgedMail(ctx, cornerAlert(ctx), alertC(ctx)),
});
