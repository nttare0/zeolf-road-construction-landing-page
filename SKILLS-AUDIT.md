# Skills Audit — Weaknesses, Bad Design, and What to Improve

**Date:** 2026-12-02
**Scope:** the 10 agent skills installed into `.claude/skills/` for this project.
**Method:** cloned each official repository, read its `SKILL.md`/install docs, then
cross-checked it against independent reviews, GitHub issues, and security
reports. Everything below was verified against the versions actually installed
here, and the three runnable skills (Graphify, Scrapling, Playwright) were smoke
tested — see *Verification notes* at the end for where the doubt was justified
and where a complaint no longer applies. Two names in the original list were misspelled and 404'd:
REA is `morluto/rea` (not `norluto/rea`) and /taste is
`senlindesign/taste-skill` (not `sentlndesign/taste-skill`).

## Executive summary

All ten skills are installed as instruction files. That is the easy part. The
research shows the same five failure modes across the collection:

1. **Prompt-only enforcement.** Most "rules" and "gates" are instructions a
   model may skip. Hallmark, Impeccable, Humanizer, and Diagram Design all
   depend on the model grading its own homework; the deterministic checkers are
   partial, optional, or not shipped inside the installed skill.
2. **Benchmark claims that do not replicate.** Ponytail's headline code/token
   savings shrank sharply in independent tests. Graphify's token and accuracy
   numbers are self-reported. Scrapling's parser win over Scrapy is within noise.
   Treat every number in every README as directional, not guaranteed.
3. **Context and cost overhead.** REA can advertise ~200K tokens of tool schema
   and emit hundreds of MB of evidence. Impeccable adds reference-file overhead.
   last30days can silently spend API keys that were set for unrelated tools.
   "Free" skills are not always free to run.
4. **Version and install fragility.** REA ships breaking changes in minor
   releases; last30days has a stale skills.sh index and a security-scanner
   block; Hallmark has broken relative links after `npx skills add`; Graphify
   requires a same-named-but-different PyPI package (`graphifyy`).
5. **Trust boundaries are under-designed.** REA is not a sandbox and has a
   malware impersonator. Scrapling's stealth features are dual-use and default
   to `robots_txt_obey=False`. Graphify had a path-traversal advisory and sends
   non-code content to external LLMs. last30days reads browser cookies.

### One-line verdict per skill

| Skill | Biggest weakness | Worst design decision | Highest-value improvement |
|---|---|---|---|
| Ponytail | Savings do not replicate on stronger models | Branding comments injected into user code | Make annotations opt-in; publish independent multi-model/multi-turn evals |
| Hallmark | 50 themes still converge; gates are self-scored | 80+ gates with no universal runtime enforcement | Ship deterministic checks in every harness; publish gate list + evals |
| /last30days | Degraded keyless runs; hidden use of unrelated API keys | 1,400+ line instruction contract + cookie/env access | Explicit provider opt-in; validate CLI args; shrink the contract |
| Humanizer | Does not beat detectors; English-first | v4 allows adding "true" details, reversing no-invention | Keep strict no-invention default; add multilingual packs + real evals |
| Impeccable | One person's taste codified as rules; token/hook overhead | 20+ commands with model-specific routing and cache-breaking stdout | Lite mode, design-system auto-detection, quieter hooks |
| REA | Incomplete coverage is reported as if complete | 200+ MCP tools and huge evidence payloads | "Unknown by default" coverage, compact tool profiles, stable releases |
| Graphify | Stale graphs return confidently wrong answers | Undirected graph + "graph before grep" hook | Freshness enforcement, hybrid graph+rg retrieval, offline viz |
| /taste | Infers designer intent that cannot be known from a DOM | No license, clone-only install, name collision | Label inference as hypothesis; add license + versioned installer |
| Scrapling | Adaptive matches can be silently wrong; heavy browsers | Two-stage install and robots-off default | Validate adaptive matches; default robots on; document resources |
| Diagram Design | Checker passes broken output; exports are lossy | Verifiers live outside the installed skill | Ship all verifiers; non-interactive mode; inline CSS in SVG export |

---

## 1. Ponytail — `DietrichGebert/ponytail`

**What it is:** a "lazy senior dev" ruleset that makes an agent stop at the first
working rung of a YAGNI ladder (reuse → stdlib → native platform → installed
dependency → one line → minimum code). Ships six skills plus hooks for many
agents.

### Weaknesses

