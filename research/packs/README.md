# Domain packs, gaps and brands: research lists

This folder holds the domain long tail: concepts that do not belong in the core list (`research/concepts.json`). Each pack is one JSON array of concepts. The schema follows `docs/decisions.md`.

| file | concepts | gap | coreCandidate | animated |
|---|---|---|---|---|
| ai.json | 91 | 32 | 7 | 20 |
| dev.json | 142 | 15 | 23 | 17 |
| health.json | 108 | 7 | 11 | 9 |
| maps.json | 111 | 1 | 13 | 3 |
| ecommerce.json | 78 | 2 | 14 | 5 |
| media.json | 77 | 1 | 8 | 8 |
| coffee.json | 74 | 7 | 3 | 5 |
| **total** | **681** | **65** | **79** | **67** |

Related files:
- `gaps.md`: the gap concepts, with evidence from the library name-list check.
- `../brands.json`: 160 brand marks.

## Conventions

- **Ids:** `pack:object-modifier` in kebab-case, with no numbers.
  - Numbered names are spelled out or described instead. For example, VO2max becomes `health:aerobic-capacity`, V60 becomes `coffee:cone-dripper`, Kalita Wave becomes `coffee:flat-bottom-dripper`, Clever becomes `coffee:immersion-dripper`, and 3-D Secure becomes `ecommerce:three-d-secure`.
  - The original names are kept in `tags`.
- **Modifiers:** only the closed set from decisions.md: `-plus -minus -x -check -alert -off -lock -search -edit -share -sync -up/-down/-left/-right`.
  - Some ids are noun compounds instead: `branch-merge`, `stream-events`, `turn-left` and similar. Turn arrows use the closed `-left`/`-right` modifiers.
  - State ids use `-check` and `-x`, for example `pipeline-check`, `payment-x` and `pull-request-x`.
- **coreCandidate: true** marks generic concepts that probably already exist in core, such as `maps:bus`, `dev:database`, `ecommerce:receipt` and `health:heart-rate`. At merge time, drop the pack copy if core has the concept, or move the concept into core.
- **morphWith** names explicit morph pairs, for example `ai:tool-result`↔`ai:tool-call`, `coffee:roast-light`→`coffee:roast-medium`, `ecommerce:payment-check`→`payment-pending`, and `health:elevation-loss`→`elevation-gain`.
- **refs:** each concept links the domain source pages for its category, listed below. These are the source of the vocabulary, not finished icon references. Per-icon visual references still need to be collected in Phase 4c.
- **tier:**
  - `rich` marks concepts that need Display/hairline detail to read well, such as the siphon, refractometer, WDT tool and running-dynamics metrics.
  - `lean` marks marginal concepts.

## Domain sources

**AI:**
- MCP spec 2025-06-18: modelcontextprotocol.io/specification/2025-06-18. Source for server and client, resources, prompts, tools, sampling, roots and elicitation.
- Anthropic docs: tool use, computer use, context windows, prompt caching, extended thinking, streaming, vision and test & evaluate.
- Anthropic, "Building effective agents" (anthropic.com/engineering/building-effective-agents).
- OpenAI Agents SDK, handoffs: openai.github.io/openai-agents-python/handoffs.
- OpenAI docs: embeddings and realtime/voice.
- Hugging Face: PEFT/LoRA, quantization and model cards.
- OWASP Top 10 for LLM Applications, for jailbreak/injection and guardrails.
- Pinecone RAG primer, for retrieval and rerank.

**Dev/infra:**
- Kubernetes glossary and concepts (kubernetes.io/docs/reference/glossary).
- git-scm docs, including git-worktree.
- GitHub pull request and Actions docs.
- Vercel deployments, for preview, promote and rollback.
- AWS overview and Google Cloud overview.
- OpenTelemetry signals, for logs, metrics and traces.
- Google SRE book, monitoring chapter, for SLOs.
- OpenID Connect and RFC 6749 (OAuth 2.0).
- MDN HTTP and the Cloudflare Learning Center, for networking.
- Terraform and Turborepo docs.

**Health/fitness:**
- Strava API `SportType` enum and Strava pace analysis.
- Garmin running science pages: running dynamics (cadence, stride length, ground contact time, vertical oscillation), VO2 max, training load and effect, lactate threshold, Body Battery and race predictor.
- Garmin sleep tracking.
- Apple HealthKit data types: body measurements, blood pressure and glucose, cycle tracking, mindfulness, nutrition and medications.

