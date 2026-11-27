import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { badgedWifi, is16 } from './wifi.ts';

/**
 * Exclamation centre (UI units): upright in the lower-right corner, beside the fan's right tips. At 16 it
 * moves half a unit out and one down, so the full-size fan only has to rise a little to clear it.
 */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [20.5, 18.25] : [20, 17.25]);

/**
 * circle-alert's exclamation moved from (12, 12) onto `alertC`. At 16 the stem is cut to 2 and the dot
 * pulled up (2.75), so the dot stays in the live area and the fan keeps its three waves near its own place.
 */
export function cornerAlert(ctx: Ctx) {
  const c = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + c[0], y - 12 + c[1]) } as Ctx;
  return is16(ctx) ? exclamation(at, 2, 2.75) : exclamation(at);
}

/**
 * Wifi-alert: wifi's mark beside circle-alert's exclamation, standing upright in the lower-right corner as
 * a badge (file-check's pattern: the mark placed clear of the glyph by the badge gap, a stroke at 16, its
 * outer wave cut back round it). No solid.
 */
export default defineIcon({
  id: 'wifi-alert',
  tier: 'standard',
  tags: ['wireless', 'warning', 'connection problem', 'network error', 'exclamation', 'internet'],
  category: 'devices',
  parts: (ctx) => badgedWifi(ctx, cornerAlert(ctx), alertC(ctx), { trimOuter: true }),
});
