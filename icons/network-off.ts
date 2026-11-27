import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { networkLinks, networkNodes } from './network.ts';

/**
 * Network-off: network.ts's tree crossed by the `off` slash (full diagonal, the line of `badge('off')`), as
 * headset-off: nodes and links cut back around it with the badge gap (`clearOf`), pieces under two strokes
 * dropped. No solid.
 */
export default defineIcon({
  id: 'network-off',
  tier: 'standard',
  tags: ['offline', 'disconnected', 'no connection', 'lan', 'disabled', 'slash'],
  category: 'dev',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const cut = (els: readonly Element[]): Element[] =>
      clearOf(ctx, els, [slash]).flatMap((el): Element[] => {
        if (el.kind !== 'path') return [el];
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
        return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
      });
    const links = cut(networkLinks(ctx));
    return {
      ...(links.length ? { links: part(links) } : {}),
      nodes: part(cut(networkNodes(ctx)), { origin: ctx.p(12, 12) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
