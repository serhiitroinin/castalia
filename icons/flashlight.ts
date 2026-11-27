import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The torch upright, lens at the top (UI units, centrelines, about x = 12): a wide head `head` across from the lens
 * at `lens` straight down to `bezel`, flaring in to the narrow `barrel` at `neck`, the barrel running down to
 * `bottom`; the switch on the barrel from 24px. Rays of light fan up out of the lens.
 */
export const TORCH = { x: 12, lens: 9, bezel: 11, neck: 14, bottom: 21.25, head: 10, barrel: 6, switch: [16.5, 18.5] } as const;

/** The torch body (one soft outline) and, from 24px, the switch on the barrel. */
export function torchBody({ p, s }: Ctx): Element[] {
  const { x, lens, bezel, neck, bottom, head, barrel } = TORCH;
  const [h, b] = [head / 2, barrel / 2];
  return [
    polygon([
      [...p(x - h, lens), s(1.2)],
      [...p(x + h, lens), s(1.2)],
      [...p(x + h, bezel), s(1.2)],
      [...p(x + b, neck), s(1.2)],
      [...p(x + b, bottom), s(1.5)],
      [...p(x - b, bottom), s(1.5)],
      [...p(x - b, neck), s(1.2)],
      [...p(x - h, bezel), s(1.2)],
    ]),
    line(p(x, TORCH.switch[0]), p(x, TORCH.switch[1]), { min: 24 }),
  ];
}

/** The light: three short rays fanning up out of the lens. */
export function torchRays({ p }: Ctx): Element[] {
  const { x } = TORCH;
  return [
    line(p(x, 2.75), p(x, 6)),
    line(p(x - 4.75, 6), p(x - 6.75, 3)),
    line(p(x + 4.75, 6), p(x + 6.75, 3)),
  ];
}

/** Torch elements without the beam (kept for importers of the old name). */
export function torchParts(ctx: Ctx): Element[] {
  return torchBody(ctx);
}

/**
 * Flashlight: an upright torch, a wide head at the top tapering into a narrow barrel (switch from 24px), with three
 * rays of light fanning up out of the lens. The light is what names it (without it the torch reads as a scraper or
 * a pushpin), so the rays ship at every size. No solid.
 */
export default defineIcon({
  id: 'flashlight',
  tier: 'standard',
  tags: ['torch', 'light', 'beam', 'find', 'dark', 'emergency'],
  category: 'tools',
  parts: (ctx) => ({
    torch: part(torchBody(ctx), { origin: ctx.p(TORCH.x, TORCH.bottom) }),
    beam: part(torchRays(ctx), { origin: ctx.p(TORCH.x, TORCH.lens) }),
  }),
  motion: { recipes: [pop(['beam'], 'state', 'on')] },
});
