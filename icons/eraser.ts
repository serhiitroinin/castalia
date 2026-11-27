import { defineIcon, line, part, polygon, type Ctx, type Vec } from '@castalia/dsl';

/**
 * Eraser (UI units, centrelines): a block drawn level, x 4–20 × y 8–16 (corner reach 2), with the sleeve seam
 * at x 10 leaving the rubber end on the left, then turned 45° anticlockwise, as pencil, its centre landing at (11.5, 11.25) (the baseline weighs the
 * drawing down and right), so the rubber points down-left and its lowest corner rests on a baseline (y 19.74)
 * that runs out to x 20.
 */
const BLOCK = { l: 4, r: 20, t: 8, b: 16, seam: 10, reach: 2 } as const;
const BASE = { x1: 20 } as const;
/** Where the level drawing's centre lands: up and left of (12, 12), as the baseline weighs the drawing down-right. */
const AT: Vec = [11.5, 11.25];

/** A point of the level drawing turned 45° anticlockwise about the centre. */
function turn([x, y]: Vec): Vec {
  const [dx, dy] = [x - 12, y - 12];
  const c = Math.SQRT1_2;
  return [AT[0] + c * (dx + dy), AT[1] + c * (dy - dx)];
}

/** Eraser: a slanted rubber block on a baseline (what it has wiped). No solid. */
export default defineIcon({
  id: 'eraser',
  tier: 'standard',
  tags: ['erase', 'rubber', 'delete', 'clear', 'remove', 'wipe'],
  category: 'text-editing',
  parts: ({ p, s }: Ctx) => {
    const { l, r, t, b, seam, reach } = BLOCK;
    const q = (x: number, y: number): Vec => p(...turn([x, y]));
    const corner = turn([l, b]);
    return {
      eraser: part(
        [
          polygon([
            [...q(l, t), s(reach)],
            [...q(r, t), s(reach)],
            [...q(r, b), s(reach)],
            [...q(l, b), s(reach)],
          ]),
          line(q(seam, t), q(seam, b)),
        ],
        { origin: p(12, 12) },
      ),
      base: part([line(p(...corner), p(BASE.x1, corner[1]))]),
    };
  },
});
