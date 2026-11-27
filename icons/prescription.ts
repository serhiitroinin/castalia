import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * Prescription: the ℞ sign: an R (stem x 5.5 from y 3 to 15.5, round bowl to x 13.5 closing at y 10), its leg
 * running long from the bowl down to the bottom right, crossed near its foot by a short stroke so the two make
 * the x. A glyph: no solid.
 */
export default defineIcon({
  id: 'prescription',
  tier: 'standard',
  glyph: true,
  tags: ['rx', 'medicine', 'pharmacy', 'drug', 'doctor', 'medication'],
  category: 'health',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      r: part([
        line(p(5.5, 3), p(5.5, 15.5)),
        path(transformPath('M5.5 3H10A3.5 3.5 0 0 1 10 10H5.5', { scale: s(1) })),
        line(p(9.5, 10), p(19.5, 21)),
      ]),
      cross: part([line(p(20, 13.25), p(12.25, 21))], { origin: p(16.25, 17) }),
    };
  },
});
