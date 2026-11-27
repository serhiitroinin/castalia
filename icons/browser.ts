import { defineIcon, dot, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * The window (UI units, centrelines): a landscape squircle 2.75–21.25 × 3.5–20.5 (reach 4.5, as tabs'
 * bottom corners). The title bar's divider sits 6 below the top at 24 (7 at 20), with three dots 3 apart
 * (3.75 at 20) in the middle of the bar, inset from the left corner. At 16 the bar would need half the
 * window to keep a stroke of air around the dots, so the divider goes and the dots sit a full gap under
 * the top edge.
 */
export function windowBar({ stroke, s }: Ctx): { top: number; divider: number | null; dotY: number; x0: number; step: number } {
  const k = stroke / s(1);
  if (k > 2) return { top: 3.25, divider: null, dotY: 7.75, x0: 7.25, step: 4.5 };
  if (k > 1.6) return { top: 3.25, divider: 10.5, dotY: 6.875, x0: 7.25, step: 3.75 };
  return { top: 3.5, divider: 9.5, dotY: 6.5, x0: 7, step: 3 };
}

/** Browser: a window with a title bar and its three dots. Outline only. */
export default defineIcon({
  id: 'browser',
  tier: 'standard',
  tags: ['web', 'website', 'webpage', 'internet', 'window', 'app'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, divider, dotY, x0, step } = windowBar(ctx);
    return {
      window: part([
        roundedRect(...p(2.75, top), s(18.5), s(20.5 - top), s(4.5)),
        ...(divider === null ? [] : [line(p(2.75, divider), p(21.25, divider))]),
      ]),
      dots: part([0, 1, 2].map((i) => dot(p(x0 + i * step, dotY))), { origin: p(x0 + step, dotY) }),
    };
  },
});
