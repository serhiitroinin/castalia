import { defineIcon, elementGeometry, geometry as G, line, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { fileSheet, is16, strokeK } from './file-check.ts';

/**
 * Letters on file.ts's sheet (UI units, centrelines). The letters stand on the live area's floor (21.25),
 * `capHeight` tall, centred across; the sheet is cut back a stroke (the badge gap at 24) from the whole band
 * the letters stand in, so its floor and lower sides give way and the letters read as a label across the foot.
 * Letters are built from straight stems and bars a stroke apart (min-gap) and arcs for every round, so the
 * letters themselves can sit closer than two strokes only where the near sides are arcs.
 */
export const LETTER_B = 21.25;
export const capHeight = (ctx: Ctx): number => (is16(ctx) ? 9 : strokeK(ctx) > 1.6 ? 8.5 : 8);

const n = (v: number): string => String(Math.round(v * 1e4) / 1e4);
const d = (ctx: Ctx, data: string): Element => path(transformPath(data, { scale: ctx.s(1) }));

/** "J": a stem from the top down into a hook of radius `r`, ending pointing up at `x - 2r`. */
export function letterJ(ctx: Ctx, x: number, r: number): Element {
  const t = LETTER_B - capHeight(ctx);
  return d(ctx, `M${n(x)} ${n(t)}V${n(LETTER_B - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x - 2 * r)} ${n(LETTER_B - r)}`);
}

/** "S" from `x0` to `x1`: three bars (top, middle, floor) joined by half rounds of a quarter the height. */
export function letterS(ctx: Ctx, x0: number, x1: number): Element {
  const h = capHeight(ctx);
  const t = LETTER_B - h;
  const r = h / 4;
  const m = t + h / 2;
  return d(
    ctx,
    `M${n(x1)} ${n(t)}H${n(x0 + r)}A${n(r)} ${n(r)} 0 0 0 ${n(x0 + r)} ${n(m)}H${n(x1 - r)}` +
      `A${n(r)} ${n(r)} 0 0 1 ${n(x1 - r)} ${n(LETTER_B)}H${n(x0)}`,
  );
}

/** "P" with its stem at `x` and its bowl `w` wide over the top half (a half round where `w` is half its height). */
export function letterP(ctx: Ctx, x: number, w: number): Element {
  const h = capHeight(ctx);
  const t = LETTER_B - h;
  const r = h / 4;
  const m = t + h / 2;
  const flat = Math.max(0, w - r);
  return d(ctx, `M${n(x)} ${n(LETTER_B)}V${n(t)}H${n(x + flat)}A${n(r)} ${n(r)} 0 0 1 ${n(x + flat)} ${n(m)}H${n(x)}`);
}

/** "H" with stems at `x0` and `x1` and its bar at half height. */
export function letterH(ctx: Ctx, x0: number, x1: number): Element[] {
  const { p } = ctx;
  const h = capHeight(ctx);
  const t = LETTER_B - h;
  const m = t + h / 2;
  return [polyline([p(x0, t), p(x0, LETTER_B)]), polyline([p(x1, t), p(x1, LETTER_B)]), polyline([p(x0, m), p(x1, m)])];
}

/** The sheet cut back around `letters`, scraps shorter than two strokes dropped, with the letters as `label`. */
export function letteredFile(ctx: Ctx, letters: readonly Element[]) {
  const { grid, stroke } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  // The whole band the letters stand in clears the sheet, so the page ends in one line above the label.
  const t = LETTER_B - capHeight(ctx);
  const band = Array.from({ length: Math.ceil(LETTER_B - t) + 1 }, (_, i) => line(ctx.p(2, Math.min(t + i, LETTER_B)), ctx.p(22, Math.min(t + i, LETTER_B))));
  const page = clearOf(ctx, fileSheet(ctx, { fill: false }), [...letters, ...band], gap).flatMap((el) => {
    const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
    return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
  });
  return { page: part(page, { origin: ctx.p(12, 12) }), label: part([...letters], { origin: ctx.p(12, LETTER_B - capHeight(ctx) / 2) }) };
}

/**
 * JavaScript: the sheet with "JS" across its foot (no logo). J: a stem and hook (radius 2.25 at 16, 2 above);
 * S: three bars and two half rounds; a gap of 3.75 at 16 (where the J's stem faces the S's rounds), 3.5 above.
 * No solid.
 */
export default defineIcon({
  id: 'javascript',
  tier: 'standard',
  tags: ['js', 'script', 'code', 'file', 'programming', 'language'],
  category: 'dev',
  parts: (ctx) => {
    const small = is16(ctx);
    const r = small ? 2.25 : 2;
    const gap = small ? 3.75 : 3.5;
    const ws = 6;
    const total = 2 * r + gap + ws;
    const x0 = 12 - total / 2;
    const xj = x0 + 2 * r;
    return letteredFile(ctx, [letterJ(ctx, xj, r), letterS(ctx, xj + gap, xj + gap + ws)]);
  },
});
