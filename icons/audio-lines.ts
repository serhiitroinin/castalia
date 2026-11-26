import { defineIcon, line, part } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Level bars: five vertical strokes 4.5 apart (x 3–21, so the 16px drawing keeps a full stroke of gap),
 * centred on y 12, tallest in the middle. Each bar is its own part so the loop can pulse them.
 */
const BARS: readonly (readonly [string, number, number])[] = [
  ['one', 3, 2],
  ['two', 7.5, 5.5],
  ['three', 12, 9],
  ['four', 16.5, 4],
  ['five', 21, 6.5],
];

/** Audio-lines: an equaliser of five rounded bars. A glyph: no object behind it, no solid. */
export default defineIcon({
  id: 'audio-lines',
  tier: 'standard',
  glyph: true,
  tags: ['equalizer', 'sound', 'levels', 'audio', 'music', 'volume'],
  category: 'media',
  parts: ({ p }) =>
    Object.fromEntries(BARS.map(([name, x, h]) => [name, part([line(p(x, 12 - h), p(x, 12 + h))])])),
  motion: { recipes: [pulse(BARS.map(([name]) => name), 'scale', 'levels')] },
});
