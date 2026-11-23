import { circle, defineIcon, line, part, polygon } from '@castalia/dsl';

/** Clock: a full face (R 8.875) with hands trimmed back from the rim (minute tip 6.75, hour 3.25 long at 4 o'clock), so the rim never crowds the minute tip at 16px and the two hands read apart. Hands pivot on the centre. Loops while loading. */
const V = { R: 8.875, top: 6.75, hour: 3.25 } as const;

export default defineIcon({
  id: 'clock',
  tier: 'lean',
  tags: ['time', 'hour', 'history', 'pending', 'wait'],
  category: 'time',
  solid: true,
  parts: ({ p, s, r, solid }) => {
    const { R } = V;
    // Minute hand points at 12; the hour hand at 4 (30° below horizontal), clearly shorter.
    const minuteTop = V.top;
    const hourLen = V.hour;
    const ux = Math.cos(Math.PI / 6);
    const uy = Math.sin(Math.PI / 6);
    const hour: [number, number] = [12 + hourLen * ux, 12 + hourLen * uy];
    if (solid) {
      // Solid: filled face; both hands cut as one L so their overlap stays a hole under even-odd.
      const w = 0.875;
      const edge = (side: 1 | -1, x: number): [number, number] => [x, 12 - side * w / ux + (x - 12) * (uy / ux)];
      return {
        face: part([
          circle(p(12, 12), s(R), { fill: true }),
          polygon(
            [
              [...p(12 - w, minuteTop), r.detail],
              [...p(12 + w, minuteTop), r.detail],
              p(...edge(1, 12 + w)),
              [...p(hour[0] + w * uy, hour[1] - w * ux), r.detail],
              [...p(hour[0] - w * uy, hour[1] + w * ux), r.detail],
              p(...edge(-1, 12 - w)),
            ],
            { hole: true },
          ),
        ]),
      };
    }
    return {
      face: circle(p(12, 12), s(R), {
        gap: { at: p(12 + R * Math.SQRT1_2, 12 - R * Math.SQRT1_2), mode: 'break' },
      }),
      minute: part(line(p(12, minuteTop), p(12, 12)), { origin: p(12, 12) }),
      hour: part(line(p(12, 12), p(...hour)), { origin: p(12, 12) }),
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
