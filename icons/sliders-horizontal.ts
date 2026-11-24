import { defineIcon, dot, part, path } from '@castalia/dsl';

const knobs = ['knob-top', 'knob-middle', 'knob-bottom'] as const;

/**
 * Three tracks on pixel rows (5.25 / 11.25 / 17.25), each carrying a solid knob. A filled knob reads as a
 * handle at 16px where a ring's counter closed into a grey speck (and a short tick turned the rows into
 * hatching). Knobs sit on pixel columns and step left / right / centre (6.75 / 14.25 / 11.25), at least
 * two pixels apart column to column, so no two stack, and the right knob keeps a 3 px stub of track past
 * it instead of crowding the end. Radius 2.625 makes each knob a round 3.5 px blob at 16px that stands
 * well off its 1 px track (r 2.25 rendered as a small plus) and still clears the neighbouring tracks by
 * 2.5 units. The top knob sits left so the top track's long right run carries the squared signature end.
 * Tracks run unbroken under the knobs (one path), so a knob sliding on hover never uncovers a gap.
 */
export default defineIcon({
  id: 'sliders-horizontal',
  tier: 'standard',
  tags: ['settings', 'controls', 'adjust', 'filters', 'mixer', 'preferences'],
  category: 'system',
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const kr = 2.625;
    const rows: [number, number][] = [
      [5.25, 6.75],
      [11.25, 14.25],
      [17.25, 11.25],
    ];
    const tracks = rows.map(([y]) => `M${n(3.875)} ${n(y)}H${n(20.125)}`).join('');
    const knob = (y: number, k: number) => part(dot(p(k, y), s(kr)));
    return {
      tracks: path(tracks),
      'knob-top': knob(...rows[0]!),
      'knob-middle': knob(...rows[1]!),
      'knob-bottom': knob(...rows[2]!),
    };
  },
  motion: {
    recipes: [
      {
        name: 'slide',
        trigger: 'hover',
        stagger: 60,
        tracks: knobs.map((part, i) => ({
          part,
          property: 'translate' as const,
          duration: 'md' as const,
          easing: 'ease.in-out' as const,
          keyframes: [
            { at: 0, value: [0, 0] as const },
            { at: 0.5, value: [i === 1 ? 2 : 1, 0] as const },
            { at: 1, value: [0, 0] as const },
          ],
        })),
      },
    ],
  },
});
