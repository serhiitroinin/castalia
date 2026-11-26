import { circle, defineIcon, part, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * The diagonal arrow inside circle-plus's ring, per stroke `k` (UI units). Tip and tail sit `run` from
 * the centre along each axis, as far out as a full stroke of gap to the ring allows (4.4 at 24, 3.85 at
 * 20, 3 at 16), so the arrow fills the ring. The head's arms run 1.3 × run (horizontal and vertical, as
 * on every 45° arrow): a long soft L that reads at 16px and sets these apart from a small centred arrow.
 */
const ringRun = (k: number) => {
  const run = k > 2 ? 3 : k > 1.6 ? 3.85 : 4.4;
  return { run, wing: run * 1.3 };
};

/** circle-plus's ring with a diagonal arrow; `dir` is where the head points ([1, 1] = down-right). */
export function circledDiagonal({ p, s, hw, stroke }: Ctx, [dx, dy]: readonly [1 | -1, 1 | -1]) {
  const { run, wing } = ringRun(stroke / s(1));
  return {
    ring: part([circle(p(12, 12), s(10) - hw)]),
    arrow: part(arrowBetween({ p }, [12 - dx * run, 12 - dy * run], [12 + dx * run, 12 + dy * run], wing)),
  };
}

/** Ring with a down-right arrow across it. A direction mark: no solid. */
export default defineIcon({
  id: 'circle-arrow-down-right',
  tier: 'standard',
  tags: ['diagonal', 'southeast', 'round', 'down', 'right', 'button'],
  category: 'arrows',
  parts: (ctx) => circledDiagonal(ctx, [1, 1]),
});
