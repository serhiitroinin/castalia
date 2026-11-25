# Climb orchestration

This file is for the agent that runs the meaning check (docs/decisions.md, "v2 style"). Style is settled by rules and automated checks, not by judges. Judges answer one question: **what does this icon show?** The CLI makes packets and does the arithmetic. You dispatch judges and implementers. Nothing here calls a model API.

Run commands from the repo root: `pnpm climb <cmd> …`. It builds `@castalia/climb` and its dependencies first. Everything is written under `pipeline/climb/.runs/<batch>/` (gitignored; `CASTALIA_CLIMB_RUNS` overrides the location). Reference SVGs are cached in `pipeline/climb/.cache/refs/`.

## Two gates

| gate | who | passes if |
| --- | --- | --- |
| L1 | the CLI | lint clean in every target (`ui-16`, `ui-20`, `ui`, solids, `display`); in the 16px drawing no collision and optical centre ≤ 1px off; ink 0.55–1.8× the seed-set median at 16px (lean tier and glyphs may run light, which only warns); not a near-copy of a reference library's drawing of the same concept |
| meaning | 3 blind judges: `opus` (Claude Opus 5.5), `codex` (Codex, GPT), `muse` (Muse Wonder) | at least 2 of 3 name the icon right with their **first** guess |

Only icons that pass L1 are shown to judges. An implementer can run L1 alone at any time: `pnpm climb l1 --icons <ids>`.

Use the same judge ids every round; history is keyed by them.

## One round

```
1. pnpm climb judge-prep --batch B --icons search,mail,…   # first round; later rounds omit --icons
   → new round: L1, a blind naming packet, one leak-checked copy per judge in $TMPDIR/naming-<hash>/<judge>/,
     and the task text for each judge
2. dispatch the 3 judges in parallel, each with its own task text exactly as printed
   (answers land in $TMPDIR/naming-<hash>/out/<judge>.json)
3. pnpm climb collect --batch B                             # ingest + score → table, report.md, briefs/*.md
4. for every briefs/<icon>.md: dispatch one implementer agent with the brief (one icon per agent)
5. pnpm climb history --batch B                             # status per icon across rounds
6. repeat until collect prints BATCH PASSES
```

Every `judge-prep` starts a new round (`--round N` picks the number) and shows **every** icon of the batch again, passed or not: a redraw of one icon can change how its neighbours are read, and each round reshuffles the image codes. `--json` prints `{round, judges: [{judge, dir, out, task}]}` for scripted dispatch.

`collect` stops before scoring if a verdict file is missing (it lists the paths) or if any verdict fails validation. Send the judge the printed problems and ask for a corrected file. Do not fix verdicts by hand.

If an icon fails two rounds running with the same wrong guesses, stop and ask the user: the metaphor may be the wrong one, not the drawing.

Lower-level commands: `prepare` (L1 + packet, no judge copies), `ingest --judge J --file F`, `score`.

## The packet

Each icon that passes L1 is one image, `q-NN.png`: the 16px drawing ("small") and the 24px drawing ("regular") at 16, 24 and 48px, on light and dark. One icon per image, so judges can't name an icon by contrast with its neighbours. The codes are shuffled per (batch, round). `key.json` (code → icon) stays in the round folder.

Judges give up to 3 guesses per image, best first, 1–3 words each, as a plain user would name it.

## Pass rule

- A guess is right when it contains an accepted name as whole words, after lowercasing, dropping punctuation and numbers, and folding simple plurals ("Settings" matches `setting`; "gearbox" does not match `gear`).
- Accepted names are the icon id, its concepts in `research/concepts.json` (via `meaning.json` `concepts` when the id differs from the concept id), **every** name the reference libraries use for those concepts, and the hand list in `meaning.json` `accept`. Add a synonym there only when it names the same thing; never to rescue a misread.
- An icon passes when at least ⌈⅔ × judges⌉ answers (2 of 3) are right at their first guess. A right second or third guess is reported but does not count.
- `pending`: fewer answers than judges. A missing judge never turns into a pass or a fail.
- The batch passes when every icon passes in the same round.

## Keeping judges blind

- **Hand a judge only its own copy of the packet.** `judge-prep` makes the copies (old copies wiped) and fails loudly, removing them, if any file is a key file, is named after an icon of the round, or names the project or a reference library.
- **Never pass these to a judge:** `key.json`, `meta.json`, `l1.json`, `batch.json`, `score.json`, `renders/`, `report.md`, `briefs/`, earlier verdicts, or anything in `.cache/refs/`.
- **Never say what an icon is meant to be**, name a library or the project, or say which round it is, in the dispatch message or a follow-up. Do not tell a judge what other judges said.
- The judge folder sits under `$TMPDIR/naming-<hash>`, a hash of (batch, round), so its path names nothing.

## Judge instructions (paste as-is)

`judge-prep` prints this with the paths filled in:

> You are a judge. Everything you need is in the folder `<PACKET_DIR>`. Read `prompt.md` there and follow it exactly. Look at every PNG it lists, at real size as well as zoomed. Write your answers as a single JSON object to `<OUTPUT_FILE>`, validating against `schema.json` in the same folder. Do not read any other files or folders, and do not search the web. Reply with only the output path when done.

Codex: run it with the packet as its working directory and image input enabled. Muse Wonder: attach the PNGs plus `prompt.md` and `schema.json`, then save the JSON it returns to the output file. A reply wrapped in a ```json fence is accepted.

## Implementers

Each brief (`briefs/<icon>.md`) names the construction file, lists every judge's guesses and the accepted names, or, for an L1 fail, the failures. The implementer changes only that construction, keeps the v2 rules (docs/design-statement.md), and must see `pnpm climb l1 --icons <id>` print `ok` before handing back. They must not read verdicts of other icons or the key.

## Files

```
.runs/<batch>/
  batch.json                 icon ids → construction files
  round-NN/
    meta.json  l1.json       inputs, references compared, seed-set ink, L1 results
    renders/<id>.svg, <id>-16.svg, <id>@16|24-light|dark.png
    packet/{prompt.md, schema.json, q-NN.png}   ← a judge sees only a copy of this
    key.json                 code → icon (never to a judge)
    verdicts/<judge>.raw.json, <judge>.json     as received + unblinded
    score.json  report.md
    briefs/<icon>.md         one per fail or L1 fail
```

## Dry run / testing

`pnpm climb fake-verdicts --batch B --out <dir> [--misread ids]` writes synthetic answers for `fake-a`, `fake-b` and `fake-c` (misread icons get "blob"). They are generated **from the key**, so they are not blind and must never stand in for a judge. Feed them with `ingest`, then `score`.
