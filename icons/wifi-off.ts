import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { is16, wifiDot, wifiHome, wifiWave, wifiWedge, type WifiPlace } from './wifi.ts';

/** `els` cut back round `guard` with `gap`, scraps shorter than a stroke dropped. */
function cut(ctx: Ctx, els: readonly Element[], guard: readonly Element[], gap: number): Element[] {
  return clearOf(ctx, els, guard, gap).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const kept = elementGeometry(el, ctx.grid).filter((sp) => G.subpathLength(sp) >= ctx.stroke);
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * Wifi-off: the wifi mark crossed by the `off` slash (full diagonal, the same line as `badge('off')`).
 * The slash runs nearly along the waves' right halves, so the badge gap (1.5) would eat the inner and middle
 * waves whole; as camera-off trims its lens tighter, the waves are cut back only by the clearance the solid's
 * heavy knock leaves (half a stroke), crumbs under a stroke dropped. What stays reads as the fan broken by the
 * slash: three short dashes left of it, the long right ends past it. At 16 the mark sits 1.25 lower so the
 * solid wedge's side (parallel to the slash at ±45°) keeps a full gap from it.
 * Solid: the knocked wedge with the slash drawn over it on a heavy (2×) knock, as eye-off.
 * Motion: the slash draws on.
 */
export default defineIcon({
  id: 'wifi-off',
  tier: 'standard',
  tags: ['wireless', 'offline', 'disconnected', 'no internet', 'network', 'slash'],
  category: 'devices',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const home = wifiHome(ctx);
    const at: WifiPlace = is16(ctx) ? { ...home, c: [home.c[0], home.c[1] + 1.25] } : home;
    const o = p(...at.c);
    if (solid) {
      return {
        wifi: part(wifiWedge(ctx, at), { origin: o }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const waves = ([0, 1, 2] as const).flatMap((i) => cut(ctx, [wifiWave(ctx, i, at)], [slash], stroke / 2));
    return {
      dot: part([wifiDot(ctx, at)], { origin: o }),
      wifi: part(waves, { origin: o }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
