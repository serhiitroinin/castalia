import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { batteryBody, batteryGeom } from './battery.ts';

/**
 * A small lightning bolt, a zig-zag centred in the body: top right, down to the left, a short slanted
 * run back to the right, then down to the bottom left. The upper stroke is steeper than the lower so the
 * two never run parallel. Soft joints (reach 1.2). Scaled 0.8 at 16 so its
 * tips stay a pixel clear of the walls.
 */
function bolt(ctx: Ctx) {
  const { p, s } = ctx;
  const { small, cx, cy } = batteryGeom(ctx);
  const k = small ? 0.8 : 1;
  const pts: [number, number, number][] = [
    [0.25, -3, 0],
    [-2, 0.25, 1.2],
    [2, -0.25, 1.2],
    [-1.75, 3, 0],
  ];
  return polyline(pts.map(([x, y, r]) => [...p(cx + x * k, cy + y * k), s(r)] as [number, number, number]));
}

/** Battery charging: battery's empty body with a lightning bolt inside. No solid. Motion: the bolt pops on a state change. */
export default defineIcon({
  id: 'battery-charging',
  tier: 'standard',
  tags: ['battery', 'charge', 'charging', 'power', 'bolt', 'plugged'],
  category: 'devices',
  parts: (ctx) => ({
    ...batteryBody(ctx),
    bolt: part([bolt(ctx)], { origin: ctx.p(batteryGeom(ctx).cx, 12) }),
  }),
  motion: { recipes: [pop(['bolt'], 'state', 'charge')] },
});
