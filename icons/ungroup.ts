import { circle, defineIcon, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/**
 * Two unlike shapes pulled apart on the diagonal: an 8.5 squircle top-left (nested reach 3.5) and a
 * 4.25-radius circle bottom-right, a wide empty diagonal gap between them. Unlike shapes so the pair
 * never reads as a grid of tiles (QR, apps), and no frame or corner bracket (fullscreen, scan).
 */
export const UNGROUP = { a: 3, size: 8.5, centre: 16.75, r: 4.25 } as const;

function square({ p, s }: Ctx): Element[] {
  const { a, size } = UNGROUP;
  return [roundedRect(...p(a, a), s(size), s(size), s(3.5))];
}

function round({ p, s }: Ctx): Element[] {
  const { centre, r } = UNGROUP;
  return [circle(p(centre, centre), s(r))];
}

/** Ungroup: a squircle and a circle apart on the diagonal. No solid. */
export default defineIcon({
  id: 'ungroup',
  tier: 'standard',
  tags: ['separate', 'split', 'detach', 'break apart', 'objects', 'arrange'],
  category: 'files',
  parts: (ctx) => ({ square: part(square(ctx)), circle: part(round(ctx)) }),
});
