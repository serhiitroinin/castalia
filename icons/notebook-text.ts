import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { NOTEBOOK, notebookCover, notebookRings, strokeK, writeLeft } from './notebook.ts';

/**
 * Text lines on the notebook's cover, from `writeLeft` (clear of the rings) to a stroke of ink inside the
 * right edge: three at 24 (y 8.5, 12, 15.5, the last short), two at 20 and 16 (y 9.75, 14.25), both full
 * at 16. Knocked out in the solid.
 */
export function coverText(ctx: Ctx): Element[] {
  const { p, solid } = ctx;
  const k = strokeK(ctx);
  const l = writeLeft(ctx);
  const full = NOTEBOOK.r - 2 * k;
  const ys = k > 1.6 ? [9.75, 14.25] : [8.5, 12, 15.5];
  // At 16 the lines are already short (12–16), so both run full.
  const short = k > 2 ? full : l + (full - l) * 0.6;
  return ys.map((y, i) => line(p(l, y), p(i === ys.length - 1 ? short : full, y), { knock: solid }));
}

/** Notebook-text: the notebook with text lines on its cover, the last one short. Solid: lines cut out. */
export default defineIcon({
  id: 'notebook-text',
  tier: 'standard',
  tags: ['notes', 'journal', 'diary', 'notepad', 'writing', 'lines'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({
    cover: part([notebookCover(ctx, { fill: true }), ...coverText(ctx)]),
    rings: part(notebookRings(ctx)),
  }),
});
