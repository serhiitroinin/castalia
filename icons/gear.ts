import { amplitudes, circle, defineIcon, motionCharacters, part, polarPoints, smoothClosed, type Ctx, type Element } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/** Six soft teeth: r(θ) = base + depth·tanh(k·cos 6θ) / tanh k, one continuous curve. */
export const teeth =
  (base: number, depth: number, k: number) =>
  (theta: number): number =>
    base + (depth * Math.tanh(k * Math.cos(6 * (theta - Math.PI / 2)))) / Math.tanh(k);

/**
 * 20 and up: root r 6.65, tips r 9.55, axle hole r 3.
 * 16 (stroke 2.25): a compact wheel with shallower, softer teeth (root 6.8, tips 9) and a hole of
 * r 2.25, so the gap from hub to tooth root (2.3) stays ≥ the stroke and the ink stays light.
 */
export const wheelFor = (stroke: number) =>
  stroke > 2 ? { r: teeth(7.9, 1.1, 1.6), hub: 2.25 } : { r: teeth(8.1, 1.45, 2.2), hub: 3 };

/** The outline wheel on (12, 12): toothed ring and axle ring, for badged gears (settings-alert, settings-search). */
export function gearWheel({ p, s, stroke }: Ctx): Element[] {
  const { r, hub } = wheelFor(stroke / s(1));
  return [smoothClosed(polarPoints(p(12, 12), (t) => s(r(t)), 96)), circle(p(12, 12), s(hub))];
}

/**
 * Gear with six rounded teeth and an axle hole. Solid: filled wheel with the hole cut as a disc
 * 0.25 smaller (the visible counter of the outline; r 2.75 at 20 and up).
 */
export default defineIcon({
  id: 'gear',
  tier: 'lean',
  tags: ['settings', 'preferences', 'cog', 'options', 'configure'],
  category: 'system',
  solid: true,
  parts: ({ p, s, solid, stroke }) => {
    const { r, hub } = wheelFor(stroke / s(1));
    return {
      wheel: part(
        [
          smoothClosed(polarPoints(p(12, 12), (t) => s(r(t)), 96), { fill: true }),
          solid ? circle(p(12, 12), s(hub - 0.25), { hole: true }) : circle(p(12, 12), s(hub)),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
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
