import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * One landscape window (centrelines 18.5 × 15, the container reach) cut in two by a full-height
 * divider: a split view in two columns. Drawing one frame with a seam, not two loose panes, keeps it
 * from reading as a pause sign. `split-vertical` is the same window cut by a full-width divider.
 */
const W = 18.5;
const H = 15;
const R = 3.5;

/** The window and its divider; `rows` cuts it top and bottom instead of side by side. */
export function panes({ p, s }: Ctx, rows = false) {
  const [x0, y0] = [12 - W / 2, 12 - H / 2];
  return [
    roundedRect(...p(x0, y0), s(W), s(H), s(R)),
    rows ? line(p(x0, 12), p(x0 + W, 12)) : line(p(12, y0), p(12, y0 + H)),
  ];
}

/** Side by side: a split view in two columns. */
export default defineIcon({
  id: 'split-horizontal',
  tier: 'standard',
  tags: ['split view', 'columns', 'side by side', 'dual pane', 'layout', 'divide'],
  category: 'layout',
  parts: (ctx) => ({ panes: part(panes(ctx)) }),
});
