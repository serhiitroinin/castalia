import { defineIcon, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The hand cursor (UI units, centrelines), one closed outline like a cartoon glove: the index finger standing up
 * (3.75 wide, so its inside holds a 20px stroke of air; round tip at y 3), three folded fingers in a row to its right as round knuckles stepping down
 * (tops at 9.5, 10.25, 11.25), the palm's right side rounding into a flat wrist at `w`, and the thumb (as wide as the finger) lying
 * out to the left at 45°, its round tip up against the index finger. The wrist is cut flat and closed by a cuff,
 * the link-cursor glove rather than a hand tapping.
 */
const handD = (w: number): string =>
  `M8.25 14.6V4.875a1.875 1.875 0 0 1 3.75 0V11a1.5 1.5 0 0 1 3 0V11.75a1.5 1.5 0 0 1 3 0V12.75a1.5 1.5 0 0 1 3 0V${w - 2.5}` +
  `a2.5 2.5 0 0 1 -2.5 2.5H${+(4.174 + w - 15.826).toFixed(3)}L4.174 15.826a1.875 1.875 0 0 1 2.652 -2.652Z`;

/**
 * The 16px hand: the finger widens to 4.5 and the three folded fingers merge into one wide knuckle (6.75
 * across), the thumb to 4.5, so every gap holds a 16px stroke of air; the wrist rises to 16.75 to make room for
 * a cuff 4.5 deep.
 */
const HAND_16 =
  'M8 13.6V5.25a2.25 2.25 0 0 1 4.5 0V12a3.375 3.375 0 0 1 6.75 0V14.25' +
  'a2.5 2.5 0 0 1 -2.5 2.5H7.25L4.41 13.91a2.25 2.25 0 0 1 3.18 -3.18Z';

/** The cuff under the wrist, down to 21.25 and two strokes deep (plus a quarter for pixel snapping) so its inside holds a stroke of air. */
function cuff(ctx: Ctx): { x: number; y: number; w: number; h: number; r: number } {
  if (is16(ctx)) return { x: 8, y: 16.75, w: 9, h: 4.5, r: 1.5 };
  const h = (2 * ctx.stroke) / ctx.s(1) + 0.25;
  return { x: 8.25, y: 21.25 - h, w: 10, h, r: 1.2 };
}

/**
 * Pointer: the hand cursor shown over links, a gloved hand with the index finger raised and a cuff at the wrist.
 * Distinct from mouse-pointer (the arrow cursor). 20 and 24 share the hand, its wrist set on the cuff. 16: HAND_16. No solid.
 */
export default defineIcon({
  id: 'pointer',
  tier: 'standard',
  tags: ['cursor', 'hand', 'click', 'link', 'mouse', 'select'],
  category: 'actions',
  parts: (ctx) => {
    const { s, p } = ctx;
    const { x, y, w, h, r } = cuff(ctx);
    return {
      hand: part(
        [path(transformPath(is16(ctx) ? HAND_16 : handD(y), { scale: s(1) })), roundedRect(...p(x, y), s(w), s(h), s(r))],
        { origin: p(10, 3.5) },
      ),
    };
  },
});
