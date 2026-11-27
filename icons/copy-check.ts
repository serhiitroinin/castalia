import { defineIcon, part, path, polyline, roundedRect, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';
import { knockIf, strokeK } from './clipboard-check.ts';
import { BADGE_C, badgeGap, cornerGlyph } from './_badge.ts';
import { notched } from './clock.ts';

type V = readonly [number, number];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/** copy.ts's squircle corner (it exports nothing; copied as is): reach `r`, handles 0.8 to the vertex, cut at `t`. */
function corner(a: V, v: V, b: V, t: number): string {
  const c1 = lerp(a, v, 0.8);
  const c2 = lerp(b, v, 0.8);
  const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
  const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
  const end = lerp(abc, bcd, t);
  return `C${n(ab[0])} ${n(ab[1])} ${n(abc[0])} ${n(abc[1])} ${n(end[0])} ${n(end[1])}`;
}

/** Largest t at which `f(point)` stays ≤ 0 along the corner (bisection; f is monotone on it). */
function cutAt(a: V, v: V, b: V, f: (q: V) => number): number {
  const at = (t: number): V => {
    const c1 = lerp(a, v, 0.8), c2 = lerp(b, v, 0.8);
    const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
    return lerp(lerp(ab, bc, t), lerp(bc, cd, t), t);
  };
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (f(at(m)) <= 0) lo = m;
    else hi = m;
  }
  return lo;
}

/** copy.ts's numbers: two 12.5×13.5 sheets (reach 3.5), the front one offset (6, 5). */
export const W = 12.5, H = 13.5, R = 3.5;
export const BACK = { x: 2.75, y: 2.75 } as const;
export const FRONT = { x: 8.75, y: 7.75 } as const;
/** Centre of the front sheet, where the copy-* marks sit. */
export const FRONT_C: Vec = [FRONT.x + W / 2, FRONT.y + H / 2];

/** copy.ts's back sheet: its top-left L, the far corners curling in to one stroke of ink gap from the front sheet. */
export function backSheet(stroke: number): string {
  const need = 2 * stroke + 0.25;
  const x0 = BACK.x, y0 = BACK.y, x1 = BACK.x + W, y1 = BACK.y + H;
  const blA: V = [x0, y1 - R], blV: V = [x0, y1], blB: V = [x0 + R, y1];
  const tBL = cutAt(blA, blV, blB, (q) => q[0] - (FRONT.x - need));
  const trA: V = [x1 - R, y0], trV: V = [x1, y0], trB: V = [x1, y0 + R];
  const tTR = cutAt(trA, trV, trB, (q) => q[1] - (FRONT.y - need));
  const reverse = (a: V, v: V, b: V, t: number): string => {
    const c1 = lerp(a, v, 0.8), c2 = lerp(b, v, 0.8);
    const ab = lerp(a, c1, t), bc = lerp(c1, c2, t), cd = lerp(c2, b, t);
    const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
    const end = lerp(abc, bcd, t);
    return `M${n(end[0])} ${n(end[1])}C${n(abc[0])} ${n(abc[1])} ${n(ab[0])} ${n(ab[1])} ${n(a[0])} ${n(a[1])}`;
  };
  return [
    reverse(blA, blV, blB, tBL),
    `V${n(y0 + R)}`,
    `C${n(x0)} ${n(y0 + 0.2 * R)} ${n(x0 + 0.2 * R)} ${n(y0)} ${n(x0 + R)} ${n(y0)}`,
    `H${n(x1 - R)}`,
    corner(trA, trV, trB, tTR),
  ].join('');
}

/**
 * The copy drawing. With no `mark` it is copy.ts byte for byte (front sheet with its two text lines from
 * 24px). With a `mark`, the text lines give way to it, centred on the front sheet.
 */
export function copyParts(ctx: Ctx, mark?: readonly Element[]) {
  const { p, s, stroke } = ctx;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  const sheet = roundedRect(...p(FRONT.x, FRONT.y), s(W), s(H), s(R), { fill: true });
  return {
    back: part([path(T(backSheet(stroke / s(1))))]),
    front: part(
      mark
        ? [sheet]
        : [sheet, path(T('M12.25 13h5.5'), { knock: true, min: 24 }), path(T('M12.25 16h3'), { knock: true, min: 24 })],
    ),
    ...(mark ? { mark: part([...mark], { origin: p(...FRONT_C) }) } : {}),
  };
}

