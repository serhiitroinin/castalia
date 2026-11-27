import { circle, defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** The main pad: a soft rounded triangle, broad at the bottom with a slight dip between its two lower lobes. */
const PAD =
  'M12 12.25C14.25 12.25 15.5 14 17 15.75C18.5 17.5 18.25 21 15.25 21C14 21 13.25 20.5 12 20.5C10.75 20.5 10 21 8.75 21C5.75 21 5.5 17.5 7 15.75C8.5 14 9.75 12.25 12 12.25Z';
/** The four toe pads: two inner ones high, two outer ones lower and splayed. */
const TOES = {
  'outer-left': [4.25, 11.25],
  'inner-left': [8.5, 5.75],
  'inner-right': [15.5, 5.75],
  'outer-right': [19.75, 11.25],
} as const;
/** Toe radius: 2, and 1.75 at 16px so the splayed toes keep a pixel apart. */
const TOE_R = [2, 1.75] as const;

/**
 * Paw print: a dog or cat's print, one broad main pad and four round toe pads fanned above it. Solid: every pad
 * fills. Hover: the toes press down one after another.
 */
export default defineIcon({
  id: 'paw-print',
  tier: 'rich',
  tags: ['pet', 'dog', 'cat', 'animal', 'track', 'footprint'],
  category: 'nature',
  solid: true,
  parts: ({ p, s, stroke }: Ctx) => ({
    pad: part([path(transformPath(PAD, { scale: s(1) }), { fill: true })], { origin: p(12, 16.75) }),
    ...Object.fromEntries(
      Object.entries(TOES).map(([name, [x, y]]) => [
        name,
        part([circle(p(x, y), s(TOE_R[stroke / s(1) > 2 ? 1 : 0]), { fill: true })], { origin: p(x, y) }),
      ]),
    ),
  }),
  motion: { recipes: [pop(Object.keys(TOES), 'hover', 'press', 60)] },
});
