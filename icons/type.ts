import { defineIcon, line, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The set's serif-free capitals for the text-format family (UI units, centrelines): a letter centred on `x`,
 * cap line `t`, baseline `b`, `half` its width. Shared by type, text-color, strikethrough, underline,
 * subscript, superscript and the text-* script variants, so every format icon is set in one face.
 */
export interface CapBox {
  readonly x: number;
  readonly t: number;
  readonly b: number;
  readonly half: number;
}

const n = (v: number): string => String(Math.round(v * 1e4) / 1e4);
const d = (ctx: Ctx, data: string, options = {}): Element => path(transformPath(data, { scale: ctx.s(1) }), options);

/** "T": a cap bar `2·half` wide and a stem from the bar to the baseline. */
export function letterT({ p }: Ctx, { x, t, b, half }: CapBox): Element[] {
  return [line(p(x - half, t), p(x + half, t)), line(p(x, t), p(x, b))];
}

/**
 * "A": baseline's letter (two legs from a soft apex at reach 2, the crossbar 0.71 of the way down, as on
 * baseline and overline), fitted to the box.
 */
export function letterA({ p, s }: Ctx, { x, t, b, half }: CapBox): Element[] {
  const k = 8.75 / 12.25;
  const bar = t + k * (b - t);
  const w = half * k;
  return [polyline([p(x - half, b), [...p(x, t), s(2)], p(x + half, b)]), line(p(x - w, bar), p(x + w, bar))];
}

/** "U": two stems from the cap line into a half round of radius `half`. */
export function letterU(ctx: Ctx, { x, t, b, half }: CapBox): Element {
  return d(ctx, `M${n(x - half)} ${n(t)}V${n(b - half)}A${n(half)} ${n(half)} 0 0 0 ${n(x + half)} ${n(b - half)}V${n(t)}`);
}

/**
 * A small "2" in the box (`x` its centre, `half` its half-width): list's digit 2 (a round top running down
 * to a flat foot), the round opened a little past the half so its terminal keeps clear of the diagonal.
 */
export function smallTwo(ctx: Ctx, { x, t, b, half }: CapBox): Element {
  const cy = t + half;
  const at = (deg: number): [number, number] => [x + half * Math.cos((deg * Math.PI) / 180), cy + half * Math.sin((deg * Math.PI) / 180)];
  const [sx, sy] = at(195);
  const [ex, ey] = at(15);
  return d(ctx, `M${n(sx)} ${n(sy)}A${n(half)} ${n(half)} 0 0 1 ${n(ex)} ${n(ey)}L${n(x - half)} ${n(b)}H${n(x + half)}`);
}

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

export type Script = 'sub' | 'super';

/**
 * A T with a small 2 beside it, high (superscript) or low (subscript), in the band `t`–`b`. The T sits left
 * (stem at 7.5); the 2 hugs the right edge, a 16px stroke of ink clear of the T's bar. Returns the letter
 * and the mark as separate element lists.
 */
export function scriptGlyph(ctx: Ctx, mode: Script, t: number, b: number): { letter: Element[]; mark: Element[] } {
  const small = strokeK(ctx) > 2;
  const h = b - t;
  const th = Math.min(6.75, Math.max(6, h * 0.42));
  const two: CapBox = { x: small ? 18.5 : 18, half: 2.25, t: mode === 'super' ? t - 0.5 : b - th, b: mode === 'super' ? t - 0.5 + th : b };
  const T: CapBox = { x: 7.5, half: small ? 4.25 : 5.25, t: mode === 'super' ? t + 2.5 : t, b };
  return { letter: letterT(ctx, T), mark: [smallTwo(ctx, two)] };
}

/** Type: a plain capital T on letter-b's cap height (4–20), the bar 14 wide. A glyph: no solid. */
export const TYPE_T: CapBox = { x: 12, t: 5.5, b: 21.25, half: 7 };

export default defineIcon({
  id: 'type',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'font', 'typography', 'typeface', 'letter', 'character'],
  category: 'text-editing',
  parts: (ctx) => ({ letter: part(letterT(ctx, TYPE_T)) }),
});
