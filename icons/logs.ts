import { defineIcon, part, path } from '@castalia/dsl';

/**
 * Log output (UI units, centrelines): four rows 5 apart (y 4.5–19.5), each a short tick (x 3.25–4.75) and,
 * after a gap, its entry from x 8.5 to an uneven end, long and short like printed lines. A tick and its entry are
 * one path, so each row is one element.
 */
const ROWS = { y0: 4.5, pitch: 5, tick: [3.25, 4.75], x: 8.5, ends: [20.5, 15.5, 19, 13] } as const;

/** Logs: ticked rows of uneven length, read as log output rather than a list. A glyph: no solid. */
export default defineIcon({
  id: 'logs',
  tier: 'standard',
  glyph: true,
  tags: ['log', 'console', 'output', 'history', 'records', 'events'],
  category: 'dev',
  parts: ({ p }) => ({
    rows: part(
      ROWS.ends.map((end, i) => {
        const y = ROWS.y0 + i * ROWS.pitch;
        const [a, b, c, d] = [p(ROWS.tick[0], y), p(ROWS.tick[1], y), p(ROWS.x, y), p(end, y)];
        return path(`M${a[0]} ${a[1]}H${b[0]}M${c[0]} ${c[1]}H${d[0]}`);
      }),
      { origin: p(12, 12) },
    ),
  }),
});
