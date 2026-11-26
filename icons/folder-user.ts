import { circle, defineIcon, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { FOLDER, markedFolder, strokeK } from './folder-check.ts';

/**
 * The folder's owner, a bust standing on the body's bottom edge, centred across: user.ts's open rounded
 * shoulders (squarer at 16, as user.ts) with their feet on the bottom line, a stroke of ink gap, then the
 * head, which keeps a stroke of ink (about) clear of the body's top. Per size (UI units): head radius,
 * shoulder half-width and height.
 */
function owner(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const sixteen = k > 2;
  const [hr, w, h] = sixteen ? [1.25, 3.75, 2.75] : k > 1.6 ? [1.75, 4.25, 3] : [2, 4.5, 3.5];
  const cx = 12;
  const yb = FOLDER.b;
  const crown = yb - h;
  const hc = crown - 2 * k - hr;
  const [lift, pull] = sixteen ? [0.65, 0.6] : [0.575, 0.557];
  const d =
    `M${cx - w} ${yb}C${cx - w} ${yb - lift * h} ${cx - pull * w} ${crown} ${cx} ${crown}` +
    `S${cx + w} ${yb - lift * h} ${cx + w} ${yb}`;
  return [circle(p(cx, hc), s(hr)), path(transformPath(d, { scale: s(1) }))];
}

/**
 * Folder-user: the personal (home) folder. folder-check's bare folder (no flap or label) holding its
 * owner: a person centred in the body, shoulders resting on the bottom edge, as the folder's content
 * rather than a corner badge (a badge reads as shared). No solid.
 */
export default defineIcon({
  id: 'folder-user',
  tier: 'standard',
  tags: ['directory', 'personal', 'home', 'profile', 'account', 'owner'],
  category: 'files',
  parts: (ctx) => markedFolder(ctx, owner(ctx)),
});
