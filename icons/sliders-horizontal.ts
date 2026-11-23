import { defineIcon, line, part, path } from '@castalia/dsl';

const knobs = ['knob-top', 'knob-middle', 'knob-bottom'] as const;

/**
 * Three tracks on pixel rows (5.25 / 11.25 / 17.25), each split before an upright knob.
 * Tracks are one path; knobs are parts so hover can slide them along their track.
 */
export default defineIcon({
  id: 'sliders-horizontal',
  tier: 'standard',
  tags: ['settings', 'controls', 'adjust', 'filters', 'mixer', 'preferences'],
  category: 'system',
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const rows: [number, number][] = [
      [5.25, 14.25],
      [11.25, 8.25],
      [17.25, 15.75],
    ];
    const tracks = rows.map(([y, k]) => `M${n(3.75)} ${n(y)}H${n(k - 3)}M${n(k)} ${n(y)}H${n(20.25)}`).join('');
    const knob = (y: number, k: number) => part(line(p(k, y - 1.75), p(k, y + 1.75)));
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
