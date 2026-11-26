import { amplitudes, defineIcon, line, motionCharacters, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/** Bell body outline (UI units): dome r 6 about (12, 9.25), flaring into a soft rim at y 15.75 (x 4.5–19.5). */
export const BELL_BODY = 'M4.5 15.75c1-.6 1.5-1.6 1.5-3.1v-3.4a6 6 0 0 1 12 0v3.4c0 1.5.5 2.5 1.5 3.1Z';
/** Dome centre and radius (UI units). */
export const DOME = { c: [12, 9.25] as Vec, r: 6 } as const;
/** Rim line (UI units): y and its x extent. */
export const RIM = { y: 15.75, l: 4.5, r: 19.5 } as const;
/** Knob on top of the dome, from 20px. */
export const KNOB: readonly [Vec, Vec] = [[12, 3.25], [12, 2.25]];
/** Highlight inside the dome, upper left, from 24px. */
export const BELL_HIGHLIGHT = 'M9 9.5a3.2 3.2 0 0 1 1.9-2.8';
/** Clapper arc under the rim. */
export const CLAPPER = 'M10 20.25a2.2 2.2 0 0 0 4 0';

/** The bell body outline for this size (`fill` for the solid). */
export const bellBody = ({ s }: Ctx, options: { fill?: boolean } = {}): Element =>
  path(transformPath(BELL_BODY, { scale: s(1) }), options);

/** The knob (from 20px). */
export const bellKnob = ({ p }: Ctx): Element => line(p(...KNOB[0]), p(...KNOB[1]), { min: 20 });

/** The highlight (from 24px), knocked out in solid. */
export const bellHighlight = ({ s }: Ctx): Element =>
  path(transformPath(BELL_HIGHLIGHT, { scale: s(1) }), { knock: true, min: 24 });

/** The clapper arc. */
export const bellClapper = ({ s }: Ctx): Element => path(transformPath(CLAPPER, { scale: s(1) }));

/** The bell's parts as bell draws them: body (outline, knob, highlight) pivoting at the knob, and the clapper. */
export function bellParts(ctx: Ctx) {
  const { p } = ctx;
  return {
    body: part([bellBody(ctx, { fill: true }), bellKnob(ctx), bellHighlight(ctx)], { origin: p(...KNOB[1]) }),
    clapper: part(bellClapper(ctx), { origin: p(12, RIM.y) }),
  };
}

/**
 * Bell: dome r 6 flaring into a soft rim, a clapper arc below, a knob from 20px and a highlight
 * (upper left) from 24px. Solid: filled body with the highlight cut out; clapper and knob stay drawn.
 */
export default defineIcon({
  id: 'bell',
  tier: 'standard',
  tags: ['notification', 'alert', 'reminder', 'alarm'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bellParts(ctx),
  motion: {
    recipes: [
      {
        // Precise: one small swing, settles fast.
        name: 'swing',
        trigger: 'hover',
        character: 'precise',
        tracks: [
          {
            part: 'body',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.35, value: amplitudes.rotate[precise.amplitude] },
              { at: 0.7, value: -amplitudes.rotate[precise.amplitude] / 2 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'clapper',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.35, value: -amplitudes.rotate[precise.amplitude] },
              { at: 1, value: 0 },
            ],
          },
        ],
      },
      {
        // Playful: a full ring, clapper lagging the body.
        name: 'shake',
        trigger: 'hover',
        character: 'playful',
        stagger: 40,
        tracks: [
          {
            part: 'body',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.2, value: amplitudes.rotate[playful.amplitude] },
              { at: 0.45, value: -amplitudes.rotate[playful.amplitude] * 0.7 },
              { at: 0.7, value: amplitudes.rotate[playful.amplitude] * 0.3 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'clapper',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.25, value: -amplitudes.rotate[playful.amplitude] },
              { at: 0.5, value: amplitudes.rotate[playful.amplitude] * 0.6 },
              { at: 1, value: 0 },
            ],
          },
        ],
      },
    ],
  },
});
