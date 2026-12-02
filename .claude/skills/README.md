# Installed Agent Skills

Installed on 2026-12-02 from the official GitHub repositories. Each folder is a
Claude Code Agent Skill (`SKILL.md` + its references/scripts). Restart Claude
Code (or start a new session) so the skills are discovered.

| Requested | Installed folder(s) | Source | Runtime needs |
|---|---|---|---|
| Ponytail | `ponytail/`, `ponytail-review/`, `ponytail-audit/`, `ponytail-debt/`, `ponytail-gain/`, `ponytail-help/` | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Node.js for the optional plugin hooks; the skills themselves are Markdown |
| Hallmark | `hallmark/` | [nutlope/hallmark](https://github.com/nutlope/hallmark) | Node 18+; browser lint needs `puppeteer-core` + Chrome |
| /last30days | `last30days/` | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | Node + Python 3; optional API keys/cookies per source |
| Humanizer | `humanizer/` | [blader/humanizer](https://github.com/blader/humanizer) | None (prompt-only) |
| Impeccable | `impeccable/` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Node for `npx impeccable`; engine binary downloads on first use |
| REA | `reverse-engineer-anything/` | [morluto/rea](https://github.com/morluto/rea) | Node 22.19+/24.11+/26+ and the REA MCP server (`npx rea-agents setup`); Ghidra/IDA/Hopper for native binaries |
| Graphify | `graphify/` | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | ✅ installed — `graphify` + `graphify-mcp` 0.9.112 from PyPI (`graphifyy[mcp]`) |
| /taste | `taste/` | [senlindesign/taste-skill](https://github.com/senlindesign/taste-skill) | ✅ installed — Playwright MCP 0.0.86 + Chromium 158 (wired up in `.mcp.json` as `playwright`) |
| Scrapling | `scrapling-official/` | [D4Vinci/Scrapling](https://github.com/D4Vinci/Scrapling) | ✅ installed — `scrapling[fetchers]` 0.5.2: HTTP fetcher + patchright stealth browser both verified |
| Diagram Design | `diagram-design/` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | Python 3.10+ for `self_check.py`; ✅ Playwright + Chromium installed, so PNG export works |

Notes:

- The names in the original request had two typos: REA is `morluto/rea` (not
  `norluto/rea`) and /taste is `senlindesign/taste-skill` (not
  `sentlndesign/taste-skill`). Both 404'd as written.
- The **skill instruction files** live in this folder. Graphify, Scrapling and
  Playwright (including Playwright MCP) are installed as runtimes — see
  *Runtime installation* below. The REA MCP server is still **not** installed:
  it is a ~200K-token tool surface, needs Node 22.19+/24.11+/26+, and is the
  riskiest of the set (see SKILLS-AUDIT.md §6).
- Runtime install is reproducible:

  ```bash
  ./scripts/skill-runtimes/install.sh   # venv + CLIs + browsers + Playwright MCP
  source scripts/skill-runtimes/env.sh  # PATH + LD_LIBRARY_PATH for this shell
  ./scripts/skill-runtimes/verify.sh    # 9 smoke tests, all must pass
  ```

  Versions are pinned in `scripts/skill-runtimes/requirements.txt`
  (`graphifyy[mcp]` 0.9.112, `scrapling[fetchers]` 0.5.2, `playwright` 1.65.3).
  The venv and the browser live **outside** the repo
  (`~/.local/share/skill-runtimes`, `~/.cache/ms-playwright`) so the checkout
  stays small.
- `.mcp.json` registers two MCP servers: `playwright` (for /taste and Diagram
  Design PNG export) and `graphify` (graph queries). Restart Claude Code after
  changing it.
- See `SKILLS-AUDIT.md` in the repo root for the researched weaknesses, design
  problems, and recommended improvements for each skill.