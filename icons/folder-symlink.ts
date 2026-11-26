import { defineIcon, line, part, path, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { folderClearOf } from './folder-check.ts';

/** Badge centre (UI units): the rulebook badge (18 18) mirrored to the folder's lower-left corner. */
export const ALIAS_C: Vec = [6, 18.5];

/** The alias mark (UI units): tail foot on the live area's bottom, bend start, bend radius, head row and tip, wing. */
const ALIAS = { x: 3.5, foot: 22, bend: 3.25, y: 15.5, tip: 10, wing: 2.5 } as const;

/**
 * The alias mark (UI units), the OS shortcut overlay: a short arrow rising from the corner's foot that bends
 * through one round curve and turns right, ending in arrow-right's open 90° head
 * (stroke `OVERRUN` short of the tip). Static: it sits on the corner, not across a wall.
 */
export function aliasMark({ p }: Ctx): Element[] {
  const { x, foot, bend, y, tip, wing } = ALIAS;
  const pt = (a: number, b: number) => p(a, b).join(' ');
  // A round quarter turn (handles 0.55 of the radius), up into right.
  const h = 0.55 * bend;
  const d = `M${pt(x, foot)}L${pt(x, y + bend)}C${pt(x, y + bend - h)} ${pt(x + bend - h, y)} ${pt(x + bend, y)}L${pt(tip - OVERRUN, y)}`;
  return [path(d), polyline([p(tip - wing, y - wing), p(tip, y), p(tip - wing, y + wing)])];
}

/**
 * Folder-symlink: folder-check's folder (no flap or label) with the alias mark as a corner badge on its
 * lower-left corner, the outline cut back around it with the badge gap (a stroke at 16), as folder-share.
 * An unseen guard runs from the tail's foot out past the left wall so the corner leaves no stub. The macOS
 * alias / Windows shortcut convention: a link marker on the item, not an arrow travelling into it. No solid.
 */
export default defineIcon({
  id: 'folder-symlink',
  tier: 'standard',
  tags: ['directory', 'symbolic link', 'shortcut', 'alias', 'link', 'reference'],
  category: 'files',
  parts: (ctx) => {
    const { p, grid, stroke } = ctx;
    const mark = aliasMark(ctx);
    const guard = [...mark, line(p(ALIAS.x, ALIAS.foot), p(1, ALIAS.foot)), line(p(1, ALIAS.foot), p(1, 17))];
    return {
      folder: part(folderClearOf(ctx, guard, Math.max(grid.badge.gap, stroke)), { origin: p(12, 12) }),
      badge: part(mark, { origin: p(...ALIAS_C) }),
    };
  },
});
