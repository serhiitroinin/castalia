import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { SPEAKER, WAVES, speaker, wave } from './volume.ts';

/** With one wave the drawing is left-heavy, so speaker and wave move right together. */
const SHIFT = 2;

/**
 * Volume-low: volume's speaker and inner wave, without the outer wave, shifted 2 right so the pair sits
 * centred. No solid (concept entry).
 */
export default defineIcon({
  id: 'volume-low',
  tier: 'standard',
  tags: ['speaker', 'sound', 'quiet', 'volume down', 'audio', 'soft'],
  category: 'media',
  parts: (base) => {
    const ctx = { ...base, p: (x: number, y: number) => base.p(x + SHIFT, y) };
    return {
      speaker: part([speaker(ctx)], { origin: ctx.p(SPEAKER.mouth, 12) }),
      'wave-inner': part([wave(ctx, 0)], { origin: ctx.p(...WAVES.c) }),
    };
  },
  motion: { recipes: [pop(['wave-inner'], 'state', 'quieter')] },
});
