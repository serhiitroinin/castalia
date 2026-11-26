import { arc, defineIcon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { badgedFolder, is16 } from './folder-check.ts';

/** Badge ring centre (UI units): the rulebook badge, nudged up-left so the heads stay in the live area. */
export const SYNC_C: Vec = [17, 17];

/**
 * refresh's two chasing arrows (it exports none; its construction copied) shrunk to a corner badge: an arc
 * of radius `R` running clockwise to a tip, heads at the top left and bottom right with arrow-right's open
 * 90° head (short wings at this size), turned `LEAN` out of the tangent. The air between one tip and the
 * other tail is wider in degrees than refresh's 32°, so it stays a stroke wide on the small ring.
 */
export function syncArrows(ctx: Ctx, c: Vec = SYNC_C): Element[] {
  const { p, s } = ctx;
  const big = is16(ctx);
  const R = big ? 4.25 : 4.5;
  const WING = big ? 1.75 : 2;
  const LEAN = 15;
  const GAP = big ? 55 : 45;
  const rad = (d: number) => (d * Math.PI) / 180;
  const one = (tip: number): Element[] => {
    const a = rad(tip);
    const T: Vec = [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)];
    const h = a + Math.PI / 2 - rad(LEAN);
    const [ux, uy] = [Math.cos(h), Math.sin(h)];
    const [nx, ny] = [-uy, ux];
    const at = (back: number, out: number) => p(T[0] - back * ux + out * nx, T[1] - back * uy + out * ny);
    const end = tip - ((OVERRUN * 0.5) / R) * (180 / Math.PI);
    return [arc(p(...c), s(R), tip - 180 + GAP, end), polyline([at(WING, WING), p(...T), at(WING, -WING)])];
  };
  return [...one(250), ...one(70)];
}

/**
 * Folder-sync: folder-check's folder with refresh's two chasing arrows as the corner badge, the folder cut
 * back around them with the badge gap. No solid.
 */
export default defineIcon({
  id: 'folder-sync',
  tier: 'standard',
  tags: ['directory', 'synchronize', 'refresh', 'update', 'backup', 'cycle'],
  category: 'files',
  parts: (ctx) => badgedFolder(ctx, syncArrows(ctx), SYNC_C),
});