**Maps/travel:**
- OSM Map Features wiki and Key:natural.
- OSM public transport schema.
- Google Places API place types.
- GTFS `routes.txt` `route_type`, for tram, metro, rail, bus, ferry, cable tram, aerial lift, funicular, trolleybus and monorail.
- Google Routes API and Mapbox Directions maneuver types, for turn, fork, merge, roundabout, ramp and u-turn.
- Mapbox GL and Google Maps JS controls.

**E-commerce:**
- Shopify Admin GraphQL: the Order, Fulfillment, FulfillmentDisplayStatus and Product objects.
- Shopify Storefront Cart and Discounts docs.
- Stripe PaymentIntent lifecycle: requires_action, processing, succeeded and failed.
- Stripe Checkout, payment methods, Billing subscriptions and Invoicing.

**Media/audio:**
- Ableton Live manual, Logic Pro user guide and REAPER user guide: tracks, clips, mixer, automation, piano roll, devices and sequencer.
- Apple HIG, Playing audio.
- Spotify Web API.
- Apple Podcasts for Creators, Riverside and Descript help: chapters, transcripts, remote guests, noise reduction and silence removal.
- Adobe Premiere Pro and Final Cut Pro guides.
- OBS knowledge base and Twitch help.

**Coffee:**
- SCA protocols and best practices, coffee standards (the Brewing Control Chart: TDS, extraction and ratio) and the Coffee Taster's Flavor Wheel.
- NCA roast guide.
- Processing method references: SCA News and Perfect Daily Grind, for washed, natural, honey and anaerobic.
- Manufacturer pages: Hario (V60), Chemex, AeroPress, Kalita, Origami, Bialetti (moka), La Marzocco, Comandante and Fellow.
- Barista Hustle, for espresso workflow: tamper, distribution, WDT, knock box and steam wand.

## Brands (`../brands.json`)

There are 160 brands: ai 31, open-weight 30, social 25, dev 38, platform 36.

**How the fields were filled:**
- `officialColor` and `simpleIconsSlug` come from the Simple Icons `data/simple-icons.json`, `develop` branch, fetched from GitHub raw on 2026-11-23.
- `"verified": true` means the brand exists in Simple Icons and its hex and slug were taken from there. `false` means the colour and URLs come from memory or secondary sources and still need a manual check.
- **Press-kit and guideline URLs were not fetched one by one.** The only exceptions are the `guidelines` values copied from Simple Icons.

**Brands absent from Simple Icons at the owner's request (legal risk):**
- **OpenAI:** simple-icons#13944. This covers ChatGPT and gpt-oss too.
- **Microsoft:** simple-icons#10019. This covers Azure, Teams, LinkedIn, VS Code, Microsoft Copilot and Phi.
- **IBM:** simple-icons#11314. This covers Granite.
- **Amazon/AWS and Slack** are also absent.
- These entries are marked HIGH RISK in `notes`. Decide whether to ship them.

**Brands whose marks are allowed only as official sign-in, payment or attribution buttons**, not as a recoloured glyph: Apple (Sign in with Apple), Google (the multicolour G), Apple Pay, Google Pay, Visa, Mastercard, Apple Health ("Works with Apple Health"), Strava ("Powered by Strava") and Garmin Connect.

**Muse:** Meta's 2026 AI line from Meta Superintelligence Labs.
- Models: Muse Spark (Apr 2026), and Muse Wonder and Muse Wonder Full (Oct 12, 2026).
- Products: the Muse agent app, Muse Code (the coding tool) and the Meta Model API. Muse Glimmer is reported to be an open-weight model, but only a secondary source (Zapier) says so.
- The logomark is by Jessica Hische, per Daring Fireball (2026-09-22).
- No press kit was found, so the Muse entries are `verified: false`.

**Fellow:** Fellow Industries, the San Francisco coffee equipment company.
- The rebrand by Mouthwash Studio has a wordmark and a separate bow-tie emblem. The bow-tie is the proposed square mark.
- No public press kit was found.

**Name clashes:**
- `brand:groq` (the LPU chip company) and `brand:grok` (xAI) are different companies.
- The Simple Icons "Falcon" entry is a PHP framework, not TII's Falcon model.
- The Simple Icons "Polar" entry is not Polar Electro.

**Ids that contain digits:** `brand:v0`, `brand:auth0` and `brand:onepassword` (spelled out). Decide whether the no-numbers rule applies to brand ids.

## Not done / follow-ups

- Hugeicons coverage was not checked by machine. See `gaps.md`.
- Per-icon visual reference URLs are still to be collected. `refs` currently cite domain vocabulary pages.
- Maps has 111 concepts and Dev has 142, both above target. Many are `coreCandidate`, so the merge step should bring them down.
