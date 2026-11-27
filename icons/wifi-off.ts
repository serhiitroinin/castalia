import { defineIcon, part } from '@castalia/dsl';
import { cutBase, cutSlash, offSlash, solidOff } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { is16, wifiDot, wifiHome, wifiWave, wifiWedge, type WifiPlace } from './wifi.ts';

/**
 * Wifi-off: the wifi mark crossed by the `off` slash (full diagonal, the same line as `badge('off')`), always
 * with the badge gap. From 20px the slash runs nearly along the waves' right halves, so cutting the waves back
 * (bell-off) would eat the inner and middle waves whole: the fan stays whole instead and the slash is cut back
 * round it (candy-off, `cutSlash`), leaving a head and a tail. At 16 the mark sits 1.25 lower, far enough off
 * the diagonal that the waves are cut back round the slash as on bell-off (`cutBase`), and the solid wedge's
 * side (parallel to the slash at ±45°) keeps a full gap from it.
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
    const { solid, p } = ctx;
    const home = wifiHome(ctx);
    const at: WifiPlace = is16(ctx) ? { ...home, c: [home.c[0], home.c[1] + 1.25] } : home;
    const o = p(...at.c);
    if (solid) {
      return {
        wifi: part(wifiWedge(ctx, at), { origin: o }),
        off: part(solidOff(ctx)),
      };
    }
    const waves = ([0, 1, 2] as const).map((i) => wifiWave(ctx, i, at));
    const dot = wifiDot(ctx, at);
    // 16: the lowered fan clears the slash enough to be cut back round it (bell-off). Larger, the slash runs
    // along the waves, so they stay whole and the slash is cut back round them (candy-off).
    const sixteen = is16(ctx);
    return {
      dot: part([dot], { origin: o }),
      wifi: part(sixteen ? cutBase(ctx, waves) : waves, { origin: o }),
      off: part(sixteen ? [offSlash(ctx)] : cutSlash(ctx, [...waves, dot])),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
