import { defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** The window (UI units, centrelines): a portrait frame at the inner reach, 15 wide so the slats don't overload the ink. */
const FRAME = { l: 4.5, r: 19.5, t: 2.75, b: 21.25 } as const;
/** Slats every 4.5 (two strokes at 16) below the head rail; the last one is the blind's bottom bar. */
const SLATS = [7.25, 11.75] as const;

/**
 * Blinds: a window frame with the blind let half way down, two slats wall to wall, and a pull cord with a
 * knob hanging from the bottom bar into the clear pane below. No solid. Motion: the cord tugs down on hover.
 */
export default defineIcon({
  id: 'blinds',
  tier: 'standard',
  tags: ['window blinds', 'shades', 'shutter', 'curtain', 'window', 'privacy'],
  category: 'home',
  parts: ({ p, s, r }) => {
    const { l, r: right, t, b } = FRAME;
    const bar = SLATS[SLATS.length - 1]!;
    return {
      frame: part([roundedRect(...p(l, t), s(right - l), s(b - t), r.inner)]),
      slats: part(SLATS.map((y) => line(p(l, y), p(right, y)))),
      cord: part([line(p(15.5, bar), p(15.5, 15.75)), dot(p(15.5, 16.75))]),
    };
  },
  motion: { recipes: [nudge('cord', [0, 1])] },
});
