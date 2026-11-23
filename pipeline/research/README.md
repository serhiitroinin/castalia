# Phase 0 research pipeline

Builds the Castalia concept list from 11 icon libraries' metadata and from icon usage in `~/src`.

```sh
node pipeline/research/run.mjs           # fetch → harvest → usage → build
node pipeline/research/run.mjs build     # re-merge only (after editing synonyms.json / classify.mjs)
pnpm --dir pipeline/research research    # same thing, via package scripts
```

There are no dependencies (Node ≥ 22). Downloads are cached in `pipeline/research/.downloads/`, which is gitignored, and take about 31 MB. Downloaded files are parsed as text or JSON and never executed. Set `CASTALIA_SCAN_ROOT` to scan somewhere other than `~/src`.

## Stages

| stage | file | output |
|---|---|---|
| fetch | `lib/fetch.mjs` | jsDelivr flat listings and metadata files only (no tarballs, except the bootstrap docs `*.md` extracted from the pinned GitHub tag) |
| harvest | `lib/harvest.mjs` | `research/libraries/<lib>.json` (`{name, tags, categories}` per icon) and `_sources.json` |
| usage | `lib/usage.mjs` | `.downloads/usage-hits.json` (import statements for lucide, phosphor, tabler, radix, iconoir, heroicons and react-icons) |
| build | `lib/normalize.mjs`, `lib/build.mjs` | `research/concepts.json`, `research/usage.json`, `research/dropped.json`, `research/concepts-summary.md` |

## Sources (pinned)

| lib | package@version | names / tags / categories from |
|---|---|---|
| lucide | lucide-static@1.78.0 | `tags.json`, lucide.dev categories API; old→new names from lucide-react@1.78.0 exports |
| tabler | @tabler/icons@3.52.0 | `icons.json` (tags, category, filled flag) |
| phosphor | @phosphor-icons/core@2.1.1 | `dist/index.mjs`, parsed with a regex and never run |
| heroicons | heroicons@2.2.0 | `24/outline` file names |
| material | @material-symbols/svg-400@0.49.0 | names from the package; tags, categories and popularity from Google Fonts metadata, limited to icons that have Material Symbols Outlined (unpinned live endpoint) |
| iconoir | iconoir@7.12.2 | `icons/regular` file names |
| remix | remixicon@4.9.1 | file paths (category = folder) and `tags.json` at tag v4.9.1 |
| radix | @radix-ui/react-icons@1.3.2 | `dist/*Icon.d.ts` names |
| bootstrap | bootstrap-icons@1.13.2 | names, plus front-matter tags and categories from twbs/icons v1.13.2 docs |
| fluent | @fluentui/svg-icons@1.1.347 | file names with `_<size>_<style>` removed |
| hugeicons | @hugeicons/core-free-icons@4.4.0 | `dist/types/*Icon.d.ts` names |

## Merge rules (`lib/normalize.mjs`, data in `synonyms.json`)

Each raw name goes through these steps in order:

1. **Hyphenate.** Lowercase the name and turn `_`, spaces and `.` into `-`.
2. **Library rewrites** (`libRewrite[lib]`). These are ordered regex replacements for one library's own vocabulary:
   - Heroicons: `x-mark`→`x`, `cog-6-tooth`→`settings`, `bars-3`→`menu`, `arrow-path`→`refresh`.
   - Remix: `arrow-down-s`→`chevron-down`, `delete-bin`→`trash`.
   - Material: `expand_more`→`chevron-down`, `more_vert`→`dots-vertical`, `cancel`→`circle-x`, `description`→`file-text`.
   - Phosphor: `caret-*`→`chevron-*`, `list`→`menu`, `warning`→`triangle-alert`.
   - Radix: `cross-2`→`x`, `arrow-top-*`→`arrow-up-*`.
   - Iconoir: `nav-arrow-*`→`chevron-*`, `bin`→`trash`, `page`→`file`.
   - Fluent: `dismiss`→`x`, `navigation`→`menu`, `document-*`→`file-*`.
   - Hugeicons: `view`→`eye`, `arrow-*-01`→`chevron-*`.
   - Lucide: `delete`→`backspace`, because Lucide's `delete` is the backspace key.
   - Heroicons, Material, Remix, Bootstrap, Fluent: `window`→`app-window`. Tabler's `window` is a house window and stays apart.
   - react-icons usage: module prefixes (`Bs`, `Md`, `MdOutline`, `Hi`, `Ri`, `Io`, …) are stripped first. The base library's rules then apply.
3. **Phrase rewrites** (`phraseRewrite`). Multi-word phrases become one word: `question-mark`→`question`, `exclamation-point`→`exclamation`, `magnifying-glass`→`search`, `light-bulb`→`lightbulb`, `sign-out`→`log-out`, …
4. **Style and size tokens** (`styleTokens`) are dropped: outline, outlined, filled, solid, duotone, twotone, simple, alt, lg, sm, mini, sharp, rounded, …
   - Bootstrap's `-fill` is handled as a Bootstrap rewrite, so `fill` is not dropped from other names.
   - `bold`/`light`/`line` are not stripped as tokens, because they carry meaning in some names (`bold` text, `pencil-line`). Harvest already removes the weights in file paths.
5. **Digits.**
   - Pure numbers are dropped: `trash-2`→`trash`, `add-01`→`add`.
   - `NxN` grids are dropped.
   - Trailing digits are stripped from words: `trash3`→`trash`, `check2`→`check`.
   - Exception: tokens in `keepDigitTokens` (`3d`, `2fa`, `mp3`, `4k`, …) are kept.
