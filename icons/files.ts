import { defineIcon, elementGeometry, geometry as G, part, path, polygon, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { FILE, is16 } from './file-check.ts';
import { insideOf, trim } from './image.ts';

/**
 * Two file.ts sheets at 0.75 (12 × 14.25, fold 4.5, fold radius 1.65, corners `r.inner`), the front one
 * `STEP` down and left of the back. That way the back's dog-ear sits up and away from the front, beside
 * the front's own cut corner, and survives the trim at 16 (a hair over two strokes of centreline gap), so
 * both sheets read as documents (copy's stack runs the other way, with plain sheets). Top-left corners in
 * UI units; the pair spans 3.5–20.5 × 2.25–21.5.
 */
const F = 0.75;
const W = (FILE.r - FILE.l) * F;
const H = (FILE.b - FILE.t) * F;
const STEP = 5;
const FRONT: Vec = [3.5, 21.5 - H];
const BACK: Vec = [FRONT[0] + STEP, FRONT[1] - STEP];

/** file.ts's page at `F`, top-left at `o`: one squircle polygon with the fold corner cut; `fill` in solid. */
function smallPage({ p, r }: Ctx, o: Vec, options: { fill?: boolean } = {}): Element {
  const q = (x: number, y: number) => p(o[0] + (x - FILE.l) * F, o[1] + (y - FILE.t) * F);
  const { l, r: right, t, b, foldX, foldY } = FILE;
  return polygon([q(foldX, t), [...q(l, t), r.inner], [...q(l, b), r.inner], [...q(right, b), r.inner], q(right, foldY)], options);
}

/** file.ts's fold at `F` on the sheet at `o` (knocked out of the filled page in solid). */
function smallFold({ s }: Ctx, o: Vec, options: { knock?: boolean } = { knock: true }): Element {
  const { l, t, r: right, foldX, foldY, foldR } = FILE;
  const x = o[0] + (foldX - l) * F;
  const y = o[1];
  const R = foldR * F;
  const d = `M${x} ${y}V${o[1] + (foldY - t) * F - R}a${R} ${R} 0 0 0 ${R} ${R}H${o[0] + (right - l) * F}`;
  return path(transformPath(d, { scale: s(1) }), options.knock ? { knock: true } : {});
}

/**
 * Files: a stack of two dog-eared sheets. The front one, bottom left, is file.ts's sheet at 0.75 with its
 * fold; the back one, up and to the right, shows its top, cut corner, fold and right side, trimmed a stroke
 * of ink clear of the front one, as copy and folders trim theirs. Solid: the front sheet fills with the
 * fold cut out; the back stays a line.
 */
export default defineIcon({
  id: 'files',
  tier: 'standard',
  tags: ['documents', 'pages', 'stack', 'multiple', 'papers', 'collection'],
  category: 'files',
  solid: true,
  parts: (ctx: Ctx) => {
    const { stroke, grid } = ctx;
    const front = smallPage(ctx, FRONT, { fill: true });
    const frontSp = elementGeometry(front, grid)[0]!;
    const inFront = insideOf(frontSp);
    const clear = 2 * stroke;
    const hidden = (q: Vec): boolean => inFront(q) || G.nearestOnSubpath(frontSp, q).distance < clear;
    return {
      // 16: the back's fold closes up into a blot beside the front's, so its cut corner alone carries it.
      back: part([...trim(ctx, smallPage(ctx, BACK), hidden), ...(is16(ctx) ? [] : trim(ctx, smallFold(ctx, BACK, {}), hidden))]),
      front: part([front, smallFold(ctx, FRONT)]),
    };
  },
});
