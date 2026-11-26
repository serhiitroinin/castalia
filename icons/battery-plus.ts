import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { batteryBody, batteryGeom } from './battery.ts';

/** A plus centred in the battery body, arms 2.75 (2.625 at 16), its tips 1.5 clear of the walls. */
function plus(ctx: Ctx) {
  const { p } = ctx;
  const { small, cx, cy } = batteryGeom(ctx);
  const a = small ? 2.625 : 2.75;
  return [
    line(p(cx - a, cy), p(cx + a, cy), { knock: true }),
    line(p(cx, cy - a), p(cx, cy + a), { knock: true }),
  ];
}

/** Battery plus: battery's body with a plus inside (not a badge). Solid: filled body, plus cut out. */
export default defineIcon({
  id: 'battery-plus',
  tier: 'standard',
  tags: ['battery', 'power', 'charge', 'add', 'boost', 'saver'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    ...batteryBody(ctx),
    mark: part(plus(ctx), { origin: ctx.p(batteryGeom(ctx).cx, 12) }),
  }),
});
