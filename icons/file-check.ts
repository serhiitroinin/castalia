import {
  defineIcon,
  elementGeometry,
  geometry as G,
  part,
  path,
  polygon,
  polyline,
  transformPath,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { clearOf } from './camera.ts';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';

/**
 * file.ts's numbers (it exports none; copied as is), UI units, centrelines. Page 16 × 19 (x 4–20,
 * y 2.5–21.5) with squircle corners (reach `r.outer`), the top-right corner cut from (`foldX`, top) to
 * (right, `foldY`) and the fold drawn inside it: down from the cut's top end, a quarter round of radius
 * `foldR`, across to the right edge.
 */
export const FILE = { l: 4, r: 20, t: 2.5, b: 21.5, foldX: 14, foldY: 8.5, foldR: 2.2 } as const;

/** The fold's path data (UI units): file.ts's `M14 2.5V6.3a2.2 2.2 0 0 0 2.2 2.2H20`. */
export const FOLD_D = `M${FILE.foldX} ${FILE.t}V${FILE.foldY - FILE.foldR}a${FILE.foldR} ${FILE.foldR} 0 0 0 ${FILE.foldR} ${FILE.foldR}H${FILE.r}`;

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/** The page outline (one closed squircle polygon, the fold corner cut); `fill` in solid. */
export function filePage({ p, r }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r: right, t, b, foldX, foldY } = FILE;
  return polygon([p(foldX, t), [...p(l, t), r.outer], [...p(l, b), r.outer], [...p(right, b), r.outer], p(right, foldY)], options);
}

/** The fold (knocked out of the filled page in solid). */
export function fileFold({ s }: Ctx): Element {
  return path(transformPath(FOLD_D, { scale: s(1) }), { knock: true });
}

/** The bare sheet as file.ts draws it: page (filled in solid) and fold. */
export function fileSheet(ctx: Ctx, { fill = true }: { fill?: boolean } = {}): Element[] {
  return [filePage(ctx, { fill }), fileFold(ctx)];
}

/** file.ts's text lines: the middle one from 20px, the short ones from 24px (knocked out in solid). */
export function fileText({ s }: Ctx): Element[] {
  const knock = { knock: true } as const;
  return [
    path(transformPath('M8 12.5h3', { scale: s(1) }), { ...knock, min: 24 }),
    path(transformPath('M8 15.5h8', { scale: s(1) }), { ...knock, min: 20 }),
    path(transformPath('M8 18.5h5', { scale: s(1) }), { ...knock, min: 24 }),
  ];
}

/** file.ts exactly (byte-identical compile): `page` and `text` parts. */
export function fileParts(ctx: Ctx) {
  return { page: part(fileSheet(ctx)), text: part(fileText(ctx)) };
}

/**
 * Centre of a mark on the sheet (UI units): across the page's middle, halfway between the fold's floor
 * (8.5) and the page's (21.5), so the mark sits in the open area under the fold.
 */
export const FILE_MARK_C: Vec = [12, (FILE.foldY + FILE.b) / 2];

/** Marks are knocked out of the filled page in solid. */
export const knockIf = (ctx: Ctx): { knock?: true } => (ctx.solid ? { knock: true } : {});

/**
 * `ctx` with `p` and `s` remapped so a mark authored about (12, 12) at full size lands on `c` scaled by `f`
 * (the stroke stays the same). Use it to shrink an existing glyph (check, plus, exclamation) onto the sheet.
 */
export function onSheet(ctx: Ctx, c: Vec = FILE_MARK_C, f = 1): Ctx {
  return {
    ...ctx,
    p: (x: number, y: number) => ctx.p(c[0] + (x - 12) * f, c[1] + (y - 12) * f),
    s: (n: number) => ctx.s(n * f),
  } as Ctx;
}

