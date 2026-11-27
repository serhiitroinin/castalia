import { arc, circle, defineIcon, line, type Ctx } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';
import { EYE, is16 } from './smile.ts';

/**
 * Emoji-surprise: the face (circle's ring with the set's short upright eyes, smile's) wide-eyed: the eyes a little
 * lower and longer, brows arched high above them from 20, and a round "O" mouth. No solid.
 */
export default defineIcon({
  id: 'emoji-surprise',
  tier: 'standard',
  tags: ['surprised', 'shocked', 'wow', 'amazed', 'astonished', 'gasp'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const x = EYE.x;
    const [t, b] = [EYE.t + 0.5, EYE.b + 0.75];
    const mouthR = is16(ctx) ? 1.75 : 2;
    return ringMedia(ctx, [
      line(p(12 - x, t), p(12 - x, b)),
      line(p(12 + x, t), p(12 + x, b)),
      arc(p(12 - x, 8), s(2), 235, 305, { min: 20 }),
      arc(p(12 + x, 8), s(2), 235, 305, { min: 20 }),
      circle(p(12, 15.75), s(mouthR)),
    ]);
  },
});
