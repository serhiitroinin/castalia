import { defineIcon, dot, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * headphones.ts's band and cups (it exports neither; numbers copied), with the cups raised and shortened
 * by 1.5 so the boom fits under them: cups 5 × 7 squircles (reach 2) at x 3–8 / 16–21, y 11–18, the band
 * the same tall arch from x 5.5 to 18.5 dropping into the top centre of each cup.
 */
export const CUP = { w: 5, h: 7, top: 11, reach: 2 } as const;
/**
 * The boom (UI units, centrelines): from the left cup's floor (5.5, 18) a short turn (r 2.5) into a run
 * right along y 20.5 to the mic, a disc r 1.5 centred at (12.5, 20.5) at the boom's end (its ink on the
 * live area's floor). It hangs from the left cup so headset-off's slash, which ends bottom right, leaves it whole.
 */
export const BOOM = { x: 5.5, y: 20.5, turn: 2.5, mic: [12.5, 20.5] as const, micR: 1.5 } as const;

/** The headset's parts, shared by headset-off. */
export function headsetParts(ctx: Ctx) {
  const { p, s } = ctx;
  const { w, h, top, reach } = CUP;
  const { x, y, turn, mic, micR } = BOOM;
  return {
    band: part([path(transformPath(`M5.5 ${top}C5.5 6.25 8.4 2.75 12 2.75S18.5 6.25 18.5 ${top}`, { scale: s(1) }))], {
      origin: p(12, 7),
    }),
    'left-cup': part([roundedRect(...p(3, top), s(w), s(h), s(reach), { fill: true })], { origin: p(5.5, top + h / 2) }),
    'right-cup': part([roundedRect(...p(16, top), s(w), s(h), s(reach), { fill: true })], { origin: p(18.5, top + h / 2) }),
    boom: part(
      [
        path(transformPath(`M${x} ${top + h}A${turn} ${turn} 0 0 0 ${x + turn} ${y}H${mic[0]}`, { scale: s(1) })),
        dot(p(...mic), s(micR)),
      ],
      { origin: p(x, top + h) },
    ),
  };
}

/**
 * Headset: headphones with a boom mic swinging from the left cup to a mic in front of the mouth.
 * Solid: the cups fill; band and boom stay lines.
 */
export default defineIcon({
  id: 'headset',
  tier: 'standard',
  tags: ['support', 'customer service', 'call center', 'headphones', 'microphone', 'help desk'],
  category: 'communication',
  solid: true,
  parts: (ctx) => headsetParts(ctx),
  motion: { recipes: [pop(['boom'], 'hover', 'beat')] },
});
