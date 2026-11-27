import { defineIcon, part, type Element } from '@castalia/dsl';
import { is16, padlock, type PadlockSpec } from './lock.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** A small padlock on the shield's mark line (UI units); its keyhole a dot from 24px. */
const SMALL: PadlockSpec = { l: 8.25, r: 15.75, t: 11.25, b: 16, reach: 2, half: 2, top: 7, keyhole: 'dot', keyholeMin: 24 };
/** At 16: no keyhole, the shackle a touch wider so its inner gap holds a 2.25 stroke. */
const SMALL16: PadlockSpec = { l: 8.75, r: 15.25, t: 11, b: 15, reach: 2, half: 2.25, top: 6.5, keyhole: 'none' };

/**
 * Shield-lock: shield's outline with a small padlock (lock's `padlock`) on the mark line. Solid: the shield
 * fills and the padlock is cut out of it.
 */
export default defineIcon({
  id: 'shield-lock',
  tier: 'standard',
  tags: ['security', 'protection', 'padlock', 'locked', 'secure', 'encrypted'],
  category: 'security',
  solid: true,
  parts: (ctx) => {
    const { body, shackle } = padlock(ctx, { spec: is16(ctx) ? SMALL16 : SMALL });
    const knock = (els: Element[]): Element[] =>
      ctx.solid ? els.map((el) => ({ ...el, options: { ...el.options, knock: true } }) as Element) : els;
    return {
      shield: part([shieldOutline(ctx, { fill: true })], { origin: ctx.p(12, SHIELD_MARK_Y) }),
      lock: part(knock([...body, shackle]), { origin: ctx.p(12, SHIELD_MARK_Y) }),
    };
  },
});
