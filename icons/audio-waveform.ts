import { defineIcon, part, polyline } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * One continuous wave: it leaves the left edge on the centre line, then swings up and down in square
 * U-turns 4.5 apart (the audio-lines spacing), each crest and trough with a reach-2 squircle, and
 * runs out on the centre line at the right edge. Uneven amplitudes so it reads as sound, not a signal;
 * the one trough runs deeper than the two crests so the ink balances on the centre line.
 */
const WAVE: readonly (readonly [number, number, number?])[] = [
  [2.5, 12],
  [5, 12, 2],
  [5, 7.5, 2],
  [9.5, 7.5, 2],
  [9.5, 20.5, 2],
  [14, 20.5, 2],
  [14, 6, 2],
  [18.5, 6, 2],
  [18.5, 12, 2],
  [21.5, 12],
];

/** Audio-waveform: a squared sound wave in one stroke. A glyph: no solid. */
export default defineIcon({
  id: 'audio-waveform',
  tier: 'standard',
  glyph: true,
  tags: ['waveform', 'sound wave', 'audio', 'voice', 'recording', 'signal'],
  category: 'media',
  parts: ({ p, s }) => ({
    wave: part([polyline(WAVE.map(([x, y, r]) => (r ? ([...p(x, y), s(r)] as const) : p(x, y))))]),
  }),
  motion: { recipes: [pulse(['wave'], 'scale', 'listen')] },
});
