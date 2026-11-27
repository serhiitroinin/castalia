import { defineIcon, part } from '@castalia/dsl';
import { cutBase, cutSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { networkLinks, networkNodes } from './network.ts';

/**
 * Network-off: network.ts's star crossed by the `off` slash (full TLBR diagonal, the line of `badge('off')`).
 * The slash lies along the star's TL and BR links, so the hub stays whole and the slash is cut around it with
 * the badge gap (candy-off); the links and nodes on the diagonal are cut back around the slash (bell-off), which
 * leaves the hub, its TR and BL arms and the two slash halves pointing at the hub. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'network-off',
  tier: 'standard',
  tags: ['offline', 'disconnected', 'no connection', 'lan', 'disabled', 'slash'],
  category: 'dev',
  parts: (ctx) => {
    const [hub, ...corners] = networkNodes(ctx);
    const links = cutBase(ctx, networkLinks(ctx));
    return {
      ...(links.length ? { links: part(links) } : {}),
      nodes: part([hub!, ...cutBase(ctx, corners)], { origin: ctx.p(12, 12) }),
      off: part(cutSlash(ctx, [hub!])),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
