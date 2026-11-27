import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { letterT } from './type.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Trademark: the letters TM set bare (no ring, which belongs to copyright and registered), cap line 7.5, baseline
 * 16.5. The T is type's `letterT`; the M has straight stems and a V that drops to 0.65 of the cap height (vertex
 * reach 1.5, shoulders 1.2). The T and the M's left stem stand two strokes apart (centrelines), so the T's bar keeps
 * a stroke of air; at 16 the T narrows to make the room. No solid.
 */
export default defineIcon({
  id: 'trademark',
  tier: 'standard',
  tags: ['tm', 'brand', 'legal', 'trade mark', 'symbol', 'intellectual property'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const [t, b] = [7.5, 16.5];
    const [tl, mr] = [2.75, 21.25];
    const tr = k > 2 ? 8 : 8.5;
    const ml = tr + 2 * k + (k > 2 ? 0 : 0.25);
    const v = t + 0.65 * (b - t);
    return {
      t: part(letterT(ctx, { x: (tl + tr) / 2, t, b, half: (tr - tl) / 2 })),
      m: part([
        polyline([
          p(ml, b),
          [...p(ml, t), s(1.2)],
          [...p((ml + mr) / 2, v), s(1.5)],
          [...p(mr, t), s(1.2)],
          p(mr, b),
        ]),
      ]),
    };
  },
});
