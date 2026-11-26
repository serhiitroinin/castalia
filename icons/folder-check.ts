import {
  defineIcon,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  polygon,
  polyline,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';
import { insideOf } from './image.ts';

/**
 * folder.ts's numbers (it exports none; copied as is), UI units, centrelines. Body 19 × 13.5
 * (x 2.5–21.5, y 6.5–20, reach 4.5) with the tab on the left: up to `tabT` (reach 3.5 at the top-left
 * corner), across to `tabR`, a soft step (reach 1.2 at both joints) down to the body's top at `tabX`.
 * The front flap is a line at `flapY` (from 20px), the label a short line at `labelY` (from 24px).
 */
export const FOLDER = {
  l: 2.5,
  r: 21.5,
  t: 6.5,
  b: 20,
  tabT: 4,
  tabR: 9.5,
  tabX: 11.8,
  flapY: 10.5,
  labelY: 15.5,
  labelL: 15,
  labelR: 18,
} as const;

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/** The folder's silhouette as folder.ts draws it: one closed squircle polygon, tab and body; `fill` in solid. */
export function folderBody({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b, tabT, tabR, tabX } = FOLDER;
  return polygon(
    [
      [...p(l, tabT), s(3.5)],
      [...p(tabR, tabT), s(1.2)],
      [...p(tabX, t), s(1.2)],
      [...p(r, t), s(4.5)],
      [...p(r, b), s(4.5)],
      [...p(l, b), s(4.5)],
    ],
    options,
  );
}

/** folder.ts's interior lines: the front flap (from 20px) and the label (from 24px), knocked out in solid. */
export function folderDetails({ p }: Ctx): Element[] {
  const { l, r, flapY, labelY, labelL, labelR } = FOLDER;
  return [
    line(p(l, flapY), p(r, flapY), { knock: true, min: 20 }),
    line(p(labelL, labelY), p(labelR, labelY), { knock: true, min: 24 }),
  ];
}

/** folder.ts exactly (byte-identical compile): one `folder` part, silhouette (filled in solid), flap and label. */
export function folderParts(ctx: Ctx) {
  return { folder: part([folderBody(ctx, { fill: true }), ...folderDetails(ctx)]) };
}

/**
 * Centre of a mark in the folder (UI units): across the middle, halfway down the body (6.5–20). Marked
 * folders drop the flap and label, so the mark has the whole body, as file-* marks have the sheet.
 */
export const FOLDER_MARK_C: Vec = [12, (FOLDER.t + FOLDER.b) / 2];

/**
 * Room for a centred mark (UI units, centreline half-extents about `FOLDER_MARK_C`) keeping a stroke of
 * ink gap to the body's edges: down 3.75 / 3.15 / 2.25 at 24 / 20 / 16, across 7.5 / 6.9 / 6.
 */
export function folderRoom(ctx: Ctx): { across: number; down: number } {
  const k = strokeK(ctx);
  return { across: (FOLDER.r - FOLDER.l) / 2 - 2 * k, down: (FOLDER.b - FOLDER.t) / 2 - 2 * k };
}

/** Arm of a symmetric mark (plus, x, minus) in the folder: circle-plus's 4, shrunk to the body's height. */
export function folderMarkArm(ctx: Ctx): number {
  const { across, down } = folderRoom(ctx);
  return Math.min(markArm, across, down);
}

/** Marks are knocked out of the filled folder in solid. */
export const knockIf = (ctx: Ctx): { knock?: true } => (ctx.solid ? { knock: true } : {});

/** `els` with `knock` set in solid, so a mark borrowed from another icon is cut out of the filled folder. */
export function knocked(ctx: Ctx, els: readonly Element[]): Element[] {
  return ctx.solid ? els.map((el) => ({ ...el, options: { ...el.options, knock: true } }) as Element) : [...els];
}

/**
 * `ctx` with `p` and `s` remapped so a mark authored about (12, 12) at full size lands on `c` scaled by `f`
 * (the stroke stays the same). Use it to shrink an existing glyph (check, exclamation, arrow) into the folder.
 * Marks that branch on the stroke (`is16`) must read it from the original ctx, not this one.
 */
export function inFolder(ctx: Ctx, c: Vec = FOLDER_MARK_C, f = 1): Ctx {
  return {
    ...ctx,
    p: (x: number, y: number) => ctx.p(c[0] + (x - 12) * f, c[1] + (y - 12) * f),
    s: (n: number) => ctx.s(n * f),
  } as Ctx;
}

/** Samples along element centrelines (grid units) with their ink radius. */
function inkSamples({ grid, stroke }: Ctx, els: readonly Element[]): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / (0.1 * grid.scale)));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/** Smallest ink gap (UI units) between `mark` and the folder's outline (outline sampled every 0.05 units). */
export function folderGap(ctx: Ctx, mark: readonly Element[]): number {
  const outline: Vec[] = [];
  for (const sp of elementGeometry(folderBody(ctx), ctx.grid)) {
    const L = G.subpathLength(sp);
    const n = Math.ceil(L / ctx.s(0.05));
    for (let i = 0; i < n; i++) outline.push(G.subpathPointAt(sp, (i / n) * L));
  }
  let gap = Infinity;
  for (const { q, r } of inkSamples(ctx, mark)) {
    for (const o of outline) gap = Math.min(gap, G.dist(o, q) - r - ctx.stroke / 2);
  }
  return gap / ctx.s(1);
}

