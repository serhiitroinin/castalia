import { defineIcon, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { cutBase, offSlash } from './_cut.ts';
import { keyboardCase, keyboardKeys } from './keyboard.ts';

/**
 * Keyboard-off: keyboard.ts's case and keys crossed by the `off` slash (full diagonal, the line of
 * `badge('off')`), as camera-off. The case, spacebar and key dots are cut back around the slash with the
 * badge gap (`cutBase`, as bell-off). No solid.
 */
export default defineIcon({
  id: 'keyboard-off',
  tier: 'rich',
  tags: ['keyboard', 'typing', 'disabled', 'no input', 'keys', 'slash'],
  category: 'devices',
  parts: (ctx) => ({
    case: part(cutBase(ctx, [keyboardCase(ctx)])),
    keys: part(cutBase(ctx, keyboardKeys(ctx))),
    off: part([offSlash(ctx)]),
  }),
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
