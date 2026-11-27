import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * The cap box of a letter set in circle-play's ring (UI units, centrelines): cap line `t`, baseline `b`, and
 * `half` the letter's width about x 12. Sized per drawing so the box's corners keep a stroke of ink clear of
 * the ring: 10 tall at 24 (and Display), 8.5 at 20, 7.5 at 16.
 */
export interface LetterBox {
  readonly t: number;
  readonly b: number;
  readonly half: number;
}

export function letterBox({ stroke, s }: Ctx): LetterBox {
  const k = stroke / s(1);
  if (k > 2) return { t: 8.25, b: 15.75, half: 2.5 };
  if (k > 1.6) return { t: 7.75, b: 16.25, half: 3 };
  return { t: 7, b: 17, half: 3.5 };
}

/**
 * circle-play's ring holding a stroke-drawn capital (or digit) built on `letterBox`. Shared by every
 * circle-letter-* icon and circle-number. The letter is knocked out, as the ring's other marks are.
 */
export function ringLetter(ctx: Ctx, letter: (box: LetterBox) => readonly Element[]) {
  const { ring, mark } = ringMedia(ctx, letter(letterBox(ctx)));
  return { ring, letter: mark };
}

/** Circle-letter-h: heading's H (two stems and a middle bar) set in the ring. No solid. */
export default defineIcon({
  id: 'circle-letter-h',
  tier: 'lean',
  tags: ['letter', 'h', 'hospital', 'heading', 'initial', 'monogram'],
  category: 'text-editing',
  parts: (ctx) =>
    ringLetter(ctx, ({ t, b, half }) => {
      const { p } = ctx;
      const [l, r] = [12 - half, 12 + half];
      return [line(p(l, t), p(l, b)), line(p(r, t), p(r, b)), line(p(l, (t + b) / 2), p(r, (t + b) / 2))];
    }),
});
