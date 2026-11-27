import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { keyboardCase, keyboardKeys } from './keyboard.ts';

/**
 * Keyboard-off: keyboard.ts's case and keys crossed by the `off` slash (full diagonal, the line of
 * `badge('off')`), as camera-off. The case and spacebar are cut back around the slash with the badge gap;
 * key dots drop out only where the slash covers them (gap 0). No solid.
 */
export default defineIcon({
  id: 'keyboard-off',
  tier: 'rich',
  tags: ['keyboard', 'typing', 'disabled', 'no input', 'keys', 'slash'],
  category: 'devices',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const keys = keyboardKeys(ctx);
    return {
      case: part(clearOf(ctx, [keyboardCase(ctx)], [slash])),
      keys: part([
        ...clearOf(ctx, keys.filter((k) => k.kind === 'dot'), [slash], 0),
        ...clearOf(ctx, keys.filter((k) => k.kind !== 'dot'), [slash]),
      ]),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
