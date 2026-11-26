import { defineIcon, elementGeometry, geometry as G, part, path, polyline, type Ctx } from '@castalia/dsl';
import { OVERRUN, WING } from './arrow-up.ts';

/**
 * The loop: two runs at y 6.5 and 17.5 (as far apart as arrow-right's 4.5 wings allow inside the live
 * area), stubs at x 3 and 21. Each run turns down (or up) through a squircle corner into a 5.5 stub that
 * stops short of the other run, so the two arrows chase each other without touching. Each tip stops 1
 * inside the far stub, so the head tucks over the loop instead of overhanging it.
 */
export const LOOP = { top: 6.5, bottom: 17.5, left: 3, right: 21, stub: 5.5, reach: 4.5, inset: 1 } as const;

/** The two arrows of the loop: `upper` runs right along the top, `lower` runs left along the bottom. */
export function loopParts({ p, s, grid }: Ctx) {
  const { top, bottom, left, right, stub, reach, inset } = LOOP;
  const arm = (y: number, from: number, to: number, stubY: number) => {
    const d = Math.sign(to - from);
    // Shaft and head as one element (two subpaths), so each arrow costs one of the lean budget's four.
    const els = [
      polyline([p(from, stubY), [...p(from, y), s(reach)], p(to - d * OVERRUN, y)]),
      polyline([p(to - d * WING, y - WING), p(to, y), p(to - d * WING, y + WING)]),
    ];
    return [path(G.subpathsToD(els.flatMap((el) => elementGeometry(el, grid))))];
  };
  return {
    upper: part(arm(top, left, right - inset, top + stub)),
    lower: part(arm(bottom, right, left + inset, bottom - stub)),
  };
}

/** Two arrows chasing round a loop: repeat all. A control glyph: no solid. */
export default defineIcon({
  id: 'repeat',
  tier: 'lean',
  glyph: true,
  tags: ['loop', 'cycle', 'again', 'replay', 'music', 'playback'],
  category: 'arrows',
  parts: (ctx) => loopParts(ctx),
});
