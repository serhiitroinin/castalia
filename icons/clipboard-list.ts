import { defineIcon, dot, path, transformPath } from '@castalia/dsl';
import { knockIf, markedClipboard, strokeK } from './clipboard-check.ts';
import { rowYs } from './clipboard-text.ts';

/**
 * Clipboard-list: clipboard-text's rows as list items, each a bullet dot and a line. Bullet and line keep
 * a stroke of ink gap at every size (bullet x 7.75 / 8 / 8.625, line from 10.75 / 11.75 / 13.125 at
 * 24 / 20 / 16), so at 16 the lines are short stubs. Solid: filled clipboard, bullets and lines cut out.
 */
export default defineIcon({
  id: 'clipboard-list',
  tier: 'standard',
  tags: ['tasks', 'checklist', 'todo', 'items', 'inventory', 'list'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const [b, l, r] = k > 2 ? [8.625, 13.125, 15.375] : k > 1.6 ? [8, 11.75, 16] : [7.75, 10.75, 16.25];
    const o = knockIf(ctx);
    const ys = rowYs(ctx);
    // The item lines as one path, so bullets + lines stay inside the standard tier's element budget.
    const lines = path(transformPath(ys.map((y) => `M${l} ${y}H${r}`).join(''), { scale: s(1) }), o);
    return markedClipboard(ctx, [...ys.map((y) => dot(p(b, y), undefined, o)), lines]);
  },
});
