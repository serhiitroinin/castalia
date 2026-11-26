import { defineIcon, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { clearOf } from './camera.ts';
import { clipboardParts, type Board, type Clip } from './clipboard-check.ts';
import { trim } from './image.ts';

/**
 * Front clipboard, drawn by clipboard's own construction at a smaller size: board 13.25×12.5 (reach 3.5
 * all round) in the lower right, clip 6.25×4.5 straddling its top edge.
 */
export const FRONT: { board: Board; clip: Clip } = {
  board: { x0: 8, y0: 8.75, x1: 21.25, y1: 21.25, rt: 3.5, rb: 3.5 },
  clip: { x0: 11.5, y0: 6.5, x1: 17.75, y1: 11, r: 1.5 },
};
/** Back sheet: copy.ts's sheet (reach 3.5) offset up and left behind the front board; only its top-left L shows. */
export const BACK = { x: 2.75, y: 2.75, w: 13, h: 13, r: 3.5 } as const;

/** The back sheet, cut away inside the front clipboard and one stroke of ink clear of its outline (as copy.ts). */
function backSheet(ctx: Ctx, front: readonly Element[]): Element[] {
  const { p, s, r: _r, stroke } = ctx;
  const { board: b, clip: c } = FRONT;
  const within = (q: readonly [number, number], x0: number, y0: number, x1: number, y1: number): boolean =>
    q[0] > s(x0) && q[0] < s(x1) && q[1] > s(y0) && q[1] < s(y1);
  const sheet = roundedRect(...p(BACK.x, BACK.y), s(BACK.w), s(BACK.h), s(BACK.r));
  const cut = trim(ctx, sheet, (q) => within(q, b.x0, b.y0, b.x1, b.y1) || within(q, c.x0, c.y0, c.x1, c.y1));
  return clearOf(ctx, cut, front, stroke);
}

/**
 * Clipboard-copy: a smaller clipboard in front, lower right, with a plain sheet behind it, upper left, as
 * copy.ts stacks its two sheets; the back sheet stops a stroke short of the front. No solid. Motion: the
 * back sheet nudges up-left, as copy.
 */
export default defineIcon({
  id: 'clipboard-copy',
  tier: 'standard',
  tags: ['copy', 'duplicate', 'clone', 'paste', 'document', 'clipboard'],
  category: 'files',
  parts: (ctx) => {
    const front = clipboardParts(ctx, FRONT.board, FRONT.clip) as { board: { elements: Element[] }; clip: { elements: Element[] } };
    const ink = [...front.board.elements, ...front.clip.elements];
    return {
      back: part(backSheet(ctx, ink)),
      ...clipboardParts(ctx, FRONT.board, FRONT.clip),
    };
  },
  motion: { recipes: [nudge('back', [-Math.SQRT1_2, -Math.SQRT1_2])] },
});