6. **Number words** (`one`…`ten`) are dropped unless they are the whole name: `dice-six`→`dice`, `gear-six`→`gear`.
7. **Token synonyms** (`tokenSynonyms`) apply in every position.
   - The list is deliberately short. It only holds words that mean the same thing everywhere: `add`→`plus`, `close`/`xmark`/`dismiss`/`cancel`→`x`, `bin`→`trash`, `cog`/`gear`→`settings`, `person`→`user`, `envelope`/`email`→`mail`, `photo`/`picture`→`image`, `chat`/`comment`→`message`, `ellipsis`→`dots`, `house`→`home`, `warning`/`exclamation`→`alert`, `question`→`help`, …
   - Context-dependent words (`time`, `screen`, `work`, `number`) are deliberately left out, because a global rewrite merged unrelated icons.
8. **Modifier aliases** (`modifierAliases`) apply only after the first token, because names are object-first:
   - `pen`/`pencil`→`edit`, `slash`/`disabled`→`off`, `remove`→`minus`, `delete`/`trash`→`x`, `refresh`→`sync`.
   - So `file-pen`→`file-edit` and `bell-slash`→`bell-off`, while `pencil` alone stays an object.
9. **Merge key.** The key is the sorted multiset of non-direction tokens, plus the direction tokens (`up/down/left/right`) in their original order.
   - So `check-circle` = `circle-check` and `add-location` = `location-plus`.
   - But `chevrons-up-down` ≠ `chevrons-down-up`.
   - Repeats are kept, so `check-check` ≠ `check`.
10. **Concept synonyms** (`concepts`: canonical id → aliases). Every alias is normalised the same way, and its key is redirected to the canonical key. This handles whole-name synonyms the token rules cannot: `magnifying-glass`→`search`, `location`/`place`/`geo-alt`→`map-pin`, `warning`→`triangle-alert`, `check-box`→`square-check`, `dashboard`→`layout-dashboard`.
    - The build reports clashes (an alias that is itself canonical, or an alias claimed twice) in `.downloads/build-warnings.txt`. That file should stay empty.

**Modifier variants stay separate concepts.** `file` ≠ `file-plus` ≠ `file-x`, because the modifier is a token in the key.

**Brands are excluded.**
- A member is a brand when its library category is Brand, brands or Logos (tabler, phosphor, remix, bootstrap). Its `brand`/`logo` tokens are stripped before merging.
- Members from libraries without categories (iconoir, hugeicons, fluent, …) count as brands when their key matches a brand key and no categorised library uses that key for a non-brand icon. This keeps `x` (close) apart from `brand-x`.
- Brand concepts go to `dropped.json` with `reason: "brand"`.

## Ids

- **Canonical id.** If the concept is in `synonyms.json` → `concepts`, that canonical id is used.
- **Generated id.** Otherwise the id comes from the representative member, which is the library listed first in `conceptIdPreference.order` (lucide > tabler > phosphor > …). Its token order is kept, so the name stays object-first.
- **Modifier order.** Closed-vocabulary modifiers move to the end in the order `plus minus x check alert off lock search edit share sync up down left right`.
  - Arrows and chevrons keep their directions in place.
- **Digit-free member first.** The representative is the first member whose normalised name has no digit token, so `stars` beats Iconoir's `three-stars`.
- **No digits, not even spelled out.** Known digit tokens get a word for what they mean (`3d`→`spatial`, `2d`→`flat`, `360`→`panorama`, `2fa`→`mfa`, `4k`→`uhd`, `1x`/`2x`→`single`/`double`). Iconoir's `box-3d-*` becomes `cube-*`. Any other digit is spelled out and the build writes a warning, so the concept gets a real name in `synonyms.json` → `concepts`. Search tags drop bare numbers (`door-01` adds no `door zero one` tag).

## Tiers (`source`)

- `usage`: the concept is imported somewhere in `~/src`.
  - Lucide names are resolved through lucide-react's alias exports, so `AlertTriangle`, `TriangleAlert` and `Loader2`→`loader-circle` work.
  - react-icons `bs`/`md`/`hi`/`hi2`/`ri` use the matching library's rewrites. Other react-icons sets use the generic rules.
- `consensus`: the concept appears in at least 4 of the 11 libraries (`CORE_MIN_LIBS` in `lib/build.mjs`). It was 5 until 2026-11-23; Heroicons and Radix are small sets, so ≥5 undercounted common concepts.
- `review`: the concept appears in exactly 3 libraries and is unused.
- Anything else goes to `dropped.json` (`reason: "rare"`).

## Classification (`classify.mjs`)

- **category:**
  1. The explicit override map, if it has an entry.
  2. Otherwise, regex rules on the first token, or on the second token when the first is a container shape (`circle-user` → users).
  3. Otherwise, a weighted vote over the library categories, mapped through `LIB_CATEGORY`. Generic buckets (actions, misc, design, devices) get less weight.
- **tier:** `TIER_OVERRIDE` first, then:
  - `lean`: strokes-only heads (arrows, plus/minus, shapes, text formatting) with ≤3 tokens.
  - `rich`: detailed real-world objects (vehicles, buildings, animals, instruments). `NOT_RICH_PREFIXES` (`map-pin`, `radio-button`) are exempt.
  - `standard`: everything else.
- **solid:** `SOLID_OVERRIDE` first; otherwise a score, applied to core concepts only (threshold `SOLID_MIN`, default 2):
  - +2 if tabler ships a filled variant.
  - +2 for a head in `SOLID_HEADS` with only allowed modifiers.
  - +1 each for container + modifier, heavy usage, or presence in ≥9 libraries.
  - −2 for long names.
  - −3 for arrows, text formatting and plain strokes.
- **motion**, core only:
  - `state` + `morphWith` for both sides of `MORPH_PAIRS`.
  - Otherwise `loop`, `reveal` or `hover` from the explicit lists.

All of these are first-pass heuristics, meant to be edited by hand. Re-run `build` after editing.
