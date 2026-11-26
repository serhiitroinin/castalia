import { defineIcon } from '@castalia/dsl';
import circleDot from './circle-dot.ts';

/**
 * Radio button (selected): the same picture as circle-dot, the ring holding a centre dot, since a radio
 * button is that mark (one concept, one picture). Reuses circle-dot's drawing. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'radio-button',
  tier: 'lean',
  tags: ['radio', 'option', 'selected', 'choice', 'input', 'form'],
  category: 'status',
  parts: (ctx) => circleDot.parts(ctx),
});
