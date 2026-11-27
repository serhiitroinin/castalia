import { defineIcon, line, part, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { botParts } from './bot.ts';
import { clearOf } from './camera.ts';

/**
 * Bot-off: bot crossed by the `off` slash (full diagonal, the line of `badge('off')`), the robot cut back around it
 * with the badge gap (`clearOf`, as bell-off): the slash passes through the head between the eyes, cutting its top
 * left and bottom right corners, and clears the antenna's knob. No solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'bot-off',
  tier: 'rich',
  tags: ['robot', 'chatbot', 'ai off', 'disabled', 'assistant', 'slash'],
  category: 'ai',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const bot = botParts(ctx);
    const cut = (els: readonly Element[]) => clearOf(ctx, els, [slash]);
    return {
      head: part(cut(bot.head.elements as Element[]), { origin: p(12, 20.5) }),
      antenna: part(cut(bot.antenna.elements as Element[]), { origin: p(12, 8) }),
      face: part(cut(bot.face.elements as Element[]), { origin: p(12, 13) }),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
