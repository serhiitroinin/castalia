import { defineIcon, dot, part, type Element } from '@castalia/dsl';
import { eyeParts } from './eye.ts';
import { cornersPart, framed, is16 } from './scan.ts';

/**
 * Scan-eye: scan's brackets around eye's almond (`eyeParts`) shrunk to 0.6 (`framed`), with a pupil dot in
 * place of the iris ring, which has no room at this size. No solid.
 */
export default defineIcon({
  id: 'scan-eye',
  tier: 'standard',
  tags: ['iris', 'retina', 'biometric', 'eye', 'scanner', 'identity'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    const lid = framed(ctx, (eyeParts(ctx).lid.elements as Element[]).map((el): Element => ({ ...el, options: { ...el.options, fill: false } })), 0.62);
    return {
      corners: cornersPart(ctx),
      eye: part([...lid, dot(p(12, 12), s(is16(ctx) ? 1 : 1.5))], { origin: p(12, 12) }),
    };
  },
});
