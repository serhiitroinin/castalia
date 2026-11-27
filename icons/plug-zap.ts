import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { is16, plugGeom, plugParts } from './plug.ts';

/**
 * battery-charging's bolt (its points and soft 1.2 joints, copied: the helper there is not exported), centred
 * in the plug's body: scale 1 at 20 and 24, 0.8 at 16, as on the battery, so the two bolts match.
 */
function bolt(ctx: Ctx) {
  const { p, s } = ctx;
  const { cx, cy } = plugGeom(ctx);
  const k = is16(ctx) ? 0.8 : 1;
  const pts: [number, number, number][] = [
    [0.25, -3, 0],
    [-2, 0.25, 1.2],
    [2, -0.25, 1.2],
    [-1.75, 3, 0],
  ];
  return polyline(pts.map(([x, y, r]) => [...p(cx + x * k, cy + y * k), s(r)] as [number, number, number]));
}

/** Plug-zap: the plug exactly as drawn with battery-charging's bolt in its body. No solid. Motion: the bolt pops on a state change. */
export default defineIcon({
  id: 'plug-zap',
  tier: 'standard',
  tags: ['power', 'electric', 'charging', 'charger', 'lightning', 'energy', 'plug'],
  category: 'devices',
  parts: (ctx) => ({
    ...plugParts(ctx),
    bolt: part([bolt(ctx)], { origin: ctx.p(12, plugGeom(ctx).cy) }),
  }),
  motion: { recipes: [pop(['bolt'], 'state', 'charge')] },
});
