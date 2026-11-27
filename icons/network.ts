import { circle, defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * Star topology (UI units, centrelines): a hub ring r 3 on the centre and four node rings r 2.5 in the
 * corners of the live area (centres 5.25 / 18.75, ink on the keyline), each joined to the hub by a diagonal
 * link running rim to rim. A star (every node on one hub) instead of a tree, so it reads as a network, not a
 * hierarchy. At 16 the node rings drop to 2.25 so their holes stay open.
 */
export const NET = { hub: 3, node: 2.5, node16: 2.25, near: 5.25, far: 18.75 } as const;

const nodeR = ({ stroke, s }: Ctx): number => (stroke / s(1) > 2 ? NET.node16 : NET.node);
const corners = (): Vec[] => [
  [NET.near, NET.near],
  [NET.far, NET.near],
  [NET.far, NET.far],
  [NET.near, NET.far],
];

/** The hub and the four corner nodes. */
export function networkNodes(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const r = nodeR(ctx);
  return [circle(p(12, 12), s(NET.hub)), ...corners().map((c) => circle(p(...c), s(r)))];
}

/** The four links, hub rim to node rim, as one path (one element, so the star stays in the standard budget). */
export function networkLinks(ctx: Ctx): Element[] {
  const { p } = ctx;
  const r = nodeR(ctx);
  const d = corners()
    .map(([x, y]) => {
      const [ux, uy] = [Math.sign(x - 12) * Math.SQRT1_2, Math.sign(y - 12) * Math.SQRT1_2];
      const [a, b] = [p(12 + NET.hub * ux, 12 + NET.hub * uy), p(x - r * ux, y - r * uy)];
      return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    })
    .join('');
  return [path(d)];
}

/** Network: four nodes linked to one hub. No solid. */
export default defineIcon({
  id: 'network',
  tier: 'standard',
  tags: ['lan', 'topology', 'nodes', 'connection', 'hub', 'star'],
  category: 'dev',
  parts: (ctx) => ({
    links: part(networkLinks(ctx)),
    nodes: part(networkNodes(ctx), { origin: ctx.p(12, 12) }),
  }),
});
