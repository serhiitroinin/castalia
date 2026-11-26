import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { BOX, captionBox } from './subtitles.ts';

/** The fallboard line across the top of the case, a third of the way down. */
const PANEL = 9.25;
/** Floor of the hanging black keys at 24 / 20. */
const KEY_FOOT = 14.25;

/**
 * x of the white-key dividers. 24 fits four white keys (4.625 apart). At 20 and 16 a black key's U has to keep
 * two strokes inside it and two strokes from its neighbours, so the board drops to three wider keys.
 */
function dividers(k: number): number[] {
  const n = k > 1.6 ? 3 : 4;
  return Array.from({ length: n - 1 }, (_, i) => BOX.x + ((i + 1) * BOX.w) / n);
}

/** The keyboard: dividers and black keys. A black key is an open U hanging from the fallboard over a divider. */
function keys({ p, s, stroke }: Ctx): Element[] {
  const k = stroke / s(1);
  const xs = dividers(k);
  const floor = BOX.y + BOX.h;
  // 24: black keys over the 1st and 3rd dividers (C♯ and F♯ of the pattern); 20: over the 1st; 16: none.
  const black = k > 2 ? [] : k > 1.6 ? [0] : [0, 2];
  const w = k > 1.6 ? 4 : 3.25;
  return xs.flatMap((x, i) => {
    if (!black.includes(i)) return [line(p(x, PANEL), p(x, floor))];
    return [
      polyline([p(x - w / 2, PANEL), p(x - w / 2, KEY_FOOT), p(x + w / 2, KEY_FOOT), p(x + w / 2, PANEL)]),
      line(p(x, KEY_FOOT), p(x, floor)),
    ];
  });
}

/**
 * Piano: the keyboard seen from the front, in closed-caption's landscape box. A fallboard line runs across the
 * upper third; below it the white keys are split by dividers, and black keys hang from the fallboard as open Us
 * whose dividers carry on to the floor. Four white keys and two black at 24, three and one at 20, three plain
 * keys at 16. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'piano',
  tier: 'rich',
  tags: ['keyboard', 'keys', 'instrument', 'music', 'pianist', 'classical'],
  category: 'media',
  parts: (ctx) => ({
    case: part([captionBox(ctx), line(ctx.p(BOX.x, PANEL), ctx.p(BOX.x + BOX.w, PANEL))]),
    keys: part(keys(ctx)),
  }),
});
