import { defineIcon, part, path, polyline, roundedRect, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';

type P = readonly [number, number, number?];
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * clipboard.ts's open squircle path (it exports nothing; copied as is): squircle corners of reach `r`
 * along each edge, handles 0.8 to the vertex, with no 45% clamp so the short top edge keeps its reach.
 */
export function squirclePath(pts: readonly P[]): string {
  let d = `M${n(pts[0]![0])} ${n(pts[0]![1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y, r = 0] = pts[i]!;
    const next = pts[i + 1];
    if (!r || !next) {
      d += `L${n(x)} ${n(y)}`;
      continue;
    }
    const [px, py] = pts[i - 1]!;
    const u = (ax: number, ay: number): [number, number] => {
      const l = Math.hypot(ax - x, ay - y);
      return [(ax - x) / l, (ay - y) / l];
    };
    const [ix, iy] = u(px, py);
    const [ox, oy] = u(next[0], next[1]);
    const a = [x + ix * r, y + iy * r], b = [x + ox * r, y + oy * r];
    const k = 0.2 * r;
    if (Math.hypot(a[0]! - px, a[1]! - py) > 1e-6) d += `L${n(a[0]!)} ${n(a[1]!)}`;
    d += `C${n(x + ix * k)} ${n(y + iy * k)} ${n(x + ox * k)} ${n(y + oy * k)} ${n(b[0]!)} ${n(b[1]!)}`;
  }
  return d;
}

export interface Board { x0: number; y0: number; x1: number; y1: number; rt: number; rb: number }
export interface Clip { x0: number; y0: number; x1: number; y1: number; r: number }

/** clipboard.ts's numbers: board 15.5×16 (reach 3.5 top, 4.5 bottom), clip 7.5×5 (reach 1.5) straddling its top edge. */
export const BOARD: Board = { x0: 4.25, y0: 5.25, x1: 19.75, y1: 21.25, rt: 3.5, rb: 4.5 };
export const CLIP: Clip = { x0: 8.25, y0: 2.75, x1: 15.75, y1: 7.75, r: 1.5 };

/**
 * The clipboard drawn exactly as clipboard.ts draws it (byte-identical compile with the defaults).
 * Outline: board (open under the clip) + clip. Solid: one filled silhouette, the clip's lower outline cut
 * in as a groove. `board`/`clip` let clipboard-copy draw a smaller front board the same way.
 */
export function clipboardParts(ctx: Ctx, board: Board = BOARD, clip: Clip = CLIP) {
  const { p, s, solid } = ctx;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  const { x0, y0, x1, y1, rt, rb } = board;
  const around: P[] = [
    [clip.x0, y0],
    [x0, y0, rt],
    [x0, y1, rb],
    [x1, y1, rb],
    [x1, y0, rt],
    [clip.x1, y0],
  ];
  if (solid) {
    return {
      board: part([
        path(T(`${squirclePath([...around, [clip.x1, clip.y0, clip.r], [clip.x0, clip.y0, clip.r], [clip.x0, y0]])}Z`), { fill: true }),
        path(T(squirclePath([[clip.x0, y0], [clip.x0, clip.y1, clip.r], [clip.x1, clip.y1, clip.r], [clip.x1, y0]])), { knock: true }),
      ]),
    };
  }
  return {
    board: part([path(T(squirclePath(around)))]),
    clip: part([roundedRect(...p(clip.x0, clip.y0), s(clip.x1 - clip.x0), s(clip.y1 - clip.y0), s(clip.r))]),
  };
}

/** Centre of a mark on the board: centred across, halfway between the clip's lower edge and the board's floor (14.5). */
export const MARK_C: Vec = [12, (CLIP.y1 + BOARD.y1) / 2];

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Room for a mark (UI units, centreline half-extents about `MARK_C`) keeping a stroke of ink gap to the
 * board's sides, the clip and the floor: across 4.75 / 4.15 / 3.25, down 3.75 / 3.15 / 2.25 (24 / 20 / 16).
 */
export function markRoom(ctx: Ctx): { across: number; down: number } {
  const k = strokeK(ctx);
  return { across: (BOARD.x1 - BOARD.x0) / 2 - 2 * k, down: (BOARD.y1 - CLIP.y1) / 2 - 2 * k };
}

/** circle-plus's arm (4), shrunk to the room on the board. */
export const markArmFor = (ctx: Ctx): number => {
  const { across, down } = markRoom(ctx);
  return Math.min(markArm, across, down);
};

/** Marks are knocked out of the filled board in solid. */
export const knockIf = (ctx: Ctx): { knock?: true } => (ctx.solid ? { knock: true } : {});

/** check.ts's mark centred on the board: circle-plus's width where it fits, held to the room's height. */
export function boardCheck(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { across, down } = markRoom(ctx);
  const w = Math.min(2 * Math.min(markArm, across), (2 * down * 15) / 11);
  const [a, b, c] = scaledCheck(w / 15).map(([x, y]) => [x + MARK_C[0] - 12, y + MARK_C[1] - 12] as const);
  return polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)], knockIf(ctx));
}

/** The clipboard with `mark` elements on the board (knocked out in solid). */
export function markedClipboard(ctx: Ctx, mark: readonly Element[]) {
  return { ...clipboardParts(ctx), mark: part([...mark], { origin: ctx.p(...MARK_C) }) };
}

/**
 * Clipboard-check: clipboard.ts with check.ts's mark centred on the board below the clip, as wide as
 * circle-plus's mark where it fits. Shares the clipboard drawing and mark sizing with every clipboard-*.
 * Solid: clipboard's filled silhouette with the check cut out. Motion: the check draws on.
 */
export default defineIcon({
  id: 'clipboard-check',
  tier: 'standard',
  tags: ['done', 'completed', 'approved', 'task', 'checklist', 'verified'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedClipboard(ctx, [boardCheck(ctx)]),
  motion: { recipes: [drawOn(['mark'])] },
});
