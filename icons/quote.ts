import { defineIcon, dot, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * One heavy opening quote mark (UI units), message-square-quote's mark grown: a round blob (r `blob`) centred on
 * (`x`, `y`) with a tail that leaves its left side, flush with the blob's edge, and curls up and over to the
 * right as a printed “. `g` scales the tail (3.75 tall at 1).
 */
export function heavyQuote({ p, s, stroke }: Ctx, x: number, y: number, blob: number, g: number): Element[] {
  const l = x - blob + stroke / s(1) / 2;
  const d = `M${l} ${y}C${l} ${y - 2.25 * g} ${x - 0.5 * g} ${y - 3.5 * g} ${x + 1.25 * g} ${y - 3.75 * g}`;
  return [dot(p(x, y), s(blob)), path(transformPath(d, { scale: s(1) }))];
}

/**
 * Quote: a pair of heavy opening quote marks, blobs r 3, tails 7.5 tall (g 2), 9.5 apart; the pair's ink box
 * centred on the canvas. A glyph: no solid.
 */
export default defineIcon({
  id: 'quote',
  tier: 'lean',
  glyph: true,
  tags: ['quotation', 'blockquote', 'citation', 'quote marks', 'cite', 'testimonial'],
  category: 'text-editing',
  parts: (ctx) => {
    const blob = 3;
    const g = 2;
    const pitch = 9.5;
    const k = ctx.stroke / ctx.s(1);
    const top = 3.75 * g + k / 2;
    const y = 12 + (top - blob) / 2;
    const x = 12 - pitch / 2 - (1.25 * g - blob) / 2;
    return { quotes: part([...heavyQuote(ctx, x, y, blob, g), ...heavyQuote(ctx, x + pitch, y, blob, g)]) };
  },
});
