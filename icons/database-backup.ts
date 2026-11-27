import { arc, defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { badgedDatabase, is16 } from './database.ts';
import { ARC_START, TIP } from './rotate-cw.ts';

/** Badge ring centre (UI units): folder-sync's, nudged up-left so the head stays in the live area. */
export const BACKUP_C: Vec = [17, 17];

/**
 * rotate-ccw's arrow shrunk to a corner badge: rotate-cw's arc (from `ARC_START` round to the tip at `TIP`)
 * mirrored to run counter-clockwise, head at the top left, on folder-sync's badge ring (R 4.5, 4.25 at 16) with
 * its short wings (2, 1.75 at 16). The stroke stops half arrow-right's overrun short of the tip.
 */
export function badgeRotateCcw(ctx: Ctx, c: Vec = BACKUP_C): Element[] {
  const { p, s } = ctx;
  const big = is16(ctx);
  const R = big ? 4.25 : 4.5;
  const W = big ? 1.75 : 2;
  const rad = (d: number) => (d * Math.PI) / 180;
  // Mirrored in x: a cw angle `a` lands at 180 − a.
  const tipDeg = 180 - TIP;
  const t = rad(tipDeg);
  const T: Vec = [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)];
  // Direction of travel at the tip: counter-clockwise tangent.
  const u: Vec = [Math.sin(t), -Math.cos(t)];
  const n: Vec = [-u[1], u[0]];
  const wing = (side: 1 | -1) => p(T[0] - W * u[0] + side * W * n[0], T[1] - W * u[1] + side * W * n[1]);
  const end = tipDeg + ((OVERRUN * 0.5) / R) * (180 / Math.PI);
  return [arc(p(...c), s(R), end, 180 - ARC_START + 360), polyline([wing(1), p(...T), wing(-1)])];
}

/**
 * Database-backup: database's cylinder with rotate-ccw's arrow as the corner badge (back up, restore), the
 * cylinder cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-backup',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'restore', 'snapshot', 'history'],
  category: 'dev',
  parts: (ctx) => badgedDatabase(ctx, badgeRotateCcw(ctx), BACKUP_C),
});
