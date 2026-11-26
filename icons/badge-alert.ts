import { defineIcon, dot, line, part } from '@castalia/dsl';
import { SEAL_C, sealOutline } from './badge.ts';

/**
 * Badge-alert: the badge seal with triangle-alert's mark inside, a 4.5 stem and a dot, centred on the
 * seal (the 12 and 6 o'clock lobes give the mark its height). No solid.
 */
export default defineIcon({
  id: 'badge-alert',
  tier: 'standard',
  tags: ['warning', 'attention', 'exclamation', 'seal', 'notice', 'unverified'],
  category: 'status',
  parts: (ctx) => {
    const { p } = ctx;
    const [x, y] = SEAL_C;
    return {
      seal: part([sealOutline(ctx)], { origin: p(x, y) }),
      mark: part([line(p(x, y - 4.25), p(x, y + 0.25)), dot(p(x, y + 3.5))]),
    };
  },
});
