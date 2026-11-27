import { defineIcon, line, part } from '@castalia/dsl';

/**
 * square-asterisk's six-armed star (one upright bar, two crossing it at ±60°, round ends) on its own, grown to
 * fill the glyph area: arms 7.5 from the centre, so the upright runs 4.5–19.5 and the ink stays inside the
 * live area. Same construction as square-asterisk and regex, which keep their arms in local consts.
 */
const ARM = 7.5;

/** Asterisk: the six-armed star. A glyph: no solid. */
export default defineIcon({
  id: 'asterisk',
  tier: 'standard',
  glyph: true,
  tags: ['star', 'required', 'wildcard', 'footnote', 'mandatory', 'multiply'],
  category: 'text-editing',
  parts: ({ p }) => {
    const bars = [90, 30, -30].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const [dx, dy] = [ARM * Math.cos(a), ARM * Math.sin(a)];
      return line(p(12 - dx, 12 - dy), p(12 + dx, 12 + dy));
    });
    return { mark: part(bars, { origin: p(12, 12) }) };
  },
});
