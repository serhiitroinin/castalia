import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The garage (UI units, centrelines): a wide, low gable (home's pitch is steeper) with walls x `l`–`r` from the
 * floor `b` to the eaves `e`, the apex at `apex`; a wide roll-up door x `dl`–`dr` up to `dt`, notched into the
 * floor line, its slats as many as fit two strokes apart.
 */
export const GARAGE = { l: 2.75, r: 21.25, e: 9.5, apex: 4.25, b: 21, dl: 7.5, dr: 16.5, dt: 10 } as const;

/**
 * Garage: a gable-roofed building, low and wide like a house, filled by a wide roll-up door with horizontal
 * slats (two from 20, one at 16). The pointed roof keeps it apart from warehouse's barrel roof. No solid.
 */
export default defineIcon({
  id: 'garage',
  tier: 'standard',
  tags: ['car port', 'parking', 'carport', 'shed', 'roll-up door', 'vehicle'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { l, r, e, apex, b, dl, dr, dt } = GARAGE;
    const n = Math.max(1, Math.floor((b - dt) / (2 * k + 0.05)) - 1);
    const gap = (b - dt) / (n + 1);
    return {
      house: part(
        [
          polygon([
            [...p(12, apex), s(2)],
            [...p(r, e), s(2)],
            [...p(r, b), s(2)],
            [...p(dr, b), 0],
            [...p(dr, dt), s(1.5)],
            [...p(dl, dt), s(1.5)],
            [...p(dl, b), 0],
            [...p(l, b), s(2)],
            [...p(l, e), s(2)],
          ]),
        ],
        { origin: p(12, b) },
      ),
      door: part(
        Array.from({ length: n }, (_, i) => line(p(dl, dt + gap * (i + 1)), p(dr, dt + gap * (i + 1)))),
        { origin: p(12, dt) },
      ),
    };
  },
});
