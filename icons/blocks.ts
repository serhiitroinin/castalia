import { defineIcon, part, roundedRect } from '@castalia/dsl';

/**
 * Building blocks (UI units, centrelines): a 2 × 2 grid of squircle blocks (reach 2, as boxes.ts's parcels) on
 * the live area's bottom-left corner, the top-right one lifted out of its slot by `LIFT` up and right. The block
 * size fills the live area: two blocks and one gap across, plus the lift. Gaps are two strokes on the centreline
 * at every size (3 / 3.6 / 4.5). Tilting the lifted block was tried: the turned squircle snaps lumpy and warps
 * the snapping of the blocks beside it, so it is only lifted.
 */
const LO = 2.75;
const HI = 21.25;
const REACH = 2;
const LIFT = 2;

/** Blocks: three building blocks in an L and a fourth lifted off the corner, being placed. No solid. */
export default defineIcon({
  id: 'blocks',
  tier: 'standard',
  tags: ['widgets', 'modules', 'extensions', 'building blocks', 'addons', 'apps'],
  category: 'dev',
  parts: ({ p, s, stroke }) => {
    const g = 2 * (stroke / s(1));
    const w = (HI - LO - g - LIFT) / 2;
    const sq = (x: number, y: number) => roundedRect(...p(x, y), s(w), s(w), s(REACH));
    const far = LO + w + g;
    const low = HI - w;
    return {
      placed: part([sq(LO, low - g - w), sq(LO, low), sq(far, low)]),
      lifted: part([sq(far + LIFT, LO)], { origin: p(far + w / 2, low - g - w / 2) }),
    };
  },
});
