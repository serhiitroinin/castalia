import { defineIcon, geometry as G, line, part, path } from '@castalia/dsl';
import { outlineOf, spansToD } from './diamond.ts';
import { clear, layout, node, nodeR, trunk } from './git-branch.ts';

/** Dashes on the right line: two, so each stays a dash (not a dot) at 16. */
const DASHES = 2;

/**
 * git-pull-request with the right line dashed and no arrow: the request is not open yet. The dashed run starts
 * one stroke clear of the right node's ring and stops level with the top of the top-left node; dashes and gaps
 * follow the set's dash rhythm (diamond.ts: a centreline gap of two strokes). No solid.
 */
export default defineIcon({
  id: 'git-pull-request-draft',
  tier: 'standard',
  tags: ['pull request', 'draft', 'work in progress', 'git', 'wip', 'pr'],
  category: 'dev',
  parts: (ctx) => {
    const { p } = ctx;
    const { r, t, b } = layout(ctx);
    const sp = outlineOf(ctx, line(p(r, b - clear(ctx)), p(r, t - nodeR(ctx))));
    const L = G.subpathLength(sp);
    const gap = 2 * ctx.stroke;
    const dash = (L - (DASHES - 1) * gap) / DASHES;
    const spans = Array.from({ length: DASHES }, (_, i) => [i * (dash + gap), i * (dash + gap) + dash] as [number, number]);
    return {
      trunk: part(trunk(ctx)),
      request: part([node(ctx, r, b), path(spansToD(sp, spans))]),
    };
  },
});
