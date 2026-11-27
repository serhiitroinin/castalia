import { defineIcon, path, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { is16 } from './book.ts';
import { markedPhone } from './phone.ts';

/**
 * book-lock's padlock (body reach 1.5 under an arched shackle) redrawn for the phone-* corner (UI units): body
 * 6 wide on x 15.25–21.25, its bottom at 9.5 so it keeps the badge gap to the mouthpiece (face y 13.25) and the
 * handset stays whole; shackle 4 wide, legs rising 1.25 to an arc topping out at y 2.25. 16: body 4.5 tall
 * with its bottom at 8.75 (the mouthpiece keeps its gap and the body a stroke of air inside), and the
 * shackle a plain arch 4.5 wide straight off the body, so its legs keep a stroke of air between them.
 */
export function cornerLock(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const big = is16(ctx);
  const [l, r] = [15.25, 21.25];
  const [t, b] = big ? [4.25, 8.75] : [5.5, 9.5];
  const half = big ? 2.25 : 2;
  const legTop = t - (big ? 0 : 1.25);
  const cx = (l + r) / 2;
  return [
    roundedRect(...p(l, t), s(r - l), s(b - t), s(1.5)),
    path(
      transformPath(`M${cx - half} ${t}V${legTop}a${half} ${half} 0 0 1 ${2 * half} 0V${t}`, { scale: s(1) }),
    ),
  ];
}

/**
 * Phone-lock: phone's handset with a padlock (book-lock's) in the top-right corner the handset curls round,
 * clear of both cups (markedPhone). Solid: the handset fills, the padlock stays drawn as lines beside it.
 */
export default defineIcon({
  id: 'phone-lock',
  tier: 'standard',
  tags: ['call', 'telephone', 'locked', 'private', 'secure', 'encrypted'],
  category: 'communication',
  solid: true,
  parts: (ctx) => markedPhone(ctx, cornerLock(ctx)),
});
