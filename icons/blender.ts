import { defineIcon, dot, line, part, polygon, polyline, roundedRect } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { is16 } from './home.ts';

/** The motor base and the jug (UI units, centrelines). The jug tapers from 12 wide at its lid to 7 at its foot. */
const BASE = { l: 6.5, r: 17.5, t: 16.25, b: 21.25 } as const;
const JUG = { top: 3, tl: 5, tr: 17, bl: 8.5, br: 15.5 } as const;

/**
 * Blender: a tapered jug with a grip on the right, the blades as a crossed pair low inside it (a single hub dot at 16,
 * where the pair merges with the jug walls), standing on a motor
 * base with a dial dot (from 24px). Solid: jug and base fill, blades and dial cut out; the grip stays a line.
 */
export default defineIcon({
  id: 'blender',
  tier: 'standard',
  tags: ['mixer', 'smoothie', 'kitchen', 'appliance', 'juice', 'blend'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const { top, tl, tr, bl, br } = JUG;
    const c: [number, number] = [12, 12.5];
    return {
      jug: part([
        polygon(
          [
            [...p(tl, top), s(1.5)],
            [...p(tr, top), s(1.5)],
            [...p(br, BASE.t), 0],
            [...p(bl, BASE.t), 0],
          ],
          { fill: true },
        ),
        polyline([
          [...p(16.75, 6), 0],
          [...p(20, 6), s(1.5)],
          [...p(20, 11.5), s(1.5)],
          [...p(16.1, 11.5), 0],
        ]),
      ]),
      blades: part(
        small
          ? [dot(p(12, 11.5), undefined, { knock: true })]
          : [
              line(p(c[0] - 2, c[1] - 1), p(c[0] + 2, c[1] + 1), { knock: true }),
              line(p(c[0] - 2, c[1] + 1), p(c[0] + 2, c[1] - 1), { knock: true }),
            ],
        { origin: p(...c) },
      ),
      base: part([
        roundedRect(...p(BASE.l, BASE.t), s(BASE.r - BASE.l), s(BASE.b - BASE.t), s(2), { fill: true }),
        dot(p(12, (BASE.t + BASE.b) / 2), undefined, { knock: true, min: 24 }),
      ]),
    };
  },
  motion: { recipes: [wiggle('blades', 'hover', 'whirl')] },
});