/** Samples along element centrelines (grid units), every `step` UI units, with their ink radius. */
function inkSamples({ grid, stroke }: Ctx, els: readonly Element[], step = 0.25): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / (step * grid.scale)));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/** The sheet's outline and fold as centreline points, cached per target (the sheet never changes). */
const sheetPoints = new Map<string, Vec[]>();
function sheetSamples(ctx: Ctx): Vec[] {
  const key = `${ctx.grid.scale}:${ctx.stroke}:${ctx.p(0, 0)}`;
  let pts = sheetPoints.get(key);
  if (!pts) {
    pts = inkSamples(ctx, fileSheet(ctx), 0.125).map(({ q }) => q);
    sheetPoints.set(key, pts);
  }
  return pts;
}

/** Smallest ink gap (UI units) between `mark` and the sheet's outline and fold. */
export function sheetGap(ctx: Ctx, mark: readonly Element[]): number {
  const sheet = sheetSamples(ctx);
  let gap = Infinity;
  for (const { q, r } of inkSamples(ctx, mark)) {
    for (const t of sheet) gap = Math.min(gap, Math.hypot(t[0] - q[0], t[1] - q[1]) - r - ctx.stroke / 2);
  }
  return gap / ctx.s(1);
}

/**
 * The largest scale `f` in [lo, hi] for which `make(f)` keeps at least a stroke of ink (plus `margin` for
 * pixel snapping, UI units) clear of the sheet's outline and fold. Marks centred on the sheet use it to
 * be as large as their own cap at 24 and shrink only where the stroke crowds them (16).
 */
export function fitOnSheet(ctx: Ctx, make: (f: number) => readonly Element[], hi = 1, lo = 0.2, margin = 0.25): number {
  const need = strokeK(ctx) + margin;
  if (sheetGap(ctx, make(hi)) >= need) return hi;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 10; i++) {
    const m = (a + b) / 2;
    if (sheetGap(ctx, make(m)) >= need) a = m;
    else b = m;
  }
  return Math.round(a * 1000) / 1000;
}

/**
 * Where a mark goes when its size matters more than its exact place. Tries centres from `FILE_MARK_C` up
 * to y = `top` and left to x = `left` (half steps; left of the fold a mark can rise past the fold's floor),
 * nearest first, and returns the first where `make(c, f)` fits at scale `enough` or more (`fitOnSheet`),
 * else the one that fits largest.
 */
export function placeOnSheet(
  ctx: Ctx,
  make: (c: Vec, f: number) => readonly Element[],
  { hi = 1, lo = 0.2, enough = hi, top = 12, left = 12 }: { hi?: number; lo?: number; enough?: number; top?: number; left?: number } = {},
): { c: Vec; f: number } {
  const [cx, cy] = FILE_MARK_C;
  const centres: Vec[] = [];
  for (let x = cx; x >= left - 1e-9; x -= 0.5) for (let y = cy; y >= top - 1e-9; y -= 0.5) centres.push([x, y]);
  centres.sort((u, v) => Math.hypot(u[0] - cx, u[1] - cy) - Math.hypot(v[0] - cx, v[1] - cy));
  let best = { c: FILE_MARK_C, f: -1 };
  for (const c of centres) {
    const f = fitOnSheet(ctx, (g) => make(c, g), hi, lo);
    if (f >= enough) return { c, f };
    if (f > best.f + 1e-3) best = { c, f };
  }
  return best;
}

/**
 * Arm of a symmetric mark (plus, x, minus) centred on `FILE_MARK_C`: circle-plus's 4 where the sheet has
 * room, shrunk until it keeps a stroke clear of the sides and the floor (3.5 at 24, 2.9 at 20, 2 at 16).
 */
export function fileMarkArm(ctx: Ctx, c: Vec = FILE_MARK_C): number {
  const k = strokeK(ctx);
  return Math.min(markArm, (FILE.r - FILE.l) / 2 - 2 * k, FILE.b - c[1] - 2 * k);
}

/** check.ts's mark on the sheet at scale `f` of its 15 width, centred on `c`, heel reach 1.2. */
export function sheetCheckAt(ctx: Ctx, f: number, c: Vec = FILE_MARK_C, options: { knock?: true } = {}): Element {
  const { p, s } = ctx;
  const [a, b, d] = scaledCheck(f).map(([x, y]) => [x + c[0] - 12, y + c[1] - 12] as const);
  return polyline([p(...a!), [...p(...b!), s(1.2)], p(...d!)], options);
}

