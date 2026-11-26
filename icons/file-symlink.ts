import { defineIcon, line, part, path, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { FILE, fileSheet } from './file-check.ts';
import { clearOf } from './camera.ts';

/** Badge centre (UI units): the rulebook badge (18 18) mirrored to the sheet's lower-left corner. */
const ALIAS_C: Vec = [6, 18];

/**
 * The alias mark (UI units), folder-symlink's numbers (`ALIAS`, not exported) moved from the folder's
 * corner (2.5 20) to the sheet's (4 21.5): tail a unit inside the left side, foot on the live area's
 * bottom, the turn 4.5 above the floor, tip 7.5 in from the side.
 */
const ALIAS = { x: FILE.l + 1, foot: 22, bend: 3.25, y: FILE.b - 4.5, tip: FILE.l + 7.5, wing: 2.5 } as const;

/**
 * folder-symlink's `aliasMark` on the sheet's corner: a short arrow rising from the corner's foot that
 * bends through one round quarter (handles 0.55 of the radius) and turns right, ending in arrow-right's
 * open 90° head (stroke `OVERRUN` short of the tip). Static: it marks the item, it does not travel into it.
 */
function aliasMark({ p }: Ctx): Element[] {
  const { x, foot, bend, y, tip, wing } = ALIAS;
  const pt = (a: number, b: number) => p(a, b).join(' ');
  const h = 0.55 * bend;
  const d = `M${pt(x, foot)}L${pt(x, y + bend)}C${pt(x, y + bend - h)} ${pt(x + bend - h, y)} ${pt(x + bend, y)}L${pt(tip - OVERRUN, y)}`;
  return [path(d), polyline([p(tip - wing, y - wing), p(tip, y), p(tip - wing, y + wing)])];
}

/**
 * File-symlink: the bare sheet with folder-symlink's alias mark as a corner badge on its lower-left corner,
 * the outline cut back around it with the badge gap (a stroke at 16). An unseen guard runs from the tail's
 * foot out past the left side so the corner leaves no stub. The macOS alias / Windows shortcut overlay,
 * matching folder-symlink. No solid.
 */
export default defineIcon({
  id: 'file-symlink',
  tier: 'standard',
  tags: ['document', 'symbolic link', 'shortcut', 'alias', 'link', 'reference'],
  category: 'files',
  parts: (ctx) => {
    const { p, grid, stroke } = ctx;
    const mark = aliasMark(ctx);
    const out = FILE.l - 1.5;
    const guard = [...mark, line(p(ALIAS.x, ALIAS.foot), p(out, ALIAS.foot)), line(p(out, ALIAS.foot), p(out, FILE.b - 3))];
    return {
      page: part(clearOf(ctx, fileSheet(ctx, { fill: false }), guard, Math.max(grid.badge.gap, stroke)), { origin: p(12, 12) }),
      badge: part(mark, { origin: p(...ALIAS_C) }),
    };
  },
});
