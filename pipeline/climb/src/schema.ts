import { z } from 'zod';
import { categories, type Category } from './config.js';

const score = z.number().min(0).max(10);

export const scoresSchema = z
  .object(Object.fromEntries(categories.map((c) => [c, score])) as Record<Category, typeof score>)
  .strict();

const text = z.string().trim().min(3).max(600);

export const l2FeedbackSchema = z
  .object({
    part: z.string().trim().min(1).max(80).describe('Named part from the icon\'s part list, or "general".'),
    issue: text.describe('What is wrong, concretely (where, at which size/theme).'),
    fix: text.describe('A concrete construction change (move, shorten, change radius, drop element…).'),
  })
  .strict();

export const l2VerdictSchema = z
  .object({
    level: z.literal('l2'),
    judge: z.string().optional(),
    icons: z
      .array(
        z
          .object({
            icon: z.string().min(1).describe('Row label of the candidate icon.'),
            scores: scoresSchema,
            feedback: z.array(l2FeedbackSchema).max(8),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

const letter = z.string().regex(/^[A-F]$/);

export const l3VerdictSchema = z
  .object({
    level: z.literal('l3'),
    judge: z.string().optional(),
    arenas: z
      .array(
        z
          .object({
            arena: z.string().min(1).describe('Arena id from the image file name / heading.'),
            ranking: z.array(letter).min(1).max(6).describe('Every entry letter, best first, no ties.'),
            scores: z.record(letter, scoresSchema).describe('Rubric scores for every entry letter.'),
            feedback: z
              .array(
                z
                  .object({
                    entry: letter,
                    part: z.string().trim().min(1).max(80).describe('Which part of the drawing (free words, e.g. "top-right corner", "handle"), or "general".'),
                    issue: text,
                    fix: text,
                  })
                  .strict(),
              )
              .max(30),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

export type L2Verdict = z.infer<typeof l2VerdictSchema>;
export type L3Verdict = z.infer<typeof l3VerdictSchema>;

/** JSON Schema handed to judges (draft 2020-12). */
export function jsonSchema(level: 'l2' | 'l3'): unknown {
  return z.toJSONSchema(level === 'l2' ? l2VerdictSchema : l3VerdictSchema, { target: 'draft-2020-12' });
}

/** Human-readable zod error list. */
export function formatZodError(err: z.ZodError): string {
  return err.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
}
