import { defineIcon, line, part, polygon, roundedRect, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Clapper stick: 15.5 long, hinged just inside the board's top-left and lifted 14°. Thickness per size
 * (two strokes of ink gap across it): 3.5 at 24, 4 at 20, 4.75 at 16.
 */
const STICK = { x: 3.75, length: 15.5, angle: 14 } as const;
/** The stick's ends and stripes all lean 1.5 along its length, so the three bays read evenly. */
const SLANT = 1.5;
const thickFor = (k: number): number => (k > 2 ? 4.75 : k > 1.6 ? 4 : 3.5);

/**
 * Film slate: board 18×10.5 (reach 4.5 below, 1.2 at the top joints) with the clapper stick open above
 * it, hinged at the top-left corner: a parallelogram split into three bays by two slanted stripes. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'clapperboard',
  tier: 'standard',
  tags: ['slate', 'film', 'movie', 'cinema', 'video', 'scene'],
  category: 'media',
  parts: ({ p, s, stroke }) => {
    const thick = thickFor(stroke / s(1));
    const a = (STICK.angle * Math.PI) / 180;
    const u: Vec = [Math.cos(a), -Math.sin(a)];
    const n: Vec = [-Math.sin(a), -Math.cos(a)];
    const at = (along: number, across: number): Vec => p(STICK.x + u[0] * along + n[0] * across, 10.5 + u[1] * along + n[1] * across);
    const stripe = (along: number) => line(at(along, 0), at(along + SLANT, thick));
    return {
      board: part([roundedRect(...p(3, 10.5), s(18), s(10.5), [s(1.2), s(1.2), s(4.5), s(4.5)])]),
      stick: part(
        [
          polygon([
            [...at(0, 0), s(1.2)],
            [...at(STICK.length, 0), s(1.2)],
            [...at(STICK.length + SLANT, thick), s(1.2)],
            [...at(SLANT, thick), s(1.2)],
          ]),
          stripe(STICK.length / 3),
          stripe((2 * STICK.length) / 3),
        ],
        { origin: p(STICK.x, 10.5) },
      ),
    };
  },
  motion: { recipes: [nudge('stick', [0, 1], 'hover', 'clap')] },
});
