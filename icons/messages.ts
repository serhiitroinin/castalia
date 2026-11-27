import { defineIcon, elementGeometry, geometry as G, part, path, type Ctx, type Element, type Subpath, type Vec } from '@castalia/dsl';
import { insideOf, trim } from './image.ts';
import { bubble } from './message.ts';

/**
 * The two bubbles (UI units): message's bubble scaled by `k`. The front one is pinned by its tail tip and left
 * wall to the canvas's lower left (6.5 21.5 → its own tip, 2.75 → x 2.75); the back one by its top-right
 * corner to the upper right, its tail tucked away behind the front bubble.
 */
const FRONT_K = 0.72;
const BACK_K = 0.72;

/** `ctx` with `p` drawing message's bubble scaled by `k` about (`ax`, `ay`) onto (`tx`, `ty`). */
function scaledCtx(ctx: Ctx, k: number, [ax, ay]: Vec, [tx, ty]: Vec): Ctx {
  return { ...ctx, p: (x: number, y: number) => ctx.p(tx + (x - ax) * k, ty + (y - ay) * k) } as Ctx;
}

const front = (ctx: Ctx, fill: boolean): Element =>
  bubble(scaledCtx(ctx, FRONT_K, [2.75, 21.5], [2.75, 21.5]), 5, fill ? { fill: true } : {});
const back = (ctx: Ctx, fill: boolean): Element =>
  bubble(scaledCtx(ctx, BACK_K, [21.25, 2.75], [21.25, 2.75]), 5, fill ? { fill: true } : {});

/**
 * Messages: two of message's bubbles, the front one lower left with its tail, the back one upper right peeking
 * out above and beside it, cut clear of the front one by a stroke of air (the badge gap). Solid: the front
 * bubble fills; the back one fills too, notched along the same clearance line round the front.
 */
export default defineIcon({
  id: 'messages',
  tier: 'standard',
  tags: ['chats', 'conversation', 'discussion', 'forum', 'comments', 'dialogue'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const gap = Math.max(grid.badge.gap, stroke);
    const [fsp] = elementGeometry(front(ctx, false), grid);
    const inFront = insideOf(fsp!);
    const L = G.subpathLength(fsp!);
    const n = Math.ceil(L / 0.1);
    const pts: Vec[] = [];
    for (let i = 0; i <= n; i++) pts.push(G.subpathPointAt(fsp!, (i / n) * L));
    const R = stroke + gap;
    const near = (q: Vec): boolean => inFront(q) || pts.some((m) => G.dist(q, m) < R);
    const frontPart = part([front(ctx, solid)], { origin: p(9.4, 14.6) });
    if (!solid) {
      const cut = trim(ctx, back(ctx, false), near).flatMap((el): Element[] => {
        if (el.kind !== 'path') return [el];
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= ctx.s(2));
        return sps.length ? [path(G.subpathsToD(sps))] : [];
      });
      return { back: part(cut, { origin: p(14.6, 8.2) }), front: frontPart };
    }
    // Solid: the back's outline with the near stretch removed, closed along the clearance line round the front.
    const [bsp] = elementGeometry(back(ctx, true), grid);
    const pieces = G.removeIntervals(bsp!, G.insideIntervals(bsp!, near));
    const open: Subpath =
      pieces.length === 2 ? { closed: false, segments: [...pieces[1]!.segments, ...pieces[0]!.segments] } : pieces[0]!;
    // The clearance line is star-shaped about the front body's centre: its radius along each ray.
    const c = p(9.4, 13.4);
    const rho = (t: number): Vec => {
      const u: Vec = [Math.cos(t), Math.sin(t)];
      let lo = 0;
      let hi = ctx.s(24);
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2;
        if (near(G.add(c, G.mul(u, m)))) lo = m;
        else hi = m;
      }
      return G.add(c, G.mul(u, (lo + hi) / 2));
    };
    const a = G.subpathStart(open);
    const b = G.subpathEnd(open);
    const ang = (q: Vec): number => Math.atan2(q[1] - c[1], q[0] - c[0]);
    const t0 = ang(b);
    let ccw = ang(a) - t0;
    while (ccw <= 0) ccw += 2 * Math.PI;
    const inBack = insideOf(bsp!);
    const span = inBack(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
    const steps = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
    let d = G.subpathToD(open);
    for (let i = 1; i < steps; i++) {
      const q = rho(t0 + (span * i) / steps);
      d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
    }
    return { back: part([path(`${d}Z`, { fill: true })], { origin: p(14.6, 8.2) }), front: frontPart };
  },
});
