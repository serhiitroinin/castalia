import { defineIcon, line, part, type Ctx } from '@castalia/dsl';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

/**
 * Four text rows (UI units), 5 apart around the centre (a 2.75 counter at 16), from playlist's row span 3.25–20.75.
 * Rows 1 and 3 run full; rows 2 and 4 are short (10, a little over half) and sit on the named edge, or centred.
 * Justify runs every row full.
 */
export const TEXT = { x0: 3.25, x1: 20.75, short: 10, ys: [4.5, 9.5, 14.5, 19.5] } as const;

export function textLines({ p }: Ctx, mode: TextAlign) {
  const { x0, x1, short, ys } = TEXT;
  const span = (i: number): [number, number] => {
    if (i % 2 === 0 || mode === 'justify') return [x0, x1];
    if (mode === 'left') return [x0, x0 + short];
    if (mode === 'right') return [x1 - short, x1];
    return [12 - short / 2, 12 + short / 2];
  };
  return {
    lines: part(
      ys.map((y, i) => {
        const [a, b] = span(i);
        return line(p(a, y), p(b, y));
      }),
    ),
  };
}

/** Align left: four text rows, full and short alternating, flush to the left edge. A glyph: no solid. */
export default defineIcon({
  id: 'align-left',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'flush left', 'paragraph', 'format', 'alignment', 'left'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'left'),
});
