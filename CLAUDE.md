# Agent instructions

`AGENTS.md` is a symlink to this file. Keep it harness-agnostic — no wording specific to one
agent tool, since the vendored skills can be deployed to any of them.

This file **points**. It does not restate decisions, because two copies of a decision drift
apart and nobody can tell which one is current. If you are about to write a rule here, ask
whether it belongs in `docs/adr/`, `design/` or `docs/principles.md` instead. It almost
always does.

## What this is

The bilingual (Turkish/English) promotional and archival site for KUASAR, a student rocketry
team at Koç University. It is a website, not an application. See [README.md](README.md) for
orientation and [docs/HANDOVER.md](docs/HANDOVER.md) for everything operational.

Five contributors with annual turnover. **Write every artifact for someone who joins in three
years and finds nobody left who built this.** That constraint is the reason for most of the
unusual choices in this repository.

## Authority

1. `docs/adr/` — the decisions and, more importantly, why they were made.
2. `design/` — the design system those decisions produce.
3. `docs/principles.md` — the short list of rules that are not open for negotiation, each
   with a pointer to the ADR or design document that argues it.

**Where any document disagrees with `docs/adr/`, the ADRs win.** A later ADR that supersedes
or amends an earlier one wins over it; the earlier one is left in place and marked.

## Repository state

Runnable application code exists. `apps/web` is the current frontend workspace, an npm
workspace member with its own `package.json`. Do not assume which workspaces exist or what
commands they expose — read the actual `package.json` files (root and per-workspace) rather
than trusting a description here; they change independently of this file.

The stack is settled and is not open for renegotiation. It is argued in
[docs/adr/0001-stack.md](docs/adr/0001-stack.md) and
[docs/adr/0002-cms.md](docs/adr/0002-cms.md). Read those before proposing a change to it.

## The documents

Read the one that covers your task. Do not summarise them back into this file.

| File | Decides |
| --- | --- |
| [docs/workflow.html](docs/workflow.html) | How work moves through this repository: the pull-request loop, review, CI, and the team's conventions. Process only — it decides nothing |
| [docs/agent-skills.html](docs/agent-skills.html) | Which installed skill owns which question, and where two of them collide. Routing only — it decides nothing |
| [docs/adr/0001-stack.md](docs/adr/0001-stack.md) | Framework, hosting, rendering rule, client-derived time state, repo layout, analytics |
| [docs/adr/0002-cms.md](docs/adr/0002-cms.md) | CMS, database, media, backups, the git/CMS content split, KVKK debt |
| [docs/adr/0003-motion-stack.md](docs/adr/0003-motion-stack.md) | Which animations may use a library and which may not. Superseded by 0006; kept for its reasoning |
| [docs/adr/0004-verification.md](docs/adr/0004-verification.md) | What CI checks and what it deliberately does not. Amended by 0005, 0006 and 0008 |
| [docs/adr/0005-repository-visibility.md](docs/adr/0005-repository-visibility.md) | Why the repository is public, and what that costs. Amends 0004 |
| [docs/adr/0006-motion-and-budgets.md](docs/adr/0006-motion-and-budgets.md) | The three signature routes, what each may load, and the weight limits. Supersedes 0003, amends 0004 |
| [docs/adr/0007-design-system-and-site-artwork.md](docs/adr/0007-design-system-and-site-artwork.md) | Typefaces, where the palette comes from, which artwork may be committed, individually designed mission pages |
| [docs/adr/0008-motion-library-scope.md](docs/adr/0008-motion-library-scope.md) | Which routes may load GSAP, the home page's second sequence, the Lenis trial, how a deferred limit is set. Amends 0006 and 0004 |
| [docs/principles.md](docs/principles.md) | Nothing new. The non-negotiable rules on one page, each pointing at the document that argues it |
| [docs/redesign/](docs/redesign/) | The December 2026 redesign: `AUDIT.md` (what existed and why it fell short), `DIRECTION.md` (what was chosen and why), `PROGRESS.md` (what is done and what is next) |
| [docs/ops/cms-runbook.md](docs/ops/cms-runbook.md) | Operating and restoring the CMS and media |
| [docs/HANDOVER.md](docs/HANDOVER.md) | Accounts, domain, deploys, backups, inheriting the project |
| [design/tokens.md](design/tokens.md) | Colour, spacing, type scale, breakpoints, motion primitives |
| [design/motion.md](design/motion.md) | The two separate motion budgets |
| [design/content-model.md](design/content-model.md) | Every entity, its fields, where it is stored |
| [design/i18n.md](design/i18n.md) | Turkish and English, both first-class |
| [design/brand.md](design/brand.md) | Voice, wordmark, typography, photography |

## Unresolved, on purpose

- **`<DOMAIN>` is a placeholder** in `docs/HANDOVER.md`, `docs/adr/0001-stack.md`,
  `docs/adr/0002-cms.md`, `docs/ops/cms-runbook.md`, `design/content-model.md` and
  `design/i18n.md`. The domain is not registered. Replace every occurrence once it is — see
  the runbook, step 1. Find them with `grep -rn "<DOMAIN>" docs design`.

## How work moves

Branch → a small pull request with the template filled in → one review and green checks.
The detail is in [docs/workflow.html](docs/workflow.html).

- A change that contradicts an ADR starts with a new ADR that supersedes it. Do not edit an
  accepted ADR to match, and do not quietly diverge.
- `openspec/` is history. The site was first built with OpenSpec in 2026 and the team
  stopped using it in December 2026. Do not add to it — see
  [openspec/README.md](openspec/README.md).
- The redesign's record is [docs/redesign/](docs/redesign/). While the redesign runs,
  `PROGRESS.md` there says where the work stands.

## Agent tooling is not in this repository

`.agents/`, `.claude/`, `.impeccable/` and `skills-lock.json` are gitignored. Anyone in the
organisation can install them, so they are not the repository's business, and **a fresh clone
has none of them.** Do not treat their absence as a broken checkout, and do not commit them.

Two consequences worth knowing:

- Vendored skills come from `emilkowalski/skill` (design engineering, animation, Sonner,
  Apple-style motion) and `greensock/gsap-skills` (GSAP core, timeline, ScrollTrigger,
  plugins, framework integration). The heavy motion-skill selection reflects what this project
  is: an animation-forward marketing site. three.js skills may also be installed; the site
  does not use three.js, so they do not apply here. **Never hand-edit files under a `skills/`
  directory** — edits diverge from the recorded hash and are lost on the next sync.
- If the impeccable design checker is installed locally, UI edits are automatically critiqued
  via editor hooks and the feedback arrives as hook output. It shells out to `node`; without
  Node on `PATH` it silently no-ops. Not having it is not an error.

## Easy to break by accident

- Use context7 before writing against Next.js App Router, Strapi 5 or GSAP APIs. All three
  move faster than model training data.
- `gsap-skills` is the authority for GSAP. `emilkowalski/skill` governs **interface** motion
  only, never narrative motion. The two motion budgets stay separate — see
  [design/motion.md](design/motion.md).
- GSAP may be imported only on a route with a designed sequence listed in
  [design/motion.md](design/motion.md), and only dynamically. Section reveals and hovers stay
  CSS on every route. The home hero is a hand-written WebGL shader with no library. three.js
  is not used. See [docs/adr/0006-motion-and-budgets.md](docs/adr/0006-motion-and-budgets.md)
  and [docs/adr/0008-motion-library-scope.md](docs/adr/0008-motion-library-scope.md).
- Inter is the body face on purpose, recorded in [design/brand.md](design/brand.md). Do not
  re-open it on every critique run.
