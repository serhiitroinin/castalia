import { defineIcon, dot, line, part, type Ctx } from '@castalia/dsl';
import { batteryBody, batteryGeom } from './battery.ts';

/**
 * An exclamation (stem and dot) centred in the battery body, the gaps to the walls and between stem and dot
 * equal: 1.5 at 24 (stem 2.5), one 16px pixel at 16 (stem 1.5).
 */
function exclamation(ctx: Ctx) {
  const { p } = ctx;
  const { small, cx } = batteryGeom(ctx);
  const [top, end, d] = small ? [9.375, 10.875, 14.625] : [9.25, 11.75, 14.75];
  return [line(p(cx, top), p(cx, end), { knock: true }), dot(p(cx, d), undefined, { knock: true })];
}

/** Battery alert: battery's body with an exclamation inside. Solid: filled body, the mark cut out. */
export default defineIcon({
  id: 'battery-alert',
  tier: 'standard',
  tags: ['battery', 'warning', 'exclamation', 'error', 'power', 'critical'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    ...batteryBody(ctx),
    mark: part(exclamation(ctx)),
  }),
});
