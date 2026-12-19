# Conformance Check runner

updated: 2026-12-19 02:45:00 UTC+00:00

Normative rules: [PACT Conformance Check](../../PACT.md#conformance-check) and
SPARC `Conformance` (SPARC 01.07). This folder is the runner; it does not
define rules of its own.

```txt
node ai/pact/scripts/conformance/pact-check.mjs                 # this repository
node ai/pact/scripts/conformance/pact-check.mjs --workspace ..  # with siblings
node ai/pact/scripts/conformance/pact-check.mjs --range origin/main..HEAD
node ai/pact/scripts/conformance/pact-check.mjs --base origin/main   # whole branch
node ai/pact/scripts/conformance/self-test.mjs                  # runner tests
```

Files:

- `pact-check.mjs` - command line entry.
- `lib/` - rule implementations (`sparc.mjs`, `cross.mjs`, `pact.mjs`), Markdown
  and SCHEMA.ts readers, report writer.
- `rules/` - project rules, loaded from every repository of the workspace.
  A project rule module exports `{ id, title, scope, run(ctx) }`.
- `self-test.mjs` - fixtures for every rule, run before release.
- `ci/pact-check.yml` - GitHub Actions workflow installed as
  `.github/workflows/pact-check.yml`.

Install or update in a project: copy this folder to the same path, keep the
project's own `rules/` files, copy `ci/pact-check.yml` to
`.github/workflows/`.
