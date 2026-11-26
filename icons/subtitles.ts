import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** closed-caption's caption box: the landscape keyline, 18.5 × 14.5 on centre, reach 4.5. */
export const BOX = { x: 2.75, y: 4.75, w: 18.5, h: 14.5, reach: 4.5 } as const;

/**
 * Caption rows, centred on the screen as subtitles are: a long line (x 7.25–16.75, two strokes of 16px
 * clear of the sides) over a short one (x 9.75–14.25). They sit low, a stroke of ink above the floor (24:
 * y 13 / 16.25); at 20 and 16 they rise to keep a stroke of ink between them and from the floor.
 */
export function captionRows({ p, s, stroke }: Ctx): Element[] {
  const k = stroke / s(1);
  const ys = k > 2 ? [10.25, 14.75] : k > 1.6 ? [11.75, 15.5] : [13, 16.25];
  return [line(p(7.25, ys[0]!), p(16.75, ys[0]!)), line(p(9.75, ys[1]!), p(14.25, ys[1]!))];
}

/** The caption box (closed-caption's). */
export const captionBox = ({ p, s }: Ctx): Element => roundedRect(...p(BOX.x, BOX.y), s(BOX.w), s(BOX.h), s(BOX.reach));

/**
 * Subtitles: closed-caption's box holding two centred rows of caption text in its lower half, long over
 * short. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'subtitles',
  tier: 'standard',
  tags: ['captions', 'transcript', 'video', 'text', 'accessibility', 'dialogue'],
  category: 'media',
  parts: (ctx) => ({
    box: part([captionBox(ctx)]),
    rows: part(captionRows(ctx)),
  }),
});
