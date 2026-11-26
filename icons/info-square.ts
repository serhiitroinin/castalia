import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { smallQuestion } from './circle-help.ts';
import { infoMark } from './info.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * As in help-square, the box has more room than the ring: from 20px the "i" grows to 11.75 tall (help-square's
 * 12.75 less a unit, set 0.375 high, so the foot clears the box bottom by a stroke); 16px keeps the ring's mark.
 * The foot is a little wider than info's (3.25 each side) at every size, which keeps the boxed "i" clear of the
 * common drawing.
 */
const boxInfo = (ctx: Ctx) =>
  ctx.stroke / ctx.s(1) > 2 ? smallQuestion(ctx) : { bowl: 3.25, hook: 1.25, stem: 0.75, gap: 3.25, drop: -0.375 };

/** square-check's box holding info's "i". No solid (research/concepts.json). */
export default defineIcon({
  id: 'info-square',
  tier: 'lean',
  tags: ['information', 'about', 'details', 'notice', 'square', 'tip'],
  category: 'status',
  parts: (ctx) => ({ box: arrowBox(ctx), mark: part(infoMark(ctx, boxInfo(ctx), 3.25)) }),
});
