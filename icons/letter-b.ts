import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

/** A stroked capital B (UI units, centrelines): stem at `x`, cap line `t`, baseline `b`, waist `waist`. */
export interface BShape {
  readonly x: number;
  readonly t: number;
  readonly b: number;
  /** Right side of the upper bowl. */
  readonly top: number;
  /** Right side of the lower bowl (wider: the lower bowl carries the letter). */
  readonly bottom: number;
  /** Where the bowls meet the stem. */
  readonly waist: number;
}

/**
 * The B as one stroke: out along the waist, up the upper bowl, back along the cap line, down the stem, out along
 * the baseline and up the lower bowl to the waist again. The bowls are squircle boxes (the nested reach 3.5,
 * clamped to fit), the stem's corners are joints (reach 1.2), so the letter belongs to the boxed set rather
 * than to a type face.
 */
export function letterB({ p, s }: Ctx, { x, t, b, top, bottom, waist }: BShape) {
  return polyline([
    p(x, waist),
    [...p(top, waist), s(3.5)],
    [...p(top, t), s(3.5)],
    [...p(x, t), s(1.2)],
    [...p(x, b), s(1.2)],
    [...p(bottom, b), s(3.5)],
    [...p(bottom, waist), s(3.5)],
    p(x, waist),
  ]);
}

/** The plain B: cap height 16 (4–20), a book proportion, the waist just above the middle. */
export const PLAIN_B: BShape = { x: 6.75, t: 3.5, b: 20.5, top: 14.75, bottom: 17.5, waist: 11.25 };

/** Letter-b: a stroked capital B. A glyph: no solid. */
export default defineIcon({
  id: 'letter-b',
  tier: 'standard',
  glyph: true,
  tags: ['letter', 'capital', 'alphabet', 'character', 'initial', 'b'],
  category: 'text-editing',
  parts: (ctx) => ({ letter: part([letterB(ctx, PLAIN_B)]) }),
});