- **The headline numbers do not replicate.** The repo currently advertises about
  53–54% less code, ~20% lower cost, and ~27% faster runs. A JetBrains 80-task
  paired study measured **15.4% less code, 10.3% lower cost, and 11% less time**,
  and a separate Sonnet test measured 23.3% less code but **0.4% fewer tokens and
  2.3% *more* time**. The author's own revised benchmark is a mean over 12
  hand-picked feature tickets; independent runs use medians over broader tasks.
  ([JetBrains](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/),
  [Reddit/Sonnet test](https://www.reddit.com/r/ClaudeAI/comments/1wz4677/i_tested_the_ponytail_skill_on_sonnet_24_runs_23/))
- **Self-activation is unreliable.** In the JetBrains setup the skill was
  installed and visible but the model invoked it **zero times in ten sessions**.
  The value depends on hooks or explicit `/ponytail` use, not on the model
  choosing it. ([JetBrains](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/))
- **It can under-build explicit requests.** Users report that it "stopped things
  from being coded" even after being told to proceed. The ladder is supposed to
  run after understanding, but nothing enforces that ordering.
  ([r/ClaudeAI thread](https://www.reddit.com/r/ClaudeAI/comments/1x0hhg6/update_i_rebuilt_ponytail_my_lazy_senior_dev/))
- **Tuned for frontier models.** The published local-model test (llama3.2 3B)
  was noise: one run 17% under baseline, the next 50% over. On reasoning-heavy
  models the deliberation can cost more than it saves.
- **Untested against real design systems.** The famous date-picker win is
  `<input type="date">` instead of a component library, but that benchmark repo
  had no shadcn/ui. In a project with an established component library the
  "native first" rung may fight the house system.
- **Long-session drift is unmeasured.** The benchmarks are single-shot or short
  agentic runs; adherence on turn 30 of a large session is an open question.

### Bad design

- **Branding pollution in user code.** The most common user complaint is the
  `// ponytail: ...` comments it leaves behind. Users call it "classless" and
  share CLAUDE.md hacks to suppress it. A skill that preaches minimalism should
  not tag the codebase with its own name.
- **Disproportionate packaging.** A ~100-line core ruleset is wrapped in
  thousands of lines across ~90 files, multiple hooks, statusline scripts, and
  per-agent adapters. That surface creates real bugs: a hook that disabled
  Claude Code's Code Mode, a multi-line "band" in the desktop app, and Hermes
  install errors. ([Issue #1433](https://github.com/DietrichGebert/ponytail/issues/1433),
  [#1183](https://github.com/DietrichGebert/ponytail/issues/1183),
  [#1085](https://github.com/DietrichGebert/ponytail/issues/1085))
- **Stale marketing vs. revised science.** The README and in-skill scoreboard
  have carried different numbers at different times (the old "47–77% cheaper"
  vs. the revised "~20% cheaper"), which invites distrust.
- **State scattered outside the project.** Mode flags and statusline entries
  live in `~/.claude`, `~/.cursor`, and `~/.config/ponytail`, requiring a
  dedicated uninstall script to clean up.

### What to improve

1. Make `ponytail:` comments **opt-in** (or a single config flag), never the
   default, and remove the product name from generated code.
2. Add an explicit, testable rule: **an explicit user request always overrides
   the ladder**, and detect an installed design system before preferring native
   elements.
3. Publish an independent, multi-model, multi-turn benchmark with medians,
   confidence intervals, and token/cost results on Sonnet-class models, not only
   the model the skill was tuned on.
4. Test and report **self-activation rate** and **long-session adherence**, not
   just single-shot LOC.
5. Slim the distribution: one skill file plus optional hooks, with the hooks
   behind a clear opt-in and a single uninstall path.

---

## 2. Hallmark — `nutlope/hallmark`

**What it is:** an anti-AI-slop design skill (v2.0.0 installed) with 50 themes,
job-driven page anatomy, a browser linter (`sloplint`), and a large numbered
gate system (the installed `SKILL.md` references gates into the 80s).

### Weaknesses

- **The theme catalog is still a template library.** If two teams both roll
  *Cobalt* for a data-tools brief, their pages will look related. Rotation and
  the "mirror test" reduce this, but 50 materials is not infinite variety.
  ([andrew.ooo review](https://andrew.ooo/posts/hallmark-nutlope-anti-ai-slop-design-skill-review/))
- **Most gates are prompt-time heuristics.** The model generates the page and
  then declares a pass. A lazy or rushed model can wave the check through. The
  deterministic `sloplint --render` helps, but it needs `puppeteer-core` and
  Chrome; without them only static checks run. Codex and OpenCode get no
  edit-time hook and no browser preview in the documented setup.
  ([Model magazine](https://readmodelmag.com/stories/hallmark-v2-design-skill))
- **Cross-harness behavior is not equivalent.** File loading, subagent review,
  and hooks differ by host. "Same rules" is a prompt-level promise, not a
  verified guarantee.
- **Study/URL mode is brittle on SPAs.** It reads through WebFetch in some
  flows; JS-heavy sites can fail silently. Screenshot mode is the reliable path.
- **Install path bugs.** Relative links in `SKILL.md` break after
  `npx skills add` ([issue #76](https://github.com/nutlope/hallmark/issues/76)),
  and there are open fixes for JSX metadata separators and broken navigation
  disclosures in `sloplint`.
- **Frontend only.** It cannot catch hardcoded secrets, backend drift, or
  security problems, and its gate list is large enough that independent
  verification is difficult.

### Bad design

- **Gate inflation.** Numbering into the 80s makes the system hard to audit and
  expensive to load. The project itself warns that loading the gate file too
  early wastes thousands of tokens. A checklist this large is a sign that the
  underlying generation constraints are not doing enough work.
- **Anti-slop can become a house style.** Banning eyebrows, italics, tracked
  caps, one-colored-word headlines, fake chrome, etc. is useful, but a fixed
  prohibited list can produce a recognizable "Hallmark look" just as generic as
  the slop it replaces.
- **Version/documentation drift.** Public descriptions variously say 20, 48,
  and 50 themes and 57, 58, 65, or 80+ gates. Users cannot tell which rules
  apply without reading the installed source.
- **Self-scored quality.** The pre-emit critique and gate sweep are performed by
  the same model that produced the design, which is exactly the anchoring
  problem Impeccable's author describes as "grading your own homework."

### What to improve

1. Move every mechanically checkable gate into `sloplint` and **ship it inside
   the installed skill**, with a single command that works in Claude Code,
   Codex, Cursor, and OpenCode. Publish which gates are mechanical vs. judged.
2. Publish an independent before/after evaluation with human raters and a
   held-out set of briefs; report inter-rater agreement, not just screenshots.
3. Increase structural diversity: track and penalize repeated section-order and
   hero/nav/footer fingerprints across a user's projects, not only within one
   `.hallmark/log.json`.
4. Fix install/path handling and make the browser dependency a one-command
   install with a clear static-only fallback.
5. Version the docs with the skill: one source of truth for theme and gate
   counts, and a changelog entry whenever a gate is added or removed.

---

## 3. /last30days — `mvanhorn/last30days-skill`

**What it is:** a large Python research engine plus a 1,400+ line skill contract
that searches Reddit, X, YouTube, HN, Polymarket, TikTok, and many more sources,
then synthesizes a cited brief.

### Weaknesses

- **Hidden spend of unrelated credentials.** In default auto mode the engine
  inspects exported `OPENAI_API_KEY`, `XAI_API_KEY`, `OPENROUTER_API_KEY`,
  `GOOGLE_API_KEY`, etc. — including keys set for other tools — and sends the
  research topic plus shortlisted snippets to that provider for reranking. A
  "free" run can quietly consume paid tokens.
  ([883-file audit](https://dev.to/tomtoptomtop/i-audited-all-883-files-of-783k-star-last30days-skill-real-python-engine-vs-hidden-api-cookie-10pd))
- **The keyless path is degraded.** In a controlled run with no keys and no
  cookies, all three runs returned **0 items with exit code 0**: Reddit hit
  `IncompleteRead`, all 15 HN hits were removed by the prefix filter, and
  Polymarket/GitHub did not run because `--search` does not substitute for a
  `--plan`. ([Independent run](https://note.com/yue_fuzuki/n/n92f947fbb660?hl=en))
- **CLI validation bugs.** Negative `--max-results`/`--max-per-source` invert
  truncation instead of capping it ([#1738](https://github.com/mvanhorn/last30days-skill/issues/1738));
  negative `--days` silently produces an empty window and huge values crash with
  an unhandled `OverflowError`
  ([#1740](https://github.com/mvanhorn/last30days-skill/issues/1740)).
- **Security-scanner and index problems.** Hermes blocked v4.3.0 with 35
  high-risk pattern findings ([#1502](https://github.com/mvanhorn/last30days-skill/issues/1502)),
  and the skills.sh index served a stale pre-restructure snapshot for weeks,
  causing false positives ([#1602](https://github.com/vercel-labs/skills/issues/1602)).
- **Cookie/session fragility.** X/Twitter and other sources need browser cookies;
  a Windows report shows a valid Reddit session dropped with 403 while curl
  succeeds with the same cookie
  ([#1787](https://github.com/mvanhorn/last30days-skill/issues/1787)).
- **The contract is too large to follow reliably.** The skill documents its own
  repeated failure modes (models improvising a WebSearch-only answer, skipping
  `--plan`, dumping raw evidence clusters). More rules have not eliminated them.

### Bad design

- **Ambient authority.** Reading arbitrary provider env vars and browser cookies
  is a privacy and cost surprise. `--preflight` exists and is good, but it is
  opt-in and explicitly not a required first step.
- **Auto-capture and state.** A Stop hook saves briefs unless
  `LAST30DAYS_AUTO_CAPTURE=off`; runs write `~/.config/last30days` and
  `~/.local/share/last30days/library.db`. That is a lot of side effect for a
  research command.
- **Source sprawl.** Dozens of optional sources, each with its own credential,
  CLI, and failure mode, make the behavior matrix hard to test and explain.
- **"Zero config" framing.** The free path works only for some sources and can
  return an empty success, which is worse than a clear failure.

### What to improve

1. **Never consume a provider key unless the user names that provider.** Default
   to local/host-model reranking; show a one-line cost/privacy notice before any
   external call. Make `--preflight` the default on first run.
2. Validate all numeric CLI arguments (`--days`, `--max-results`,
   `--max-per-source`) and fail fast with exit code 2; add regression tests for
   the negative/overflow cases already filed.
3. Make an empty keyless run a **non-zero, explicit degraded result**, and fix
   the HN prefix filter and the `--search`-without-`--plan` trap.
4. Split the 1,400-line contract into a small router plus per-source references
   (the pattern Impeccable uses), and measure step-skipping rates per model.
5. Publish a clean security-scan result, keep the skills.sh index in sync, and
   document every file/cookie/env access in one place.

---

## 4. Humanizer — `blader/humanizer`

**What it is:** a prompt-only skill (26 patterns in the installed version) that
rewrites AI-sounding prose while trying to preserve claims. No runtime, no API.

### Weaknesses

- **It does not beat AI detectors.** The README says so, and independent tests
  agree: one 190-word sample scored **100% AI on GPTZero** after Humanizer. The
  rewrite is sampled from the same model distribution as the original, so
  token-level statistics barely move.
  ([HumanizerPRO test](https://humanizerpro.ai/blog/claude-humanizer-skill),
  [detector evidence review](https://detectiondrama.com/do-ai-humanizer-skills-beat-ai-detectors/))
- **English-first.** The vocabulary and examples are English. Other languages
  get structural fixes but little of the lexical work; open issues ask for
  Portuguese, Korean, and an explicit English-only note
  ([#361](https://github.com/blader/humanizer/issues/361),
  [#363](https://github.com/blader/humanizer/issues/363)).
- **Fact preservation is a promise, not a guarantee.** The self-check runs in
  the same model that made the edit. There is an open meaning-loss issue where
  ranking and simultaneity claims were dropped while identifiers survived.
- **v4 weakens the no-invention rule.** The changelog says the skill may now add
  "a specific detail it knows to be true" where text is generic. That is a
  risky reversal for a tool whose main safety property was not adding facts.
  ([Releases](https://github.com/blader/humanizer/releases))
- **Over-correction and model dependence.** A 4,600-word prompt is heavy for
  smaller models; intentional fragments, dashes, and triads can be flattened.
  Without a writing sample, the skill guesses at register.
- **No quality metrics.** There is a package validator but nothing that measures
  whether a version catches more tells or preserves more meaning than the last.

### Bad design

- **The name invites detector-bypass expectations.** Despite the disclaimer,
  many users install it to evade GPTZero/Turnitin and then file angry issues
  when it fails. The project's own issue tracker shows this mismatch repeatedly.
- **Pattern lists can encode a new uniformity.** Replacing every triad, dash,
  and "not X but Y" with the same preferred alternatives can make prose sound
  like a different template rather than a person.
- **The v4 "add a true detail" rule is unauditable.** The model decides what it
  "knows to be true," which is exactly where hallucinations enter.

### What to improve

1. Restore **strict no-invention as the default**; make any detail-adding mode
   explicit, opt-in, and required to cite the source of the detail.
2. Add a **meaning-preservation diff**: list every added/removed claim, number,
   ranking, and hedge, and show it to the user before writing a file.
3. Ship language packs (or clearly label the skill English-only) and a
   per-language pattern list.
4. Publish a repeatable eval suite: human preference, fact preservation, and
   meaning drift across models, with the 16/16 blind test expanded and
   independently replicated.
5. Add a density pre-check so already-human text is left alone, and put the
   detector disclaimer in the install output, not only the README.
---

## 5. Impeccable — `pbakaus/impeccable`

**What it is:** a design vocabulary and command suite (20+ commands) plus a
deterministic slop detector, reference files for typography/color/motion/etc.,
and optional edit-time hooks.

### Weaknesses

- **One person's taste presented as universal rules.** "No bounce easing," "avoid
  Inter," and similar rules are aesthetic positions, not objective truths. Teams
  can trade generic AI slop for a recognizable "Bakaus-style" output.
  ([Tekai analysis](https://tekai.dev/references/2026-04-08-impeccable-missing-upgrade-anthropic-frontend-design-skill))
- **Benefits require explicit invocation.** A user who runs `/polish` gets a
  pass; an autonomous agent that never calls a command gets nothing. The hook
  mitigates this but adds its own costs.
- **Hooks can be noisy and expensive.** The author says they burn tokens, slow
  sessions, and produce false positives, and that ignore rules are essential.
  Weeks of calibration were needed; users inherit that complexity.
  ([Bakaus, "Dark Arts of Skill Engineering"](https://x.com/pbakaus/article/2077114326985687525))
- **Cross-harness degradation.** Critique wants two isolated subagents, but
  Codex requires explicit permission for subagents. Dynamic stdout is followed
  more reliably than files but **breaks prompt caching**, which matters for
  frequent use.
- **LLM design judges are weak.** Bakaus says his mixture-of-expert judges are
  only marginally better than random; Gemini rates a first viewport higher the
  more stuff is crammed in, so some scores are inverted to compensate.
- **Live-mode and install rough edges.** Open reports include an infinite Vite
  reload in live mode (#183), focus stealing from page-owned form fields (#241),
  and a request to restore ZIP install (#194). Scope is web-first; Blazor,
  Flutter, and monorepo support are requested. ([GhTrends](https://ghtrends.dev/pbakaus/impeccable/))
- **Token overhead for small tasks.** Seven domain references plus routing are
  meaningful overhead when the user only wants a quick spacing fix.

### Bad design

- **Command sprawl.** 20+ verbs with model-specific routing, surface modes
  (brand vs. product), and per-harness variants create a steep learning curve
  and many ways to load the wrong context.
- **Rules can fight the host project.** A strict Material/Carbon/in-house design
  system can conflict with Impeccable's defaults; the user must write a
  `DESIGN.md` to protect the incumbent system.
- **Complexity as a moat.** The routing, XML tags, stdout scripts, and
  model-specific builds are sophisticated, but they make the skill hard to
  audit and port. The author's own talk is a catalog of model-specific
  workarounds rather than a stable design.

### What to improve

1. Ship a **lite mode**: one small always-on ruleset plus the deterministic
   detector, with the full command suite loaded only on demand.
2. Auto-detect an existing design system/token file and **defer to it by
   default**, rather than requiring users to discover and write `DESIGN.md`.
3. Make hooks quiet by default: batch findings, cap tokens per session, and
   provide a one-command "snooze/ignore this rule" path.
4. Fix the live-mode reload/focus bugs and publish a support matrix for
   web/native/monorepo stacks.
5. Publish independent, blinded design-quality evals, and be explicit that the
   LLM judge is a weak signal; keep the deterministic detector as the source of
   truth.

---

## 6. REA — `morluto/rea`

**What it is:** a CLI + MCP server that gives agents reverse-engineering tools
for native binaries, Electron/JS, .NET, APKs, firmware, and websites. It drives
Ghidra/IDA/Hopper and records Evidence v2 records. The installed skill is only
the workflow instructions; the MCP server is a separate install.

### Weaknesses

- **Coverage gaps are easy to misread as absence.** In one Electron test REA
  found 30/30 file-and-line locations but **0/8 reply-back locations, 1/8
  windows, and 0/4 `nodeIntegration` settings**. Another test missed call
  relationships in 22/50 functions while reporting the analysis as complete. An
  agent can conclude "the app is secure" because REA did not report a finding.
  ([DEV Community](https://dev.to/max_quimby/rea-hit-248k-stars-the-real-story-is-scarier-2m12),
  [HyperAI](https://hyper.ai/en/stories/5466749b77edd4705dba0e65415bad4d))
- **Evidence payloads are enormous.** A 12-file JS analysis produced 20.6 MB of
  evidence; Electron Fiddle produced a 692 MB document that cannot be returned
  in one MCP call. Agents must use projections/summaries, which adds complexity.
  ([andrew.ooo](https://andrew.ooo/posts/rea-review-reverse-engineer-anything-ai-agents-mcp/),
  [GitTested](https://gittested.com/reviews/morluto-rea/))
- **The value over a plain agent is unproven.** GitTested scored 74/75 with
  ordinary tools vs. 73/75 with REA on native binaries, at ~2.5× the tokens.
  MindStudio found the gap narrow and REA slower on a simple app. REA shines on
  narrow, well-defined questions, not "clone this app."
- **Release churn.** 6.0 through 6.3 shipped in days with breaking changes in
  minor versions; the repo is now at 7.x. Older evidence/snapshots may be
  rejected. Anyone scripting against JSON output must pin a version.
- **Open bugs on core paths.** Large-bundle aborts (#1387), JS analysis blocking
  MCP ping/cancellation (#1462), and `inspect_web_page` rejecting targets on
  Chromium 150 (#1384) were all reported in one review.
- **Security and legal exposure.** REA is explicitly **not a sandbox**; parsing
  an untrusted binary runs with the user's permissions. A lookalike repo
  distributed a Windows trojan. Analysis is local, but tool results go to the
  model provider. Commercial EULAs, anti-cheat/DRM rules, and clean-room
  concerns are the user's responsibility. Some users report provider account
  bans for reverse-engineering use.
- **Heavy prerequisites.** Node 22.19+/24.11+/26+, plus Ghidra/IDA/Hopper for
  native work; Windows native support is experimental and several features are
  Linux-only.

### Bad design

- **Tool-schema bloat.** The full MCP profile is roughly 200K tokens of tool
  definitions; the compact profile is ~55K. Clients without tool-search pay
  that cost before the conversation starts.
- **"Anything" overpromises.** It is an orchestrator, not a decompiler, and each
  target type has different prerequisites and depth. The name invites the
  "one-click clone" expectation the README explicitly disclaims.
- **Global, invasive setup.** `rea setup` writes `~/.claude.json`, Codex, and
  OpenCode configs. That is reasonable for an MCP server, but it is not a
  project-local skill install and needs backups/approval (which it does do).
- **Evidence as a firehose.** Returning raw evidence by default pushes the
  context-management burden onto the agent.

### What to improve

1. Make **"unknown / not analyzed" the default for every coverage family**, and
   require an explicit completeness proof before a report can say "complete."
   Add a prominent "what this analysis did not inspect" section to every result.
2. Default to the compact tool profile and lazy-load tool families; publish
   per-client schema-size numbers.
3. Adopt stable SemVer with a documented deprecation window and an LTS channel;
   stop putting breaking changes in minor releases.
4. Make summary-first, size-capped, paginated evidence the default; never return
   a 692 MB document to an agent.
5. Ship a sandboxed/VM execution path for untrusted targets, signed releases
   with checksums, and a prominent impersonation warning in the installer.
6. Publish independent head-to-head benchmarks against a plain agent on the same
   targets, including token cost and coverage, and state where REA loses.

---

## 7. Graphify — `Graphify-Labs/graphify`

**What it is:** turns code, docs, SQL, PDFs, images, and video into a queryable
knowledge graph. Code is parsed locally with tree-sitter; docs/media go through
an LLM. The installed skill is the workflow; the `graphifyy` CLI is separate.

### Weaknesses

- **Stale graphs are confidently wrong.** After one day of normal work, a
  renamed function was still returned with its old line number and
  relationships, all labeled `EXTRACTED`. A wrong answer with the highest
  confidence label is worse than no answer.
  ([Sami Fakhfakh](https://blog.sami-fakhfakh.com/blog/graphify-is-it-worth-it/))
- **Query is weak for exact code questions.** In a ~600-file TypeScript
  monorepo, `rg` beat graph queries on targeted questions: faster, fewer tokens,
  more on-topic. Barrel files and shared utilities become giant hubs, so a
  two-hop traversal reaches much of the codebase.
- **Coverage holes are silent.** Code at file top level (outside functions) gets
  no edges in some versions; `require_once`/`include` are not imports; external
  base classes can be dropped. `graphify affected` can answer "No affected
  nodes found" when the truth is "the graph does not know."
  ([vandeblaak review](https://www.vandeblaak.com/blog/graphify-kennisgraaf-getest/?lang=en))
- **Literal query matching.** "how does authentication work" returned nothing
  because the class is named `Auth`; the question must contain code identifiers.
- **Privacy is not uniformly local.** Code stays local, but docs/PDFs/images go
  to whichever external LLM backend is configured. Queries are logged to
  `~/.cache/graphify-queries.log` by default. `graph.html` loads vis-network
  from unpkg, so it is blank offline.
- **Security history.** GHSA-pcc4-rvhr-2pr8: a crafted Fortran `#include` could
  pull arbitrary local files (e.g. SSH keys) into the graph. Fixed in 0.9.70,
  but it shows the extractor trust boundary matters.
- **Scale limits.** HTML visualization is skipped above ~5,000 nodes; semantic
  extraction can take minutes and tens of thousands of tokens.
- **Benchmarks are self-reported.** The ERPNext 82.0% vs 70.8% key-fact result
  is from the maker's harness. An independent 360-trial study found no clear
  accuracy or cost win for strong agents using grep.

### Bad design

- **Undirected graph for directional facts.** `calls`, `imports`, and `inherits`
  are stored in `nx.Graph()` with `_src`/`_tgt` attributes. That is clever but
  semantically leaky for path and impact queries.
- **Schema drift and provenance loss.** Some paths emit `confidence_score`,
  others do not; later nodes with the same ID overwrite earlier attributes,
  erasing provenance.
- **"Graph before grep" coercion.** The installer adds a CLAUDE.md rule and a
  PreToolUse hook; `--strict` can deny a read once per session. That is a heavy
  intervention for a tool that loses to `rg` on exact lookups.
- **God module.** `extract.py` concentrates dispatch, language configs, custom
  extractors, rationale extraction, and cross-file resolution, with no plugin
  architecture for third-party extractors.
- **Questionable token benchmark.** `graphify benchmark` estimates corpus size
  as nodes × 50 words rather than counting actual files, so its savings claim
  can be detached from reality.

### What to improve

1. **Freshness first:** store the commit hash, detect drift, and label every
   answer with the graph's age. Refuse or downgrade `EXTRACTED` answers when the
   underlying file changed.
2. **Hybrid retrieval:** route exact symbol/string questions to `rg` and
   structural/cross-document questions to the graph. Remove the strict
   read-blocking hook; never present an empty graph answer as "no dependents."
3. Fix coverage for top-level code, includes, and external base classes, and
   add a coverage report that says what was *not* parsed.
4. Use a directed graph (or a consistent direction-aware API), merge provenance
   instead of overwriting, and split `extract.py` into a real extractor plugin
   system.
5. Make visualization offline-capable, make query logging opt-in, and label
   exactly which content leaves the machine for each backend.
6. Replace the synthetic token benchmark with measured corpus sizes and fund
   independent replication of the accuracy claims.

---

## 8. /taste — `senlindesign/taste-skill`

**What it is:** a Playwright-driven pipeline that extracts a site's design
tokens and writes a "Taste DNA" of inferred trade-offs (`{domain}.md` +
`{domain}.json`), with exports to Cursor/Windsurf/CLAUDE.md/etc.

### Weaknesses

- **It cannot know the "why."** The DOM shows what was chosen, not the
  designer's actual reasoning. The Trigger/Decision/Reason/Evidence output is
  abductive inference, but it is written in the voice of fact. A plausible
  confabulation is still a confabulation.
- **Hard dependency on Playwright MCP.** Without it the skill has no way to look
  at the site and, per user reports, can fail without explaining why. First run
  downloads ~100 MB of Chromium. ([Walid Riachy](https://www.walidriachy.com/lab/claude-code-animation-skills))
- **Capture limits.** Login walls return the login form; Cloudflare returns a
  verify page; heavy SPAs may still be hydrating after the 6-second wait.
  Computed styles lose CSS custom-property names (`var(--color)` becomes a
  value, not a token name).
- **Small sample, no ground truth.** Default is one page; multi-page mode visits
  only 2–3 linked pages. That is thin evidence for claims about a whole design
  system.
- **Name collision.** The much more popular `Leonxlnx/taste-skill` is a
  different project. Users and even curated lists confuse the two, so install
  instructions and expectations get mixed up.
- **No license file.** The README shows an MIT badge, but the repository has no
  `LICENSE` file and GitHub reports no license. That is a real legal ambiguity
  for a tool whose output is meant to be copied into projects.
- **No independent quality eval.** There is an evals folder, but no published
  human-designer study showing that the inferred principles are correct or that
  the exports improve downstream UI.

### Bad design

- **Clone-only distribution.** No plugin marketplace or versioned installer;
  updates are `git pull` in a global skills folder. Issue #4 reports it cannot
  be added through the Skills package.
- **Writes into project config.** Export can append a "Design Taste" section to
  `CLAUDE.md` (or equivalent). That is a persistent, opinionated change based on
  inferred rationale, and it deserves a diff/confirmation step.
- **Two setup questions every run.** Export target and crawl scope are asked
  repeatedly instead of being remembered per project.

### What to improve

1. **Separate observation from inference.** Tokens and measurements are facts;
   label every Taste DNA principle as a hypothesis with a confidence level, and
   never present inferred intent as the designer's actual reason.
2. Add a real `LICENSE` file and a versioned `npx`/plugin install; disambiguate
   the name from `Leonxlnx/taste-skill` in the README and install output.
3. Improve capture: configurable wait/hydration strategy, bot-block detection,
   CSS custom-property extraction, and a clear error when Playwright is missing.
4. Make exports diff-first and opt-in; remember export target/crawl scope per
   project.
5. Publish an eval set with human designers rating whether the extracted
   principles are (a) supported by the page and (b) useful for new pages.

---

## 9. Scrapling — `D4Vinci/Scrapling`

**What it is:** a Python scraping framework with three fetcher tiers, adaptive
element relocation, a spider framework, CLI, and MCP server. The installed
skill is the official `scrapling-official` instructions.

### Weaknesses

- **Two-stage install is easy to get wrong.** `pip install scrapling` gives only
  the parser; fetchers/spiders need `scrapling[fetchers]` (or `[all]`) plus
  `scrapling install` for browsers. The browser download size is not documented,
  which makes capacity planning guesswork.
- **Adaptive matching can be silently wrong.** A heuristic that guesses the
  "same" element after a redesign can return a different element with no error.
  It needs a prior `auto_save=True` run, stores fingerprints in SQLite (lost in
  ephemeral/serverless filesystems), and fails on major re-templates.
  ([webscraping.cc](https://webscraping.cc/blog/scrapling-python/))
- **Resource hungry.** Stealth browser sessions can exceed ~800 MB RAM each;
  more than ~10 concurrent on an 8 GB VPS can crash the worker. Proxies are not
  included and are a separate cost.
- **Anti-bot is a moving target.** Cloudflare Turnstile is the realistic target;
  Akamai, DataDome, Kasada, and IP-reputation blocking are not solved by
  fingerprint spoofing. What works today may fail next quarter.
- **0.x maturity and bus factor.** 50+ releases without a 1.0, a small
  contributor base, and a large dependency surface. Pin exact versions and read
  changelogs.
- **Known integration bugs.** ProxyRotator has had `NotImplementedError`
  reports; MCP progress messages can bleed into the protocol stream; parser
  edge cases appear on malformed HTML (`TextHandlers.partition`).
- **Benchmarks overstate the win.** Parser speed vs. Scrapy's Parsel is within
  noise (2.02 ms vs 2.04 ms); the huge multiple is vs. pure-Python
  BeautifulSoup, and parsing is rarely the bottleneck. Figures are self-reported.
- **Legal/ethical default.** `robots_txt_obey` is opt-in. Stealth is not
  permission, and the README's proxy-vendor sponsorships signal the intended
  audience.

### Bad design

- **Does too much.** Parser + three fetchers + sessions + spiders + CLI + shell
  + MCP server in one library means a large dependency tree and many failure
  modes. The modular extras help but do not remove the conceptual surface.
- **Undocumented resource envelope.** No memory/disk figures for browser
  installs or sessions, despite being the main operational cost.
- **Adaptive state as a hidden dependency.** A local SQLite file silently
  determines whether your scraper keeps working after a redesign.

### What to improve

1. Add a **validation layer for adaptive matches**: confidence threshold, schema
   assertions (price is numeric, title non-empty), and a safe fallback to "no
   match" instead of a wrong match. Document persistent-storage requirements.
2. Publish memory/disk/concurrency guidance and a slim Docker image; make the
   browser install size explicit before download.
3. Fix MCP stdout pollution and proxy rotation, and expand tests on malformed
   real-world HTML.
4. Default `robots_txt_obey=True` for third-party targets and put legal/ToS
   guidance next to the stealth features, not only in a disclaimer.
5. Publish independent benchmarks against Scrapy/Playwright on real sites,
   including total crawl time and block rate, not parser microbenchmarks.
6. Move toward a 1.0 API stability commitment and grow the maintainer base.

---

## 10. Diagram Design — `cathrynlavery/diagram-design`

**What it is:** an editorial diagram skill that writes self-contained HTML +
inline SVG across 54 visual types, with brand onboarding, Mermaid/draw.io/
Excalidraw import, and optional PNG/SVG export.

### Weaknesses

- **The checker does not check the headline rules.** A reviewer deliberately
  broke the flowchart example (accent on all seven nodes, drop shadows, a
  diagonal arrow) and the shipped `self_check.py` **passed it**. The geometry
  verifier caught the diagonal, but it lives outside the installed skill folder.
  ([DEV Community](https://dev.to/ianwieds/taste-fits-in-a-skill-file-checking-it-is-the-hard-part-c5d))
- **Export is lossy.** SVG export copies the `<svg>` without the page CSS, so
  25 of 156 examples exported as black boxes (#202). PNG export needs a
  separate Playwright + Chromium install and can hang behind a proxy while
  waiting for Google Fonts (#176).
- **Accessibility claims are partial.** Contrast checking covers ink on paper;
  the default orange accent measured 2.86:1 against the background, below the
  3:1 minimum for essential marks (#161). Four of five templates broke on a
  phone while the render linter called them clean (#244).
- **Unattended runs block on the style gate.** The first-run onboarding question
  stops CI/agent pipelines with no one to answer (#262); the proposed default
  path is still open.
- **Output is not editable or diffable.** It is SVG-in-HTML with no source
  format. The same prompt can lay out differently twice. For diagrams that live
  in Git and change often, Mermaid is the better fit, as the README admits.
- **Import is narrower than the marketing.** Mermaid import supports four
  grammars (flowchart, sequence, state, ER); Gantt, class, pie, mindmap,
  timeline, Sankey, and journey are rejected even though the skill can draw
  several of them.
- **Brand onboarding can fail silently.** Auth-walled sites, local dev sites,
  and SPA/Web-Component homepages can yield a bad palette with no warning.
- **Version/count drift.** Public text variously says 27, 29, 41, 44, 45, or 54
  diagram types; the installed skill says 54 visual types.

### Bad design

- **Verifiers outside the product.** The repo has strong CI (geometry, skin,
  render, docs-sync), but the installed skill only gets `self_check.py`, which
  misses the rules the README advertises. The best engineering is not shipped
  to users.
- **Huge instruction surface.** ~5,700 words in `SKILL.md`, one reference per
  type, and ~150 example files. Quality depends on the model following a large
  style guide, and edits to `references/style-guide.md` can be overwritten by
  plugin updates unless the user maintains a profile or clone.
- **Network by default.** Diagrams load Google Fonts unless the user switches to
  system fonts, which conflicts with the "self-contained" promise and breaks
  offline/air-gapped use.
- **Anti-Mermaid positioning.** Calling Mermaid output "slop" while also
  importing Mermaid is a marketing stance, not a user need; the two formats
  serve different lifecycles.

### What to improve

1. **Ship every verifier inside the installed skill** and make `self_check.py`
   fail on accent overuse, shadows, off-grid geometry, and diagonal connectors.
   Add visual-regression tests for generated output, not just canonical
   examples.
2. Add a `--non-interactive`/CI mode with an explicit default style path, and a
   deterministic layout seed for reproducible output.
3. Fix SVG export to inline the required CSS; bundle or subset fonts (or default
   to system fonts) so files are genuinely self-contained; fix the accent
   contrast and mobile template failures.
4. Emit an editable sidecar (structured scene JSON or annotated SVG) so diagrams
   can be diffed and regenerated deterministically.
5. Validate onboarding: show the extracted palette with source URLs and require
   confirmation before writing tokens; warn when the homepage is an SPA or
   inaccessible.
6. Unify the diagram-type count across README/gallery/plugin metadata, and
   either expand Mermaid import coverage or state the four supported grammars
   up front.

---

## Cross-cutting recommendations for this project

1. **Pin versions.** These skills change weekly and some (REA, Scrapling,
   last30days) have breaking changes in minor releases. Record the commit SHA
   you installed and update deliberately.
2. **Do not enable every hook.** Ponytail, Impeccable, Graphify, and last30days
   can all inject context, block tools, or write state. Turn them on one at a
   time and measure the effect on a real task.
3. **Treat skill output as untrusted input.** REA evidence, Scrapling pages,
   last30days posts, and Graphify graphs can all carry prompt injection. Keep
   the "data, not instructions" boundary explicit.
4. **Run a small local eval before trusting any skill.** Pick 3–5 real tasks
   from this repo, run with and without the skill, and compare correctness,
   tokens, and time. The independent tests above show that README numbers are
   not a substitute.
5. **Install runtime tools only when needed.** The skill files are harmless
   Markdown; the MCP servers, browser downloads, cookie readers, and API keys
   are where the risk and cost live. See `.claude/skills/README.md` for the
   per-skill runtime requirements.

## Source notes

- Repo metadata, licenses, and open issues: GitHub API for the ten repositories
  listed above, read on 2026-12-02.
- Independent reviews and tests are linked inline in each section. The strongest
  evidence is from JetBrains (Ponytail), GitTested (REA), Sami Fakhfakh and
  vandeblaak (Graphify), the 883-file last30days audit, the Diagram Design
  checker test, and the Humanizer detector tests. Vendor/author sources are used
  for design intent and known limitations, not as proof of effectiveness.
- Where a project has since released a new version, the issue may already be
  fixed. Re-check the linked issue before acting on it.

---

## Verification notes (from actually running the installed versions)

Installed and smoke-tested on 2026-12-02 in this environment:

| Runtime | Version | Status | Notes |
|---|---|---|---|
| `graphify` / `graphify-mcp` | 0.9.112 (`graphifyy[mcp]`) | ✅ working | AST extraction on a 2-file sample produced `graphify-out/graph.json` (4 nodes, 3 edges); MCP server answered `initialize` + `tools/list` |
| `scrapling` | 0.5.2 (`[fetchers]`) | ✅ working | `Fetcher` (HTTP) and `StealthyFetcher` (browser) both returned parsed text |
| Playwright (python) | 1.65.3 | ✅ working | Chromium 158 launches; PNG screenshot verified (10 KB) |
| Playwright MCP | 0.0.86 | ✅ working | `initialize` + `browser_navigate` succeed against the same Chromium |
| Chromium build | 158.0.8127.0 | ✅ working | `cdn.playwright.dev` is unreachable on this network, so the browser is seeded from the `@sparticuz/chromium` npm tarball into Playwright's expected `chromium-1255` / `chromium_headless_shell-1255` (and patchright's `chromium-1248`) directories |

Three findings from the audit were confirmed or corrected by running the code:

1. **Confirmed — API drift in Scrapling.** The skill
   teaches `DynamicFetcher`/`PlayWrightFetcher`; Scrapling 0.5.2 no longer
   exports either (`scrapling.fetchers` has only `Fetcher`, `StealthyFetcher`
   and their session classes). A model following the skill verbatim on the
   current release writes an `ImportError`. This is the concrete cost of the
   50-releases-without-1.0 churn noted in §9.
2. **Corrected — Graphify is direction-aware now.** The audit said edges live
   in an undirected `nx.Graph()`. In 0.9.112 every path/diagnose command
   defaults to directed and explicitly ignores the JSON `directed` flag
   (`--undirected` is opt-in). The undirected-edge complaint applies to older
   releases only.
3. **Confirmed — the "one command" install story is false.** Neither
   `playwright install` nor `scrapling install` works behind a restricted
   network: both hardcode `cdn.playwright.dev`, and Scrapling's `install` also
   shells out to `apt` (`patchright install-deps`). Seeding the browser and
   unpacking NSS libraries by hand was required — exactly the "two-stage
   install is easy to get wrong" weakness in §9.

### What this means for the recommendations

- For **Scrapling**, add to the improvement list: ship a deprecation shim for
  `DynamicFetcher`/`PlayWrightFetcher`, and make `scrapling install` degrade
  gracefully (skip `install-deps`, honour an offline browser path) instead of
  aborting on a blocked CDN.
- For **Graphify**, drop the "undirected graph" criticism and keep the rest:
  staleness, silent coverage gaps, and the "graph before grep" hook are still
  accurate criticisms of 0.9.112.
- For **Playwright-dependent skills** (/taste, Diagram Design export), the
  practical fix in this repo is already applied: `.mcp.json` pins an explicit
  `--executable-path`, so the MCP server never depends on a browser download.
