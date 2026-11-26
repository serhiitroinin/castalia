import { defineIcon, elementGeometry, geometry as G, part, polygon, polyline, type Ctx, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { FOLDER, is16 } from './folder-check.ts';

/**
 * The open folder (UI units). folder.ts's left wall, tab (reach 3.5, step 1.2) and top, the right wall
 * pulled in to `backR` and stopping at the flap. The front flap is tipped forward: its top edge on
 * folder.ts's flap line (`FOLDER.flapY`), from `flapL` out to `flapR` (past the back, as if it swung out),
 * its sides leaning `lean` to the left down to the floor.
 */
const OPEN = { backR: 19.5, flapL: 7.5, flapR: 22, lean: 4.5 } as const;

/** The open folder's silhouette: back wall, tab, top, short right wall, then the flap's right side and floor. */
function openBody({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, t, b, tabT, tabR, tabX, flapY } = FOLDER;
  const { backR, flapR, lean } = OPEN;
  return polygon(
    [
      [...p(l, tabT), s(3.5)],
      [...p(tabR, tabT), s(1.2)],
      [...p(tabX, t), s(1.2)],
      [...p(backR, t), s(3.5)],
      [...p(backR, flapY), s(0)],
      [...p(flapR, flapY), s(1.5)],
      [...p(flapR - lean, b), s(2)],
      [...p(l, b), s(3.5)],
    ],
    options,
  );
}

/**
 * The flap's top edge and leaning left side, inside the silhouette: from the back's right wall along the
 * flap line to `flapL` (reach 1.5), then down the lean toward the bottom-left corner, stopping where it
 * would come within a stroke of ink (plus a quarter for snapping) of the outline. At 16 the corner sits 1.5
 * further in so a run of the lean survives. Knocked out in solid.
 */
function flapEdge(ctx: Ctx, outline: Subpath, options: { knock?: boolean } = {}): Element {
  const { p, s, stroke } = ctx;
  const { b, flapY } = FOLDER;
  const { backR, lean } = OPEN;
  // 16: the flap's top-left corner moves in so its lean still shows before the stroke-wide gap to the wall.
  const flapL = is16(ctx) ? OPEN.flapL + 1.5 : OPEN.flapL;
  const top = p(flapL, flapY);
  const foot = p(flapL - lean, b);
  const clear = 2 * stroke + s(0.25);
  let k = 0;
  for (let i = 1; i <= 200; i++) {
    const q: Vec = G.add(top, G.mul(G.sub(foot, top), i / 200));
    if (G.nearestOnSubpath(outline, q).distance < clear) break;
    k = i / 200;
  }
  const end: Vec = G.add(top, G.mul(G.sub(foot, top), k));
  return polyline([p(backR, flapY), [...top, s(1.5)], end], options);
}

/**
 * Folder-open: folder.ts opened, the front flap tilted forward over the back. One silhouette stroke (back,
 * tab and the tipped flap's outer edges) and the flap's top and leaning left edge inside it, ending a stroke
 * short of the left wall so the two never run together. Solid: the silhouette fills, the flap edge is cut out,
 * as folder.ts's flap line. Motion: pops on open, as folder.ts.
 */
export default defineIcon({
  id: 'folder-open',
  tier: 'standard',
  tags: ['directory', 'open', 'browse', 'explore', 'expand', 'files'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const body = openBody(ctx, { fill: true });
    const [outline] = elementGeometry(body, ctx.grid);
    return {
      folder: part([body, flapEdge(ctx, outline!, { knock: true })], { origin: ctx.p(12, 12) }),
    };
  },
  motion: { recipes: [pop(['folder'], 'state', 'open')] },
});
