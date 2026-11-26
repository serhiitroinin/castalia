import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { FILE, fileSheet, is16, strokeK } from './file-check.ts';

/**
 * Zipper axis x on the sheet (UI units), left of the fold, as file-archive's column: 9.75 so the pull
 * keeps its counter at 20, 9.5 at 16 so the teeth keep a stroke clear of the fold.
 */
const zx = (ctx: Ctx): number => (is16(ctx) ? 9.5 : 9.75);
/** Tooth length either side of the spine, and the tallest pull. */
const TOOTH = 1.5;
const PULL_H = 5;
const MIN_BAR = 2.5;

/**
 * A zipper strip hanging from an edge at (`x`, `top`) (UI units): a spine down from the edge with teeth,
 * short ticks alternating left and right with a stroke of gap between them (the first a stroke of gap
 * under the edge), and the pull, a rounded tab a stroke of counter wide and up to 5 tall, a stroke clear of the
 * last tooth, of `floor` and of the side `wall` (centrelines it must stay a stroke of gap from). The spine joins the edge
 * and the pull, so nothing is cut. Shared by file-zip and folder-zip.
 */
export function zipperStrip(ctx: Ctx, x: number, top: number, floor: number, wall: number): Element[] {
  const { p, s, r } = ctx;
  const k = strokeK(ctx);
  const bottom = floor - 2 * k;
  // The pull keeps a stroke of gap to the side wall at `wall`; where that leaves no counter it is a bar
  // (file-archive's: a line under the spine, a stroke of gap below it, 2.5 tall at least), which leaves
  // room for another tooth.
  const tab = 2 * k + 0.25;
  const w = Math.min(tab, 2 * (Math.abs(x - wall) - 2 * k));
  const minPull = w < tab ? MIN_BAR : tab;
  // Teeth on the wall's side shrink to keep a stroke of gap to it; where under a quarter is left, they
  // move to the open side.
  const side = Math.sign(x - wall);
  const nearRoom = Math.abs(x - wall) - 2 * k;
  const teeth: Element[] = [];
  let y = top + 2 * k;
  for (let i = 0; y + 2 * k + minPull <= bottom; i++) {
    const towardWall = i % 2 === 0 && nearRoom >= 0.25;
    const end = towardWall ? x - side * Math.min(TOOTH, nearRoom) : x + side * TOOTH;
    teeth.push(line(p(x, y), p(end, y)));
    y += 2 * k;
  }
  const pullTop = y;
  const h = Math.min(PULL_H, bottom - pullTop);
  if (w < tab) return [line(p(x, top), p(x, pullTop - 2 * k)), ...teeth, line(p(x, pullTop), p(x, pullTop + h))];
  return [line(p(x, top), p(x, pullTop)), ...teeth, roundedRect(...p(x - w / 2, pullTop), s(w), s(h), r.detail)];
}

/**
 * File-zip: the sheet (outline whole) with a zipper strip hanging from its top edge left of the fold:
 * a spine with teeth alternating either side, ending in a pull. file-archive breaks the top edge with a
 * dashed column; here the zipper is drawn whole, teeth and all. No solid.
 */
export default defineIcon({
  id: 'file-zip',
  tier: 'standard',
  tags: ['zip', 'compressed', 'document', 'zipper', 'package', 'rar'],
  category: 'files',
  parts: (ctx) => ({
    page: part(fileSheet(ctx, { fill: false }), { origin: ctx.p(12, 12) }),
    zip: part(zipperStrip(ctx, zx(ctx), FILE.t, FILE.b, FILE.l), { origin: ctx.p(zx(ctx), 12) }),
  }),
});
