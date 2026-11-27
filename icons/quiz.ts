import { defineIcon, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { smallQuestion } from './circle-help.ts';
import { questionMark } from './help.ts';

/** Front card (UI units): left, top, side; the back card is the same card moved up and right by `step`. */
const CARD = { x: 3, y: 7.5, side: 13.75, reach: 3.5, step: 4.5 } as const;

/**
 * Quiz: a card holding help's question mark (circle-help's small mark), with a second card behind it whose top
 * and right edges show above and beside it, like the next question in a deck. No solid.
 */
export default defineIcon({
  id: 'quiz',
  tier: 'standard',
  tags: ['question', 'test', 'exam', 'assessment', 'questionnaire', 'trivia'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { x, y, side, reach, step } = CARD;
    const cx = x + side / 2;
    const cy = y + side / 2;
    // help's mark is drawn about (12, 12): move it into the card by shifting the point map.
    const shifted: Ctx = { ...ctx, p: (u: number, v: number) => p(u + cx - 12, v + cy - 12) };
    return {
      back: part([
        polyline([p(x + step, y - step), [...p(x + side + step, y - step), s(reach)], p(x + side + step, y + side - step)]),
      ]),
      card: part([roundedRect(...p(x, y), s(side), s(side), s(reach))]),
      mark: part(questionMark(shifted, { ...smallQuestion(ctx), drop: -0.25 })),
    };
  },
});
