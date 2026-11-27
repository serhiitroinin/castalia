import { defineIcon } from '@castalia/dsl';
import { sliders } from './sliders-horizontal.ts';

/** Sliders-vertical: sliders-horizontal turned upright (rails on x 5 / 12 / 19, knobs at 8, 16, 10.5 down them). No solid. */
export default defineIcon({
  id: 'sliders-vertical',
  tier: 'lean',
  tags: ['faders', 'mixer', 'equalizer', 'adjust', 'controls', 'audio'],
  category: 'actions',
  parts: (ctx) => sliders(ctx, true),
});
