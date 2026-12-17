# 2026-12-17-Conformance-Check.shape.md

## META

name: Conformance-Check
canonical_location: /ai/pact/context/shapes/2026-12-17-Conformance-Check.shape.md
layer: PACT / shape
status: accepted
generated_from: /ai/pact/templates/shape.tpl.md
generated_from_version: 1.0
content_status: current-data
updated: 2026-12-17 01:12:00 UTC+00:00

## QUESTION

How do agents prove, instead of claim, that code matches PACT and SPARC, in
one repository and across the platform's repositories?

Owner instructions (2026-12-17, 00:57-00:59 UTC): every agent works from the
documentation first, then code; the documentation is PACT and SPARC, always
followed first, and code is measured against them; make the measuring
automatic; keep all documentation in PACT and SPARC and check consistency
between repositories.

## CONTEXT

- [conformance/](https://github.com/Garden-X/pact/tree/main/conformance) tests
  PACT protocol semantics (332+ cases). It does not read a project's code or
  its SPARC contracts. It is reused as the style model (plain Node, no
  dependencies, deterministic JSON verdicts), not extended.
- SPARC 01.06 had rules (required files, META stamps, SCHEMA.ts exports, map
  inventory, logs) but no rule IDs and no conformance section. SPARC 01.07 adds
  `Conformance` with SPARC-C01..C10 and SPARC-X01..X04.
- Garden-X repositories have no CI. Observed drift on 2026-12-17: 1garden runs
  SPARC 01.03 and a PACT draft while upstream is SPARC 01.06 / PACT 2.0;
  Star Forge and Seeds platform bindings say upstream 3.25 while 1garden
  PLATFORM-LOGIC is 3.30; Seeds is documented as canonical in two repositories.
- 1garden PLATFORM-LOGIC already states a machine-checkable platform rule
  (app-prefixed names in exchange files, owner 2026-12-14).

## OPTIONS

1. Agent self-report ("checked"). Rejected: the owner asked for evidence.
2. A conformance runner inside SPARC. Rejected: SPARC forbids execution; it
   defines what conformance means.
3. One runner per project repository. Rejected: drift between copies is the
   problem being solved.
4. Rules in SPARC and PACT, one runner shipped in the PACT package at
   `scripts/conformance/`, project rules registered by the project, CI in each
   repository, known findings in a baseline that only shrinks. Accepted.

## DECISION

- SPARC 01.07 owns rule text and IDs; PACT 2.1 owns the runner, the PACT rules
  (PACT-C01..C05, docs first), the baseline and the gate/CI duty.
- The runner reads; it never edits contracts or code.
- Cross-repository rules run on an explicit workspace (`--with`,
  `--workspace`); unreachable siblings are `skip`, never `pass`.
- Project rules: text in the project's `PLATFORM-LOGIC.md` under `Checked
  Rules`; code in `ai/pact/scripts/conformance/rules/` of the platform
  repository, loaded for the whole workspace.
- First adoption records current findings as the baseline in each repository
  so CI blocks new failures from day one; old findings stay visible.

## PROMOTION

Ready. Implementation tasks: runner and self-test in this repository;
install into 1garden, 1garden-forge and 1garden-seeds with CI and baseline;
1garden registers rule 1G-R01 (exchange names carry the app prefix).