/**
 * The largest scale `f` in [lo, hi] for which `make(f)` keeps at least a stroke of ink (plus `margin` for
 * pixel snapping, UI units) clear of the folder's outline. Centred marks use it to stay at their own size
 * at 24 and shrink only where the stroke crowds them (16).
 */
export function fitInFolder(ctx: Ctx, make: (f: number) => readonly Element[], hi = 1, lo = 0.2, margin = 0.25): number {
  const need = strokeK(ctx) + margin;
  if (folderGap(ctx, make(hi)) >= need) return hi;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 14; i++) {
    const m = (a + b) / 2;
    if (folderGap(ctx, make(m)) >= need) a = m;
    else b = m;
  }
  return Math.round(a * 1000) / 1000;
}

/** check.ts's mark at scale `f` of its 15 width, centred on `c`, heel reach 1.2. */
export function folderCheckAt(ctx: Ctx, f: number, c: Vec = FOLDER_MARK_C, options: { knock?: true } = {}): Element {
  const { p, s } = ctx;
  const [a, b, d] = scaledCheck(f).map(([x, y]) => [x + c[0] - 12, y + c[1] - 12 + 0.25 * f] as const);
  return polyline([p(...a!), [...p(...b!), s(1.2)], p(...d!)], options);
}

/** check.ts's mark centred in the folder: circle-plus's width (8) where it fits, shrunk to the room. */
export function folderCheck(ctx: Ctx, c: Vec = FOLDER_MARK_C): Element {
  const f = fitInFolder(ctx, (g) => [folderCheckAt(ctx, g, c)], (2 * markArm) / 15);
  return folderCheckAt(ctx, f, c, knockIf(ctx));
}

/** The folder without flap or label, with `mark` elements centred in it (knocked out in solid). */
export function markedFolder(ctx: Ctx, mark: readonly Element[], origin: Vec = FOLDER_MARK_C) {
  return {
    folder: part([folderBody(ctx, { fill: true })], { origin: ctx.p(12, 12) }),
    mark: part([...mark], { origin: ctx.p(...origin) }),
  };
}

/** Corner badge centre (UI units): the rulebook badge (18 18), over the body's lower-right corner. */
export const FOLDER_BADGE_C: Vec = [18, 18];

/**
 * The folder with a corner modifier (`glyph`, drawn bottom right, as badgedBook / badgedClipboard): the
 * outline cut back wherever it comes within the badge gap (a stroke at 16, where that is wider) of the
 * glyph's ink, via camera's `clearOf`. Flap and label are dropped. Solid: the filled folder is notched along
 * the same clearance line (traced round the glyph from `origin`, as heart-plus's `badgedHeart`) and the
 * glyph stays drawn as lines in the notch.
 */
export function badgedFolder(ctx: Ctx, glyph: readonly Element[], origin: Vec = FOLDER_BADGE_C) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  if (!ctx.solid) return { folder: part(clearOf(ctx, [folderBody(ctx)], glyph, gap), { origin: p(12, 12) }), badge };
  // Clearance from the glyph's centreline (dots: their rim) to the folder's centreline.
  const R = gap + stroke;
  const samples = inkSamples(ctx, glyph).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(folderBody(ctx), grid);
  const open = G.removeIntervals(sp!, G.insideIntervals(sp!, near)).reduce((x, y) =>
    G.subpathLength(y) > G.subpathLength(x) ? y : x,
  );
  const c = p(...origin);
  // The clearance line is star-shaped about the badge centre: find its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(6);
    for (let k = 0; k < 40; k++) {
      const m = (lo + hi) / 2;
      if (near(G.add(c, G.mul(u, m)))) lo = m;
      else hi = m;
    }
    return G.add(c, G.mul(u, (lo + hi) / 2));
  };
  const a = G.subpathStart(open);
  const b = G.subpathEnd(open);
  const ang = (q: Vec): number => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const t0 = ang(b);
  let ccw = ang(a) - t0;
  while (ccw <= 0) ccw += 2 * Math.PI;
  // Go from the end back to the start round the side that lies inside the folder.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 60)));
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return { folder: part([path(`${d}Z`, { fill: true })], { origin: p(12, 12) }), badge };
}

/**
 * The folder cut back around `guard` elements that cross its outline (a stroke of gap, as `badgedFolder`),
 * for marks that pass through a wall, such as folder-input's arrow. Outline only.
 */
export function folderClearOf(ctx: Ctx, guard: readonly Element[], gap = ctx.stroke): Element[] {
  return clearOf(ctx, [folderBody(ctx)], guard, gap);
}

/**
 * Folder-check: folder.ts's silhouette (flap and label dropped) with check.ts's mark centred in the body,
 * as wide as circle-plus's mark where it fits. The anchor for every folder-* icon: the folder drawing,
 * centred-mark placement and fitting, and the corner badge cut live here. Solid: the filled folder with the
 * check cut out. Motion: the check draws on.
 */
export default defineIcon({
  id: 'folder-check',
  tier: 'standard',
  tags: ['directory', 'done', 'approved', 'verified', 'completed', 'files'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFolder(ctx, [folderCheck(ctx)]),
  motion: { recipes: [drawOn(['mark'])] },
});

