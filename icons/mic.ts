import { defineIcon, line, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Capsule: a pill 6.5 wide (x 8.75–15.25) with fully round ends, from y 2.5 to 13. The cradle hugs it at a
 * radius of 7.75 about the lower end's centre, which keeps a stroke of ink gap between the two at 16.
 */
export const CAPSULE = { cx: 12, w: 6.5, top: 2.5, bottom: 13 } as const;
/** Cradle: a U of radius 7.75 about (12, 9.75), arms rising to y 8.5; stem down to the foot at y 21.25. */
export const STAND = { c: [12, 9.75] as const, r: 7.75, arm: 8.5, foot: 21.25, footHalf: 4 } as const;

/** The capsule outline (filled in solid). */
export function micCapsule({ s }: Ctx, options: { fill?: boolean } = { fill: true }) {
  const { cx, w, top, bottom } = CAPSULE;
  const r = w / 2;
  const l = cx - r;
  return path(
    transformPath(`M${l} ${top + r}A${r} ${r} 0 0 1 ${l + w} ${top + r}V${bottom - r}A${r} ${r} 0 0 1 ${l} ${bottom - r}Z`, {
      scale: s(1),
    }),
    options,
  );
}

/** The stand: cradle, stem and foot (always drawn as lines). */
export function micStand({ p, s }: Ctx) {
  const { c, r, arm, foot, footHalf } = STAND;
  const [x0, x1, y] = [c[0] - r, c[0] + r, c[1]];
  return [
    path(transformPath(`M${x0} ${arm}V${y}A${r} ${r} 0 0 0 ${x1} ${y}V${arm}`, { scale: s(1) })),
    line(p(c[0], y + r), p(c[0], foot)),
    line(p(c[0] - footHalf, foot), p(c[0] + footHalf, foot)),
  ];
}

/** The mic's parts, shared by mic-off. */
export function micParts(ctx: Ctx) {
  const { p } = ctx;
  return {
    capsule: part([micCapsule(ctx)], { origin: p(12, 7.75) }),
    stand: part(micStand(ctx), { origin: p(12, 17.5) }),
  };
}

/**
 * Mic: a round-ended capsule sitting in a U cradle, on a short stem with a foot. Solid: the capsule fills,
 * the stand stays a line.
 */
export default defineIcon({
  id: 'mic',
  tier: 'standard',
  tags: ['microphone', 'voice', 'record', 'audio', 'dictation', 'speak'],
  category: 'media',
  solid: true,
  parts: (ctx) => micParts(ctx),
  motion: { recipes: [pop(['capsule'], 'state', 'unmute')] },
});
