import { defineIcon, part, polyline } from '@castalia/dsl';

/**
 * A regular square wave: four even runs 4.75 long between y 7 and 17, low first, high last (point-symmetric
 * about the centre, so the ink balances). Every corner a reach-2 squircle, as on audio-waveform, whose
 * uneven swings read as sound; the even beat here reads as a signal. A glyph: no solid.
 */
const X = [2.5, 7.25, 12, 16.75, 21.5] as const;
const HI = 7;
const LO = 17;
const WAVE: readonly (readonly [number, number, number?])[] = [
  [X[0], LO],
  [X[1], LO, 2],
  [X[1], HI, 2],
  [X[2], HI, 2],
  [X[2], LO, 2],
  [X[3], LO, 2],
  [X[3], HI, 2],
  [X[4], HI],
];

export default defineIcon({
  id: 'wave-square',
  tier: 'standard',
  glyph: true,
  tags: ['square wave', 'signal', 'pulse', 'digital', 'oscillator', 'synth'],
  category: 'media',
  parts: ({ p, s }) => ({
    wave: part([polyline(WAVE.map(([x, y, r]) => (r ? ([...p(x, y), s(r)] as const) : p(x, y))))]),
  }),
});
