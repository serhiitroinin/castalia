import { defineIcon, part, path, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';

/*
 * pointer.ts's hand (it exports none; copied verbatim: handD, HAND_16, cuff). If pointer.ts starts exporting
 * its hand, import it from there instead.
 */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;
const handD = (w: number): string =>
  `M8.25 14.6V4.875a1.875 1.875 0 0 1 3.75 0V11a1.5 1.5 0 0 1 3 0V11.75a1.5 1.5 0 0 1 3 0V12.75a1.5 1.5 0 0 1 3 0V${w - 2.5}` +
  `a2.5 2.5 0 0 1 -2.5 2.5H${+(4.174 + w - 15.826).toFixed(3)}L4.174 15.826a1.875 1.875 0 0 1 2.652 -2.652Z`;
const HAND_16 =
  'M8 13.6V5.25a2.25 2.25 0 0 1 4.5 0V12a3.375 3.375 0 0 1 6.75 0V14.25' +
  'a2.5 2.5 0 0 1 -2.5 2.5H7.25L4.41 13.91a2.25 2.25 0 0 1 3.18 -3.18Z';
function cuff(ctx: Ctx): { x: number; y: number; w: number; h: number; r: number } {
  if (is16(ctx)) return { x: 8, y: 16.75, w: 9, h: 4.5, r: 1.5 };
  const h = (2 * ctx.stroke) / ctx.s(1) + 0.25;
  return { x: 8.25, y: 21.25 - h, w: 10, h, r: 1.2 };
}
function hand(ctx: Ctx): Element[] {
  const { s, p } = ctx;
  const { x, y, w, h, r } = cuff(ctx);
  return [path(transformPath(is16(ctx) ? HAND_16 : handD(y), { scale: s(1) })), roundedRect(...p(x, y), s(w), s(h), s(r))];
}

/**
 * Pointer-off: pointer's hand cursor (the link glove, not mouse-pointer's arrow) crossed by the `off` slash
 * (full TLBR diagonal, the line of `badge('off')`). The hand and cuff are cut back around the slash with the
 * badge gap (bell-off), crumbs dropped. No solid.
 */
export default defineIcon({
  id: 'pointer-off',
  tier: 'standard',
  tags: ['cursor off', 'no pointer', 'disabled', 'hand', 'link', 'mouse', 'slash'],
  category: 'actions',
  parts: (ctx) => ({
    hand: part(cutBase(ctx, hand(ctx)), { origin: ctx.p(10, 3.5) }),
    off: part([offSlash(ctx)]),
  }),
});
