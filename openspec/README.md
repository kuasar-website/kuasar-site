# openspec/ is history

This folder is a frozen record. Nothing in the project reads it any more, and nothing new
goes into it.

## What it is

OpenSpec (the `@fission-ai/openspec` npm package, v1.9.0 here) is a spec-driven workflow
tool. The site was first built with it during 2026: every feature began as a change folder
holding a proposal, a design, delta specs and a task list, and finished changes were
archived and folded into permanent specs. The team stopped using it in December 2026. Work
now moves through ordinary pull requests, described in
[docs/workflow.html](../docs/workflow.html).

| Path | Holds |
| --- | --- |
| `config.yaml` | The old project constitution. Frozen on 2026-12-11. The rules moved to [docs/principles.md](../docs/principles.md) |
| `changes/<name>/` | One folder per change: proposal, design, delta specs, tasks |
| `changes/archive/` | Changes that were archived through the tool |
| `specs/` | The permanent specs that archived changes were folded into |

## Why it is kept

- Comments in the code and in the CI workflows point into it, usually at
  `openspec/changes/<name>/`. Deleting the folder would break those pointers.
- It records why the earlier decisions were made, in more detail than the ADRs.

## The unarchived changes

24 change folders sit directly under `changes/` and were never archived. Their code is
merged. When the folder was frozen, 10 had every task ticked and 14 still had open tasks;
the open tasks that were real work were carried into the redesign plan
([docs/redesign/AUDIT.md](../docs/redesign/AUDIT.md), section 6).

They were left where they were on purpose: archiving them would move the folders that code
comments point at and would rewrite `specs/`, for no benefit to anyone reading the history.
A folder outside `archive/` is not a to-do list. Check the code and the git log instead.

The specs and task lists describe the site as it was planned in 2026. Where they disagree
with [docs/adr/](../docs/adr/) or [design/](../design/), those win.

## Do not add to it

Do not create a change here, do not archive one, and do not run the `openspec` CLI against
this repository. A new decision goes in a new ADR; a plan goes in the pull request
description.
