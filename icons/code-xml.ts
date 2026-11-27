import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { chevrons } from './code.ts';
import { is16 } from './file-check.ts';

/**
 * Per size (UI units): the chevrons' scale `k` and box offset `d` (passed as spread × k), and the slash's
 * half-run `dx` across and half-height `dy` about the centre. The slash leans right like a typed "/". To keep
 * a stroke of air between the slash and the chevrons' open ends, the chevrons sit wider and a little smaller
 * than code's (1.1 against 1.3); at 16 smaller still, with a shorter slash.
 */
const XML = {
  24: { k: 1.1, d: 6.75, dx: 1.5, dy: 6.25 },
  16: { k: 0.95, d: 7.25, dx: 1.25, dy: 5 },
} as const;

/** `< / >`: code's chevrons set wide with a slash between them. */
export function codeXml(ctx: Ctx): Element[] {
  const { p } = ctx;
  const g = is16(ctx) ? XML[16] : XML[24];
  const [open, close] = chevrons(ctx, g.k, [12, 12], g.d / g.k);
  return [open!, line(p(12 + g.dx, 12 - g.dy), p(12 - g.dx, 12 + g.dy)), close!];
}

/** Code-xml: code's `< >` with a slash between, the closing-tag mark. A glyph: no solid. */
export default defineIcon({
  id: 'code-xml',
  tier: 'lean',
  glyph: true,
  tags: ['xml', 'html', 'markup', 'tag', 'developer', 'source'],
  category: 'dev',
  parts: (ctx) => {
    const [open, slash, close] = codeXml(ctx);
    return { open: part([open!]), slash: part([slash!]), close: part([close!]) };
  },
});
