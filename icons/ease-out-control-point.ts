import { defineIcon } from '@castalia/dsl';
import { easeParts } from './ease-in.ts';

/** Ease-out-control-point: ease-out's frame and curve plus the bezier handle from the start to its control-point dot. No solid. */
export default defineIcon({
  id: 'ease-out-control-point',
  tier: 'standard',
  tags: ['easing', 'bezier', 'control point', 'handle', 'curve', 'timing'],
  category: 'design',
  parts: (ctx) => easeParts(ctx, 'out', { control: true }),
});
