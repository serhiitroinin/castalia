import { circle, defineIcon, part, path } from '@castalia/dsl';
import { cornersPart } from './scan.ts';

/**
 * User-scan: scan's brackets around user.ts's person, drawn small inside the frame's 6.5–17.5 box: head r 2.5 at
 * (12, 8.75), shoulders 8.5 wide from crown 14.25 to feet 17.5. The gap under the head stays user.ts's 3, so it
 * holds at 16 where a straight scale of user.ts would close it. Identity check, face recognition. No solid.
 */
export default defineIcon({
  id: 'user-scan',
  tier: 'standard',
  tags: ['scan', 'identity', 'verify', 'biometric', 'recognition', 'person'],
  category: 'security',
  parts: (ctx) => {
    const { p, s } = ctx;
    const at = (x: number, y: number) => p(x, y).map((n) => +n.toFixed(4)).join(' ');
    return {
      corners: cornersPart(ctx),
      person: part(
        [
          circle(p(12, 8.75), s(2.5)),
          path(`M${at(7.75, 17.5)}C${at(7.75, 15.6)} ${at(9.6, 14.25)} ${at(12, 14.25)}S${at(16.25, 15.6)} ${at(16.25, 17.5)}`),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
