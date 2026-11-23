import { circle, defineIcon, part, path } from '@castalia/dsl';

const knobs = ['knob-top', 'knob-middle', 'knob-bottom'] as const;

/**
 * Three tracks on pixel rows (5.25 / 11.25 / 17.25), each running into a ring knob. A ring reads as a
 * handle at 16px where a short tick across the track turned the rows into hatching. Knobs sit on
 * pixel columns and alternate right / left / right so no two rings stack. Tracks are one path; knobs are
 * parts so hover can slide them along their track.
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
      [5.25, 15.75],
      [11.25, 9.75],
      [17.25, 14.25],
    ];
    const tracks = rows.map(([y, k]) => `M${n(3.875)} ${n(y)}H${n(k - kr)}M${n(k + kr)} ${n(y)}H${n(20.125)}`).join('');
    const knob = (y: number, k: number) => part(circle(p(k, y), s(kr)));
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
