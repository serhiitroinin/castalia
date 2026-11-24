import { defineIcon, dot, part, path } from '@castalia/dsl';

const knobs = ['knob-top', 'knob-middle', 'knob-bottom'] as const;

/**
 * Three tracks on pixel rows (5.25 / 11.25 / 17.25), each carrying a solid knob. A filled knob reads as a
 * handle at 16px where a ring's counter closed into a grey speck (and a short tick turned the rows into
 * hatching). Knobs sit on pixel columns and step left / right / centre so no two stack;
 * radius 2.25 makes each a crisp 3×3 px block at 16px that clears the neighbouring tracks by 2 units. The top knob
 * sits left so the top track's long right run carries the squared signature end. Tracks run unbroken
 * under the knobs (one path), so a knob sliding on hover never uncovers a gap.
 */
export default defineIcon({
  id: 'sliders-horizontal',
  tier: 'standard',
  tags: ['settings', 'controls', 'adjust', 'filters', 'mixer', 'preferences'],
  category: 'system',
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const kr = 2.25;
    const rows: [number, number][] = [
      [5.25, 8.25],
      [11.25, 15.75],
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
