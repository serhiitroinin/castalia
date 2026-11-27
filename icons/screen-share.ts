import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { is16, monitorGeom, monitorScreen, monitorStand } from './monitor.ts';

/**
 * The share arrow on monitor's screen: arrow-up's construction (shaft plus open head) on the centre line,
 * its tip and tail each two strokes inside the screen's lid and floor, head wings 3 (2.5 at 16).
 */
export function shareArrow(ctx: Ctx) {
  const { stroke, s } = ctx;
  const { t, b } = monitorGeom(ctx);
  const k = stroke / s(1);
  return arrowBetween(ctx, [12, b - 2 * k], [12, t + 2 * k], is16(ctx) ? 2.5 : 3);
}

/** Screen-share: monitor's screen and stand with an up arrow on the screen. The highlight is dropped for the mark. No solid. */
export default defineIcon({
  id: 'screen-share',
  tier: 'standard',
  tags: ['share screen', 'present', 'cast', 'monitor', 'display', 'broadcast'],
  category: 'devices',
  parts: (ctx) => ({
    screen: part([monitorScreen(ctx)]),
    stand: part(monitorStand(ctx)),
    arrow: part(shareArrow(ctx)),
  }),
});
