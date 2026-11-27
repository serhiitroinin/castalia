import { defineIcon, line, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { openCloudD, segDist, type P } from './cloud.ts';

/**
 * Arrow (x 12, y 11–21) with `wing`-long head strokes per stroke `k` (UI units). 16px (stroke 2.25) shortens the
 * wings so the cloud's ends can reach further down. The cloud and its fillets come from cloud.ts.
 */
const wingFor = (k: number) => (k > 2 ? 3 : 3.5);
const ARROW = { top: 11, bottom: 21 } as const;

/** Arrow centrelines (UI units) on x 12: `down` puts the head at the bottom. Tip 0.5 past the shaft end, as on arrow-right. */
function arrowSegs(down: boolean, wing: number): { shaft: [P, P]; head: [P, P, P] } {
  const { top, bottom } = ARROW;
  const tip = down ? bottom : top;
  const back = down ? -wing : wing;
  return {
    shaft: down ? [[12, top], [12, bottom - 0.5]] : [[12, top + 0.5], [12, bottom]],
    head: [[12 - wing, tip + back], [12, tip], [12 + wing, tip + back]],
  };
}

/**
 * Cloud outline, open at the bottom: cloud.ts's open cloud at HOME, each end running as far round its lobe as it
 * can while keeping one stroke of ink gap (plus a quarter unit for snapping) to the arrow, so the break is fitted
 * per size.
 */
export function cloudPath(k: number, down: boolean): string {
  const { shaft, head } = arrowSegs(down, wingFor(k));
  const segs: [P, P][] = [shaft, [head[0], head[1]], [head[1], head[2]]];
  return openCloudD(k, (q) => segs.every(([a, b]) => segDist(q, a, b) >= 2 * k + 0.25));
}

/** The cloud and its arrow for one direction, shared with `cloud-upload`. */
export function cloudParts({ p, s, stroke }: Ctx, down: boolean) {
  const k = stroke / s(1);
  const { shaft, head } = arrowSegs(down, wingFor(k));
  return {
    cloud: part([path(transformPath(cloudPath(k, down), { scale: s(1) }))]),
    arrow: part([line(p(...shaft[0]), p(...shaft[1])), polyline(head.map((q) => p(...q)))]),
  };
}

/**
 * Cloud of three soft lobes (filleted joins, r 2.5; 1.25 at 16px) with an arrow dropping out of it. The cloud is
 * open at the bottom: its ends stop one stroke clear of the arrow head, at every size. No solid.
 */
export default defineIcon({
  id: 'cloud-download',
  tier: 'standard',
  tags: ['cloud', 'download', 'sync', 'backup', 'storage', 'arrow'],
  category: 'actions',
  parts: (ctx) => cloudParts(ctx, true),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
