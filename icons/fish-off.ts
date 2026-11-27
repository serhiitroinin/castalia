import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { behind } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { fishElements } from './fish.ts';
import { is16 } from './server.ts';

/**
 * fish.ts's fish turned nose-up by TILT degrees about its middle MID (it runs x 2.25..21.25 about y 12), scaled by
 * SCALE, a touch longer (LONG) and slimmer (NARROW) so the slash shows well past its back and belly, and landed at AT.
 */
const TILT = -45;
const SCALE = 0.84;
const LONG = 1.05;
const NARROW = 0.85;
const MID: Vec = [11.75, 12];
const AT: Vec = [12, 12];
/** At 16px the eye moves back and in by (EX, EY), or the tipped outline's stroke swallows it. */
const EX = -1.5;
const EY = 0.5;

/** Turn and shrink elements about MID, landing it at AT (all in drawing units). */
function tilt({ grid, p }: Ctx, els: readonly Element[]): Element[] {
  const rad = (TILT * Math.PI) / 180;
  const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
  const [m, at] = [p(...MID), p(...AT)];
  const f = (q: Vec): Vec => {
    const d0 = G.sub(q, m);
    const d: Vec = [d0[0] * LONG, d0[1] * NARROW];
    return [at[0] + SCALE * (d[0] * cos - d[1] * sin), at[1] + SCALE * (d[0] * sin + d[1] * cos)];
  };
  return els.map((el) =>
    el.kind === 'dot'
      ? { ...el, c: f(el.c) }
      : path(G.subpathsToD(elementGeometry(el, grid).map((sp) => G.mapSubpath(sp, f))), el.options),
  ) as Element[];
}

/**
 * Fish-off: fish.ts's fish, whole, swimming nose-up at 45° square across the `off` slash (full diagonal, the line of
 * `badge('off')`), which passes behind it (`behind`, as candy-off). Upright, the slash's cut took the jaw and the
 * tail joint and left a bell or a bird; any cut through a tipped fish took half its body. Kept whole, tail fork, eye
 * and body read as fish at 16px, and the slash shows past the back and the belly. The gill is left out. No solid.
 * Motion: the slash draws on.
 */
export default defineIcon({
  id: 'fish-off',
  tier: 'rich',
  tags: ['no fish', 'seafood free', 'allergy', 'vegetarian', 'disabled', 'slash'],
  category: 'food',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const eye: Vec = is16(ctx) ? [s(EX), s(EY)] : [0, 0];
    const base = fishElements(ctx, false).map((el) => (el.kind === 'dot' ? { ...el, c: G.add(el.c, eye) } : el));
    const fish = tilt(ctx, base);
    return {
      fish: part(fish, { origin: p(...AT) }),
      off: part(behind(ctx, fish, slash)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
