import { defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgedDatabase, is16 } from './database.ts';

/** Bolt centre (UI units): in the corner, tips inside the live area. */
export const ZAP_C: Vec = [19, 18];

/**
 * battery-charging's bolt (its points and soft 1.2 joints, copied as plug-zap does: the helper there is not
 * exported) as a corner badge: scale 1.1 at 20 and 24, 1.2 at 16 (the zig-zag closes up at the heavier stroke otherwise).
 */
export function badgeBolt(ctx: Ctx, c: Vec = ZAP_C): Element[] {
  const { p, s } = ctx;
  const k = is16(ctx) ? 1.2 : 1.1;
  const pts: [number, number, number][] = [
    [0.25, -3, 0],
    [-2, 0.25, 1.2],
    [2, -0.25, 1.2],
    [-1.75, 3, 0],
  ];
  return [polyline(pts.map(([x, y, r]) => [...p(c[0] + x * k, c[1] + y * k), s(r)] as [number, number, number]))];
}

/**
 * Database-zap: database's cylinder with the lightning bolt as the corner badge, the cylinder cut back around
 * it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-zap',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'lightning', 'fast', 'cache'],
  category: 'dev',
  parts: (ctx) => badgedDatabase(ctx, badgeBolt(ctx), ZAP_C),
});