/**
 * Room for a mark on the front sheet (centreline half-extents about `FRONT_C`), keeping a stroke of ink
 * gap to the sheet: across 3.25 / 2.65 / 1.75, down 3.75 / 3.15 / 2.25 (24 / 20 / 16).
 */
export function sheetRoom(ctx: Ctx): { across: number; down: number } {
  const k = strokeK(ctx);
  return { across: W / 2 - 2 * k, down: H / 2 - 2 * k };
}

/** circle-plus's arm, shrunk to the room on the front sheet. */
export const sheetArm = (ctx: Ctx): number => {
  const { across, down } = sheetRoom(ctx);
  return Math.min(markArm, across, down);
};

/** check.ts's mark on the front sheet, sized as clipboard-check sizes it (circle-plus's width, held to the room). */
export function sheetCheck(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { across, down } = sheetRoom(ctx);
  const w = Math.min(2 * Math.min(markArm, across), (2 * down * 15) / 11);
  const [a, b, c] = scaledCheck(w / 15).map(([x, y]) => [x + FRONT_C[0] - 12, y + FRONT_C[1] - 12] as const);
  return polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)], knockIf(ctx));
}

/** Corner badge centre (UI units): the rulebook badge (`_badge`'s 18 18), over the front sheet's lower-right corner. */
export const COPY_BADGE_C: Vec = BADGE_C;

/**
 * copy.ts whole (both sheets, the front one's text lines from 24px) with a corner modifier (`glyph`, `_badge`'s,
 * drawn bottom right, as badgedUser / badgedFile): the front sheet cut back wherever it comes within the badge gap
 * (a stroke at 16, where that is wider) of the glyph's ink, via camera's `clearOf`. A text line the glyph reaches
 * is shortened from its right end (quarter steps) until it is clear, and dropped under 2 long. The back sheet is
 * out of reach and stays as copy.ts draws it. Solid: the front sheet filled and notched along the same clearance
 * line (clock's `notched`), the text lines cut out, the glyph drawn as lines in the notch. The anchor for every
 * copy-* modifier.
 */
export function badgedCopy(ctx: Ctx, glyph: readonly Element[], origin: Vec = COPY_BADGE_C) {
  const { s } = ctx;
  const gap = badgeGap(ctx);
  const { back } = copyParts(ctx);
  const sheet = roundedRect(...ctx.p(FRONT.x, FRONT.y), s(W), s(H), s(R));
  const lines: Element[] = [];
  for (const [x0, y, x1] of [[12.25, 13, 17.75], [12.25, 16, 15.25]] as const) {
    const at = (x: number): Element =>
      path(transformPath(`M${x0} ${y}H${x}`, { scale: s(1) }), { knock: true, min: 24 });
    const clear = (el: Element): boolean => clearOf(ctx, [el], glyph, gap)[0] === el;
    let x = x1;
    while (x - x0 >= 2 && !clear(at(x))) x -= 0.25;
    if (x - x0 >= 2) lines.push(at(x));
  }
  const front = ctx.solid ? [notched(ctx, sheet, glyph, origin)] : clearOf(ctx, [sheet], glyph, gap);
  return {
    back,
    front: part([...front, ...lines]),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Copy-check: copy.ts's two sheets, text lines kept, with `_badge`'s corner check (the rulebook badge, as
 * user-check) at the front sheet's lower-right corner, the sheet cut back around it. Exports copy's construction
 * for every copy-*. Solid: the front sheet filled and notched. Motion: the check draws on.
 */
export default defineIcon({
  id: 'copy-check',
  tier: 'standard',
  tags: ['copied', 'duplicate', 'clone', 'done', 'success', 'checkmark'],
  category: 'files',
  solid: true,
  parts: (ctx) => badgedCopy(ctx, cornerGlyph(ctx, 'check')),
  motion: { recipes: [drawOn(['badge'])] },
});
