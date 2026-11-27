import { defineIcon, line, part, polygon, type Ctx, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The solar panel (UI units, centrelines): a landscape parallelogram leaning back to the right, its top edge
 * x 5.25–21.25 at y 4.25 and its floor x 2.75–18.75 at y 13.75 (a 2.5 lean, still a front view, no
 * perspective), soft corners (reach 2). A rule across its middle and upright dividers following the lean
 * make the cell grid: four columns at 20 and 24, two at 16 where four would close up. The stand is a post
 * continuing the middle divider straight down from the floor to a short foot on the floor of the live area.
 */
export const SOLAR = { top: 4.25, floor: 13.75, tl: 5.25, bl: 2.75, w: 16, foot: 21.25, footHalf: 3.5 } as const;

/** Solar panel: a leaning panel grid on a stand. No solid. */
export default defineIcon({
  id: 'solar-panel',
  tier: 'standard',
  tags: ['solar', 'energy', 'renewable', 'photovoltaic', 'power', 'electricity'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { top, floor, tl, bl, w, foot, footHalf } = SOLAR;
    const mid = (top + floor) / 2;
    // A point `f` of the way across the panel (0 left edge … 1 right edge) at height y.
    const at = (f: number, y: number): Vec => {
      const left = tl + ((bl - tl) * (y - top)) / (floor - top);
      return p(left + f * w, y);
    };
    const cols = strokeK(ctx) > 2 ? [0.5] : [0.25, 0.5, 0.75];
    const postX = bl + w / 2;
    // The grid's rules stop just inside the frame (their caps still reach it), so the pixel snap can't push
    // a cap out past the frame's slanted sides.
    const i = 0.5;
    return {
      panel: part([
        polygon([
          [...at(0, top), s(2)],
          [...at(1, top), s(2)],
          [...at(1, floor), s(2)],
          [...at(0, floor), s(2)],
        ]),
        line(at(i / w, mid), at(1 - i / w, mid)),
        ...cols.map((f) => line(at(f, top + i), at(f, floor - i))),
      ]),
      stand: part([line(p(postX, floor), p(postX, foot)), line(p(postX - footHalf, foot), p(postX + footHalf, foot))]),
    };
  },
});
