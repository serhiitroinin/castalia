import { arc, defineIcon, line, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { strokeK } from './cloud.ts';

/**
 * Wind: three gusts from the left. The top one ends in a curl rolling up and back over itself, the bottom one
 * in a curl rolling down and back under; the middle one runs furthest, uncurled, between them. Curls of 2.5.
 * 16 keeps the two curled gusts (2.25 curls, a stroke of room inside): a third would sit under a stroke away. No solid. Motion: the gusts drift right on hover.
 */
export default defineIcon({
  id: 'wind',
  tier: 'standard',
  tags: ['weather', 'breeze', 'air', 'gust', 'windy', 'blow'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const is16 = k > 2;
    const r = is16 ? 2.25 : 2.5;
    const top = 2 + k / 2 + 2 * r; // the top gust: its curl's crown ink on the live area
    const bot = 22 - k / 2 - 2 * r;
    const mid = (top + bot) / 2;
    const xt = 21.25 - k / 2 - r - 1.5; // top curl centre x
    const xb = 15.5;
    return {
      wind: part(
        [
          line(p(2.75, top), p(xt, top)),
          arc(p(xt, top - r), s(r), 180, 450),
          ...(is16 ? [] : [line(p(2.75, mid), p(21.25, mid))]),
          line(p(6, bot), p(xb, bot)),
          arc(p(xb, bot + r), s(r), 270, 270 + 270),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [nudge('wind', [1, 0])] },
});
