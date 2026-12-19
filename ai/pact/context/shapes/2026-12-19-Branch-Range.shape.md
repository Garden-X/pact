# 2026-12-19-Branch-Range.shape.md

## META

name: Branch-Range
canonical_location: /ai/pact/context/shapes/2026-12-19-Branch-Range.shape.md
layer: PACT / shape
status: accepted
generated_from: /ai/pact/templates/shape.tpl.md
generated_from_version: 1.0
content_status: current-data
updated: 2026-12-19 02:45:00 UTC+00:00

## QUESTION

Which commits does the Conformance Check read for PACT-C04 (docs first) and
PACT-C05 (docs before code) when CI runs on a push to a working branch?

Owner approval (2026-12-19 02:37 UTC): on push events, check the whole branch
from its merge base with the default branch, as a pull request is checked, not
only the commits of the single push.

## CONTEXT

- PACT 2.1 CI computed the push range as `before..sha`, the commits of one
  push. The order of work says to push the documentation before the code, so a
  correct branch has a docs-only push followed by a code-only push, and the
  second push alone has code with no docs.
- Real case: Garden-X/1garden-forge, branch
  `claude/pact-check-siblings-20261219`. Push `cd99313` (TASKS.md and the
  daily log) passed; push `fe0a684` (two workflow files) failed PACT-C04 with
  range `cd99313..fe0a684`. The pull request run for the same branch passed,
  because it reads `base..head`.
- A new branch's first push has `before` = 40 zeros, so PACT-C04/C05 were
  skipped there.

## OPTIONS

1. Keep per-push ranges and ask agents to push docs and code together.
   Rejected: it contradicts "push the documentation before the code".
2. Compute the merge base in the workflow shell. Rejected as the only fix:
   local runs and other CI systems would repeat the logic.
3. Runner option `--base <ref>`: the range becomes
   `merge-base(<ref>, HEAD)..HEAD`. The workflow passes the default branch on
   pushes to other branches. Accepted.

## DECISION

- `--base <ref>` sets the change range to the commits on HEAD that are not
  on `<ref>` (from their merge base). `--range` and `--base` are
  exclusive. An unreadable `<ref>` or no merge base makes PACT-C04/C05 skip,
  never pass.
- CI ranges: pull request `base.sha..head.sha`; push to a branch other than
  the default branch `--base origin/<default>` (also on the branch's first
  push); push to the default branch `before..sha` (the commits that landed).
- A code-before-docs order inside the branch still warns (PACT-C05), and a
  branch with code and no docs still fails (PACT-C04).
- PACT package version stays 2.1 (fix inside the 2.1 runner contract);
  installed copies update by copying the runner folder and workflow.

## PROMOTION

Ready. Runner option, self-test fixtures for the Forge order, workflow
template, real-data check on the Forge commits.
