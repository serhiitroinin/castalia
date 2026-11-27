import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { is16, monitorGeom, monitorScreen, monitorStand } from './monitor.ts';
import { playTriangle } from './play.ts';
import { PLAY } from './step-forward.ts';

/**
 * Monitor-play: monitor's screen and stand with the family's soft play triangle on the screen, at
 * slideshow's scale (0.5 at 20 and up, 0.4 at 16 so it keeps a stroke clear of the screen), centroid a
 * quarter right of centre. The highlight is dropped for the mark. No solid.
 */
export default defineIcon({
  id: 'monitor-play',
  tier: 'rich',
  tags: ['screen', 'video', 'display', 'computer', 'watch', 'stream'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { t, b } = monitorGeom(ctx);
    const k = is16(ctx) ? 0.4 : 0.5;
    const cy = (t + b) / 2;
    return {
      screen: part([monitorScreen(ctx)]),
      stand: part(monitorStand(ctx)),
      play: part([playTriangle(ctx, 12.25 - (PLAY.along * k) / 3, cy, k)], { origin: ctx.p(12, cy) }),
    };
  },
});
