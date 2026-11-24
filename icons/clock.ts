import { circle, defineIcon, line, part, polygon } from '@castalia/dsl';

/**
 * Clock: a round face (rim on the 3.75/20.25 pixel lines) and two hands at three o'clock. The minute hand stands on the 11.25
 * pixel column (rule 3) and the hour hand lies on the 12.75 row, so both render as crisp single
 * pixel strokes at 16px and meet in a clean L instead of a blob. The face has no terminal, so the
 * signature is the minute hand's top. Loops while loading.
 */
const V = { R: 8.25, top: 7.5, hour: 3.75 } as const;

export default defineIcon({
  id: 'clock',
  tier: 'lean',
  tags: ['time', 'hour', 'history', 'pending', 'wait'],
  category: 'time',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    const ax = display ? 12 : 11.25;
    const ay = display ? 12 : 12.75;
    const hx = ax + V.hour;
    if (solid) {
      // Solid: filled body; both hands cut as one L so their overlap stays a single hole.
      const w = 0.875;
      return {
        face: part([
          circle(p(12, 12), s(V.R), { fill: true }),
          polygon(
            [
              [...p(ax - w, V.top), r.detail],
              [...p(ax + w, V.top), r.detail],
              p(ax + w, ay - w),
              [...p(hx, ay - w), r.detail],
              [...p(hx, ay + w), r.detail],
              [...p(ax - w, ay + w), r.detail],
            ],
            { hole: true },
          ),
        ]),
      };
    }
    return {
      face: circle(p(12, 12), s(V.R)),
      minute: part(line(p(ax, V.top), p(ax, ay), { signature: p(ax, V.top) }), { origin: p(ax, ay) }),
      hour: part(line(p(ax, ay), p(hx, ay)), { origin: p(ax, ay) }),
    };
  },
  motion: {
    recipes: [
      {
        name: 'spin',
        trigger: 'loop',
        tracks: [
          {
            part: 'minute',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 360 },
            ],
          },
          {
            part: 'hour',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 30 },
            ],
          },
        ],
      },
    ],
  },
});
