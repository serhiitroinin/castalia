import { durations, easings, motionCharacters, springs } from '@castalia/rulebook';
import type { MotionInput, MotionSpec } from './types.js';

const durationTokens = Object.keys(durations);
const easingTokens = [...Object.keys(easings), ...Object.keys(springs)];
const triggers = ['hover', 'state', 'loop', 'once', 'reveal'];
const properties = ['rotate', 'translate', 'scale', 'opacity', 'draw'];

const vec2 = { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2 } as const;

/** JSON Schema (draft 2020-12) for `<id>.motion.json`. */
export const motionSpecJsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://castalia.dev/schema/motion.v1.json',
  title: 'Castalia icon motion spec',
  type: 'object',
  required: ['version', 'icon', 'size', 'viewBox', 'parts', 'recipes'],
  additionalProperties: false,
  properties: {
    $schema: { type: 'string' },
    version: { const: 1 },
    icon: { type: 'string', pattern: '^[a-z]+(-[a-z]+)*$' },
    size: { enum: ['ui', 'display'] },
    viewBox: { type: 'number' },
    parts: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        required: ['origin', 'pathLength'],
        additionalProperties: false,
        properties: { origin: vec2, pathLength: { type: 'number', minimum: 0 } },
      },
    },
    recipes: { type: 'array', items: { $ref: '#/$defs/recipe' } },
    morphs: {
      type: 'array',
      items: {
        type: 'object',
        required: ['to', 'parts'],
        additionalProperties: false,
        properties: {
          to: { type: 'string' },
          parts: {
            type: 'array',
            items: {
              type: 'object',
              required: ['from', 'to'],
              additionalProperties: false,
              properties: { from: { type: 'string' }, to: { type: 'string' } },
            },
          },
        },
      },
    },
  },
  $defs: {
    recipe: {
      type: 'object',
      required: ['name', 'trigger', 'tracks'],
      additionalProperties: false,
      properties: {
        name: { type: 'string' },
        trigger: { enum: triggers },
        stagger: { type: 'number', minimum: 0 },
        iterations: { oneOf: [{ type: 'integer', minimum: 1 }, { const: 'infinite' }] },
        character: { enum: Object.keys(motionCharacters) },
        tracks: { type: 'array', minItems: 1, items: { $ref: '#/$defs/track' } },
      },
    },
    track: {
      type: 'object',
      required: ['part', 'property', 'keyframes', 'duration', 'easing'],
      additionalProperties: false,
      properties: {
        part: { type: 'string' },
        property: { enum: properties },
        duration: { enum: durationTokens },
        easing: { enum: easingTokens },
        delay: { type: 'number', minimum: 0 },
        keyframes: {
          type: 'array',
          minItems: 2,
          items: {
            type: 'object',
            required: ['at', 'value'],
            additionalProperties: false,
            properties: {
              at: { type: 'number', minimum: 0, maximum: 1 },
              value: { oneOf: [{ type: 'number' }, vec2] },
            },
          },
        },
      },
    },
  },
} as const;

export interface MotionIssue {
  readonly path: string;
  readonly message: string;
}

/**
 * Semantic validation of authored motion against the icon's part names.
 * (Structural validation is the JSON Schema's job; this catches what the schema can't.)
 */
export function validateMotion(motion: MotionInput | MotionSpec, partNames: readonly string[]): MotionIssue[] {
  const issues: MotionIssue[] = [];
  const parts = new Set(partNames);
  const names = new Set<string>();
  motion.recipes.forEach((recipe, ri) => {
    const rp = `recipes[${ri}]`;
    if (names.has(recipe.name)) issues.push({ path: rp, message: `duplicate recipe name "${recipe.name}"` });
    names.add(recipe.name);
    if (!triggers.includes(recipe.trigger)) issues.push({ path: rp, message: `unknown trigger "${recipe.trigger}"` });
    const character = recipe.character ? motionCharacters[recipe.character] : undefined;
    if (recipe.character && !character) issues.push({ path: rp, message: `unknown character "${recipe.character}"` });
    recipe.tracks.forEach((track, ti) => {
      const tp = `${rp}.tracks[${ti}]`;
      if (character && (track.duration !== character.duration || track.easing !== character.easing)) {
        issues.push({
          path: tp,
          message: `${recipe.character} recipes use duration "${character.duration}" and easing "${character.easing}"`,
        });
      }
      if (!parts.has(track.part)) issues.push({ path: tp, message: `unknown part "${track.part}"` });
      if (!(track.duration in durations)) issues.push({ path: tp, message: `unknown duration token "${track.duration}"` });
      if (!easingTokens.includes(track.easing)) issues.push({ path: tp, message: `unknown easing token "${track.easing}"` });
      if (track.keyframes.length < 2) issues.push({ path: tp, message: 'a track needs at least 2 keyframes' });
      let last = -1;
      for (const kf of track.keyframes) {
        if (kf.at < 0 || kf.at > 1 || kf.at < last) {
          issues.push({ path: tp, message: 'keyframe offsets must be ascending within 0..1' });
          break;
        }
        last = kf.at;
        const isVec = Array.isArray(kf.value);
        if (track.property === 'translate' && !isVec) issues.push({ path: tp, message: 'translate keyframes take [dx, dy]' });
        if (track.property !== 'translate' && isVec) issues.push({ path: tp, message: `${track.property} keyframes take a number` });
      }
    });
  });
  for (const morph of motion.morphs ?? []) {
    for (const pair of morph.parts) {
      if (!parts.has(pair.from)) issues.push({ path: `morphs.${morph.to}`, message: `unknown part "${pair.from}"` });
    }
  }
  return issues;
}
