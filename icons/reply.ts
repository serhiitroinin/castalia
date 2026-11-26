import { defineIcon, part, path, polyline, type Ctx } from '@castalia/dsl';
import { OVERRUN, WING } from './arrow-up.ts';

/** Where the return arrow runs (UI units): head row, the tail's end, and the curve's handle share. */
export const REPLY = { row: 9.5, tailX: 20.5, tailY: 19, handle: 0.6 } as const;

/** arrow-right's open head pointing left with its tip at (`x`, REPLY.row): 4.5 wings. */
export function leftHead({ p }: Pick<Ctx, 'p'>, x: number) {
  return polyline([p(x + WING, REPLY.row - WING), p(x, REPLY.row), p(x + WING, REPLY.row + WING)]);
}

/**
 * The return arrow, shared with reply-all: a head pointing left at `tipX`, a straight shaft to
 * `bendX`, then one soft quarter curve (handles at 0.6 of the bend, rounder than a squircle corner)
 * down to the tail at (20.5, 19), which ends pointing straight down. Two strokes.
 */
export function replyArrow({ p }: Pick<Ctx, 'p'>, tipX: number, bendX: number) {
  const { row, tailX, tailY, handle } = REPLY;
  const pt = (x: number, y: number) => p(x, y).join(' ');
  const c1 = pt(bendX + handle * (tailX - bendX), row);
  const c2 = pt(tailX, tailY - handle * (tailY - row));
  return [
    path(`M${pt(tipX + OVERRUN, row)} L${pt(bendX, row)} C${c1} ${c2} ${pt(tailX, tailY)}`),
    leftHead({ p }, tipX),
  ];
}

/** A curved return arrow: head pointing left on top, the tail curving down at the right. No solid. */
export default defineIcon({
  id: 'reply',
  tier: 'standard',
  glyph: true,
  tags: ['answer', 'respond', 'message', 'mail', 'back', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(replyArrow(ctx, 3.5, 10.5)),
  }),
});