/** check.ts's mark centred on the sheet: circle-plus's width (8) where it fits, shrunk to the room. */
export function sheetCheck(ctx: Ctx, c: Vec = FILE_MARK_C): Element {
  const f = fitOnSheet(ctx, (g) => [sheetCheckAt(ctx, g, c)], (2 * markArm) / 15);
  return sheetCheckAt(ctx, f, c, knockIf(ctx));
}

/** `els` with `knock` set in solid, so a mark borrowed from another icon is cut out of the filled page. */
export function knocked(ctx: Ctx, els: readonly Element[]): Element[] {
  return ctx.solid ? els.map((el) => ({ ...el, options: { ...el.options, knock: true } }) as Element) : [...els];
}

/**
 * A vertical arrow on the sheet (arrow-up's `arrowBetween`, its full 4.5 head wings, 3.5 at 16): its foot a stroke clear of
 * the page floor, its head end as high as it goes with the head's wings a stroke clear of the fold. Both
 * directions use the same span, so file-arrow-up and file-arrow-down are mirror images.
 */
export function sheetArrow(ctx: Ctx, dir: 'up' | 'down', x = 12, wing = is16(ctx) ? 3.5 : 4.5): Element[] {
  const k = strokeK(ctx);
  const bottom = FILE.b - 2 * k;
  let top = FILE.foldY;
  while (top < bottom - 2 * wing && sheetGap(ctx, arrowBetween(ctx, [x, bottom], [x, top], wing)) < k + 0.25) top += 0.25;
  return dir === 'up' ? arrowBetween(ctx, [x, bottom], [x, top], wing) : arrowBetween(ctx, [x, top], [x, bottom], wing);
}

/** The sheet (no text lines) with `mark` elements on it (knocked out in solid). */
export function markedFile(ctx: Ctx, mark: readonly Element[], origin: Vec = FILE_MARK_C) {
  return { page: part(fileSheet(ctx), { origin: ctx.p(12, 12) }), mark: part([...mark], { origin: ctx.p(...origin) }) };
}

/** Corner badge centre (UI units): the rulebook badge (18 18), over the page's lower-right corner. */
export const FILE_BADGE_C: Vec = [18, 18];

/**
 * The sheet with a corner modifier (`glyph`, drawn bottom right, as bell-plus / badgedBook): page and
 * fold cut back wherever they come within the badge gap (a stroke at 16, where that is wider) of the
 * glyph's ink, via camera's `clearOf`. Outline only.
 */
export function badgedFile(ctx: Ctx, glyph: readonly Element[], origin: Vec = FILE_BADGE_C) {
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  return {
    page: part(clearOf(ctx, fileSheet(ctx, { fill: false }), glyph, gap), { origin: ctx.p(12, 12) }),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Check for the corner badge: check.ts's mark at heart-check's badge width (6), centred on `c`
 * (a quarter lower, since the heel carries the weight).
 */
export function badgeCheck({ p, s }: Ctx, c: Vec = FILE_BADGE_C, w = 6): Element {
  const pts = scaledCheck(w / 15).map(([x, y]) => p(x - 12 + c[0], y - 12 + c[1] + 0.25));
  return polyline([pts[0]!, [...pts[1]!, s(1.2)], pts[2]!]);
}

/**
 * File-check: file.ts's sheet with check.ts's mark centred in the open area below the fold, as wide as
 * circle-plus's mark where it fits. The anchor for every file-* icon: sheet, mark placement and fitting,
 * and the corner badge cut live here. Solid: the filled sheet with the check cut out. Motion: the check
 * draws on.
 */
export default defineIcon({
  id: 'file-check',
  tier: 'standard',
  tags: ['document', 'verified', 'approved', 'done', 'valid', 'completed'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFile(ctx, [sheetCheck(ctx)]),
  motion: { recipes: [drawOn(['mark'])] },
});
