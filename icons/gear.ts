import { amplitudes, circle, defineIcon, motionCharacters, part, polarPoints, smoothClosed } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/** Six soft teeth: r(θ) = 8.1 + 1.45·tanh(2.2·cos 6θ) / tanh 2.2, one continuous curve. */
const teeth = (theta: number): number => 8.1 + (1.45 * Math.tanh(2.2 * Math.cos(6 * (theta - Math.PI / 2)))) / Math.tanh(2.2);

/**
 * Gear with six rounded teeth and an axle hole r 3. Solid: filled wheel with the hole cut as a disc
 * of r 2.75 (the visible counter of the outline).
 */
export default defineIcon({
  id: 'gear',
  tier: 'lean',
  tags: ['settings', 'preferences', 'cog', 'options', 'configure'],
  category: 'system',
  solid: true,
  parts: ({ p, s, solid }) => ({
    wheel: part(
      [
        smoothClosed(polarPoints(p(12, 12), (t) => s(teeth(t)), 96), { fill: true }),
        solid ? circle(p(12, 12), s(2.75), { hole: true }) : circle(p(12, 12), s(3)),
      ],
      { origin: p(12, 12) },
    ),
  }),
  motion: {
    recipes: [
      {
        // Precise: advance exactly one tooth, so the rest pose is unchanged.
        name: 'turn',
        trigger: 'hover',
        character: 'precise',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 60 },
            ],
          },
        ],
      },
      {
        // Playful: two teeth with a spring overshoot.
        name: 'spin',
        trigger: 'hover',
        character: 'playful',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 120 },
            ],
          },
        ],
      },
      {
        name: 'busy',
        trigger: 'loop',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 60 },
            ],
          },
        ],
      },
    ],
  },
});
