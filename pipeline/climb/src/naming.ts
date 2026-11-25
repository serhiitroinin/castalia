import { z } from 'zod';
import { meaningRule, SIZES } from './config.js';

/** Thrown for anything a judge or an operator must fix (bad verdict, missing round). Exit code 2. */
export class VerdictError extends Error {}

const guess = z.string().trim().min(1).max(60);

export const verdictSchema = z
  .object({
    judge: z.string().optional(),
    answers: z
      .array(
        z
          .object({
            image: z.string().regex(/^q-\d{2,3}$/).describe('Image code from the file name, e.g. "q-03".'),
            guesses: z.array(guess).min(1).max(meaningRule.guesses).describe('What the icon depicts, best guess first, 1–3 words each.'),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

export type Verdict = z.infer<typeof verdictSchema>;

/** JSON Schema handed to judges (draft 2020-12). */
export const jsonSchema = (): unknown => z.toJSONSchema(verdictSchema, { target: 'draft-2020-12' });

const formatZodError = (err: z.ZodError): string => err.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');

/** Code → icon id for one round. Never in a judge's folder. */
export interface NamingKey {
  readonly codes: Readonly<Record<string, string>>;
}

/** One judge's answer for one icon, unblinded. */
export interface Answer {
  readonly icon: string;
  readonly judge: string;
  readonly guesses: readonly string[];
}

/** Validate a verdict against the schema and the key: every image answered exactly once, nothing else. */
export function parseVerdict(json: unknown, key: NamingKey, judge: string): Answer[] {
  const r = verdictSchema.safeParse(json);
  if (!r.success) throw new VerdictError(`verdict does not match the schema:\n${formatZodError(r.error)}`);
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const a of r.data.answers) {
    if (!(a.image in key.codes)) problems.push(`  - unknown image ${a.image}`);
    else if (seen.has(a.image)) problems.push(`  - ${a.image} answered twice`);
    seen.add(a.image);
  }
  for (const code of Object.keys(key.codes)) if (!seen.has(code)) problems.push(`  - ${code} has no answer`);
  if (problems.length) throw new VerdictError(`verdict does not cover the images exactly once:\n${problems.join('\n')}`);
  return r.data.answers.map((a) => ({ icon: key.codes[a.image]!, judge, guesses: a.guesses }));
}

export function namingPrompt(images: readonly string[]): string {
  return `# What does this icon show?

You are helping test whether UI icons can be understood without a label. Answer as an ordinary person who uses apps every day would.

## What you are looking at

${images.length} images in this folder, one icon each: ${images.map((f) => `\`${f}\``).join(', ')}.

Each image shows one icon at ${SIZES.join(', ')} px, rasterised 1:1, on a light band and on a dark band. The left cell is the icon's small drawing, the right cell its regular drawing; both are the same icon. Look at the real-size renders first; that is what people see.

## For every image

Say what the icon depicts or what it would do in an app: up to ${meaningRule.guesses} guesses, best first, each 1–3 plain words (for example "trash can", "download", "shopping cart"). If you have one clear answer, give just that. Do not describe the style or the drawing quality, only the meaning.

Judge each image on its own. Do not reason from the other images, and do not try to work out which images belong together.

## Output

Write **one JSON file** to the path you were given (nothing else in it, no Markdown fences), validating against \`schema.json\` in this folder:

\`\`\`json
{ "answers": [ { "image": "q-01", "guesses": ["…"] } ] }
\`\`\`

\`image\` is the file name without \`.png\`. Answer every image exactly once. Do not read or write any file outside this folder except that output path.
`;
}
