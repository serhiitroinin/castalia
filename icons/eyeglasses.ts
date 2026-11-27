import { defineIcon, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';

/**
 * Eyeglasses: two soft-cornered lenses wider than tall, a bridge arching between their inner tops, and the
 * temples running back from the outer tops up toward the ears. No solid.
 */
export default defineIcon({
  id: 'eyeglasses',
  tier: 'standard',
  tags: ['glasses', 'spectacles', 'vision', 'reading', 'optician', 'sight'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const [t, b, gap] = small ? [11.25, 18, 4.5] : [11.5, 17.5, 4];
    const l = 2.5;
    const w = (19 - gap) / 2;
    const r2 = 12 + gap / 2;
    const P = (d: string) => path(transformPath(d, { scale: s(1) }));
    return {
      lenses: part([roundedRect(...p(l, t), s(w), s(b - t), s(2)), roundedRect(...p(r2, t), s(w), s(b - t), s(2))]),
      bridge: part([P(`M${l + w} ${t + 1.5}C${l + w + 0.75} ${t - 0.75} ${r2 - 0.75} ${t - 0.75} ${r2} ${t + 1.5}`)]),
      temples: part([P(`M${l + 0.5} ${t}L4.75 4.5`), P(`M${21.5 - 0.5} ${t}L19.25 4.5`)]),
    };
  },
});
