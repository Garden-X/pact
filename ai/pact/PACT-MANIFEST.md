# PACT-MANIFEST

> For: PACT package
> Version: 2.1
> Status: canonical package manifest
> Purpose: describe the installed PACT maintenance environment
> Updated: 2026-10-26 01:31:28 UTC+00:00

## Purpose

This manifest describes the PACT package and its stable file/template routes.
It is not a project MAP or a roster of currently hired agents. WORKFLOW owns
role policy; TASKS/STATE record planned and active assignments. Project MAP
records accepted project structure under SPARC, not temporary worker sessions.

It answers:

```txt
What is /ai for?
Where does SPARC live?
Where does PACT live?
Where do project-truth files live?
Where does raw evidence live?
Where are agents, workflow, hooks, ideas, state, templates, scripts, adapters, and cache?
```

Core distinction:

```txt
SPARC purpose = project truth.
PACT purpose  = project maintenance.
```

Source repositories:

- PACT: [Garden-X/pact](https://github.com/Garden-X/pact)
- SPARC: [Garden-X/sparc](https://github.com/Garden-X/sparc)

Compatibility:

- PACT expects a SPARC `01.03`-compatible project-truth binding or newer.
- PACT-managed installations mount SPARC-generated live project-truth files at
  `/ai/docs`.

## License And Notice

PACT package identity, license, notice, and attribution obligations are defined
by the repository license and notice files.

Changing file routes, bridge filenames, or package layout does not remove
license or notice obligations for PACT-derived packages.

## Agent OS Root

The Agent OS root is:

```txt
/ai
```

Agent OS means the `/ai` container viewed as the operating environment for
agents. It separates project truth, project maintenance, package standards, and
raw evidence.

Recommended structure:

```txt
/ai
  sparc/
  pact/
  docs/
  raw/
```

## Root Domains

### /ai/sparc

`/ai/sparc` is reserved for the SPARC package or binding used by PACT.

A SPARC binding is the resolved project-truth root that contains `SPARC.md`.

SPARC source repository:

```txt
https://github.com/Garden-X/sparc
```

This specification package tracks it as an empty folder.

SPARC governs project-truth contracts and the structure of SPARC-generated project-truth files,
including behavior, structure, schema, design, platform, and change-history
contracts when the attached SPARC binding provides them.

If an attached SPARC package describes generated docs under `/docs`, interpret
that path as the SPARC docs root and mount it to `/ai/docs` for this PACT
installation unless the owner selects a different binding.

SPARC entry file:

```txt
SPARC.md
```

Read `SPARC.md` at the SPARC package folder or attached binding root before
creating or changing project-truth files.

SPARC templates govern:

```txt
/ai/docs
```

### /ai/pact

`/ai/pact` contains PACT project-maintenance files.

PACT source repository:

```txt
https://github.com/Garden-X/pact
```

PACT entry file:

```txt
/ai/pact/PACT.md
```

PACT governs:

- workflow;
- the execution roles declared in
  [workflow/WORKFLOW.md](workflow/WORKFLOW.md);
- hooks (records, gate acceptance, stall recovery, portable heartbeat
  prompts, and the optional cross-harness PrimeWatch observer; host scheduling
  is configured separately);
- agent rules;
- skills;
- nicknames;
- soul files;
- worker files;
- future ideas;
- draft logic;
- tasks;
- active state;
- scripts;
- adapters;
- cache;
- PACT maintenance templates.

PACT templates govern:

```txt
/ai/pact
```

### /ai/docs

`/ai/docs` is reserved for SPARC-generated human-readable project truth for the
actual project being developed.

In SPARC `01.03`-compatible bindings, accepted project truth routes through
these live contracts:

| Truth category | SPARC live contract | Governing template |
|---|---|---|
| behavior | `<docs-root>/<app-name-en>/logic/LOGIC.md` | `app-logic.tpl.md` |
| structure, inventory, attached parts | `<docs-root>/<app-name-en>/map/MAP.md` | `app-map.tpl.md` |
| schema, data shape, data references | `<docs-root>/<app-name-en>/schema/SCHEMA.ts` | `app-schema.tpl.md` |
| design rules | `<docs-root>/<app-name-en>/design/DESIGN.md` | `design.tpl.md` |
| platform rules | `<docs-root>/PLATFORM-LOGIC.md` | `platform-logic.tpl.md` |
| accepted change history | `<docs-root>/<app-name-en>/changes/LOG.md`; daily request logs use `<docs-root>/<app-name-en>/changes/daily/YYYY-MM-DD.log.md` | `app-log.tpl.md` |

In the standard PACT Agent OS layout, `<docs-root>` is `/ai/docs`.

It must not contain:

- PACT workflow;
- hooks;
- agent rules;
- task state;
- scripts;
- adapters;
- cache;
- raw evidence.

This package leaves `/ai/docs` empty.

### /ai/raw

`/ai/raw` is reserved for raw source material and evidence.

Raw material is not accepted project truth by itself.

This package leaves `/ai/raw` empty.

## PACT Layout

```txt
/ai/pact
  PACT.md
  PACT-MANIFEST.md
  INSTALL.md
  workflow/
    WORKFLOW.md
  agents/
    AGENTS.md
    NICKNAMES.md
    hooks/
    skills/
    souls/
    workers/
  templates/
  context/
    IDEAS.md
    shapes/
    state/
      LOGIC-DRAFT.md
      TASKS.md
      STATE.md
  scripts/
    conformance/
  adapters/
  cache/
```

## Wiki-Core Index

PACT core files are plain Markdown notes and should be navigable in Markdown
readers, GitHub, and other wiki-like tools.

Core package files:

- [PACT.md](PACT.md)
- [PACT-MANIFEST.md](PACT-MANIFEST.md)
- [INSTALL.md](INSTALL.md)
- [RELEASE-NOTES.md](RELEASE-NOTES.md)
- [Source semantic conformance corpus](https://github.com/Garden-X/pact/tree/main/conformance) (optional source asset, not installed state)
- [Conformance Check runner](scripts/conformance/README.md)
- [workflow/WORKFLOW.md](workflow/WORKFLOW.md)
- [agents/AGENTS.md](agents/AGENTS.md)
- [agents/NICKNAMES.md](agents/NICKNAMES.md)
- [context/IDEAS.md](context/IDEAS.md)
- [context/state/LOGIC-DRAFT.md](context/state/LOGIC-DRAFT.md)
- [context/state/TASKS.md](context/state/TASKS.md)
- [context/state/STATE.md](context/state/STATE.md)

Hook contracts (triggers and activation are registered in WORKFLOW):

- [agents/hooks/SliceRecordsCheck.md](agents/hooks/SliceRecordsCheck.md)
- [agents/hooks/GateClose.md](agents/hooks/GateClose.md)
- [agents/hooks/StallCover.md](agents/hooks/StallCover.md)
- [agents/hooks/PrimeHeartbeat.md](agents/hooks/PrimeHeartbeat.md)
- [agents/hooks/LeadHeartbeat.md](agents/hooks/LeadHeartbeat.md)
- [agents/hooks/PrimeWatch.md](agents/hooks/PrimeWatch.md)

PACT maintenance templates:

- [templates/workflow.tpl.md](templates/workflow.tpl.md)
- [templates/hook.tpl.md](templates/hook.tpl.md)
- [templates/cache-run.tpl.md](templates/cache-run.tpl.md)
- [templates/agents.tpl.md](templates/agents.tpl.md)
- [templates/agent-nicknames.tpl.md](templates/agent-nicknames.tpl.md)
- [templates/skill.tpl.md](templates/skill.tpl.md)
- [templates/agent-soul.tpl.md](templates/agent-soul.tpl.md)
- [templates/sub-agent.tpl.md](templates/sub-agent.tpl.md)
- [templates/ideas.tpl.md](templates/ideas.tpl.md)
- [templates/shape.tpl.md](templates/shape.tpl.md)
- [templates/logic-draft.tpl.md](templates/logic-draft.tpl.md)
- [templates/tasks.tpl.md](templates/tasks.tpl.md)
- [templates/state.tpl.md](templates/state.tpl.md)
- [templates/file-guard.tpl.md](templates/file-guard.tpl.md)
- [templates/keep-alive.tpl.md](templates/keep-alive.tpl.md)

Local reader configuration does not create PACT authority and should remain
untracked.

## Generated Targets And Templates

The wiki-core index lists package docs, generated target files, and templates.

`PACT.md`, `PACT-MANIFEST.md`, and `INSTALL.md` are specification-level files.
They are not generated target files and do not have template mappings.

In this specification package, generated target files may be active followable
targets or seeds with `metadata-only`, `current-data`, or `current-state`
content status.

In a real project, agents follow generated target files after those files are
created, updated, or shipped with active followable content.

Templates in `/ai/pact/templates` are used to create or update installed
generated target files and templated cache artifacts.

Templates do not replace the installed files they describe.

`*.tpl.md` files are immutable template contracts.

Agents may read templates and apply their rules to generated target files and
templated cache artifacts.

Agents must not edit, rename, delete, or create template files during normal
PACT operation.

If a template is missing or appears incorrect, agents must report the issue and
request template-maintainer action instead of changing the template.

The mapping below includes generated PACT files, templated cache artifacts,
and the external host operational registry. Their own contracts distinguish
installed PACT targets from cache and host configuration.

Templates are not generated files.

Metadata-only seed target files must not copy template rules or examples.

Rules and full target examples stay in `/ai/pact/templates/*.tpl.md`.
When maintaining the protocol source with owner authorization, update both
RULES and EXAMPLE, then synchronize the active entry targets. Fresh installs
initialize empty project state from templates; source-repository maintenance
history and active hires are not distributable installation defaults.

Active generated target files such as `AGENTS.md` and `WORKFLOW.md` may ship
with followable content when they are needed as immediate agent entry points.

Maintained PACT Markdown files must expose a privacy-safe freshness stamp:

```txt
updated: YYYY-MM-DD HH:mm:ss UTC+00:00
```

Refresh `updated` only when meaningful Markdown content changes. Version fields
remain compatibility and template-drift markers.

When a real project requests a generated target file, create or update the
whole target file from the matching template.

A generated target whose `generated_from_version` is older than its template's
`version` is out of sync. Sync it as described in [INSTALL.md](INSTALL.md)
under Sync Existing Installations; for `WORKFLOW.md` this brings in the
Execution Hierarchy.

Package release version and individual template versions are independent.
See [release notes](RELEASE-NOTES.md) for the PACT 2.0 migration summary.
Template versions remain the drift markers for their generated targets.

When changing a generated PACT target file or creating a templated cache
artifact, use the mapping below to choose the matching template, apply the
template rules, and write the result to the target path.

## Template Mappings

```txt
workflow.tpl.md         -> /ai/pact/workflow/WORKFLOW.md
hook.tpl.md             -> /ai/pact/agents/hooks/[Hook].md
cache-run.tpl.md        -> /ai/pact/cache/runs/YYYY-MM-DDTHH-MM-SSZ--slug/CACHE.md
agents.tpl.md           -> /ai/pact/agents/AGENTS.md
agent-nicknames.tpl.md  -> /ai/pact/agents/NICKNAMES.md
skill.tpl.md            -> /ai/pact/agents/skills/[Skill].md
agent-soul.tpl.md       -> /ai/pact/agents/souls/[AI]-[Slug].md
sub-agent.tpl.md        -> /ai/pact/agents/workers/[WorkerName].md
ideas.tpl.md            -> /ai/pact/context/IDEAS.md
shape.tpl.md            -> /ai/pact/context/shapes/YYYY-MM-DD-[Shape-Slug].shape.md
logic-draft.tpl.md      -> /ai/pact/context/state/LOGIC-DRAFT.md
tasks.tpl.md            -> /ai/pact/context/state/TASKS.md
state.tpl.md            -> /ai/pact/context/state/STATE.md
file-guard.tpl.md       -> /ai/pact/workflow/FILE-GUARD.md
keep-alive.tpl.md       -> <project-root>/../KEEP-ALIVE.md (shared host registry)
```

The keep-alive target is outside the working project. Nested projects and
worktrees use an explicit binding or parent-level pointer to the existing
registry. Keep live registries/pointers locally excluded from Git; keep the
template tracked. This target does not belong under `/ai/docs` or `/ai/pact`.
It is external host configuration, not an installed generated PACT target.
Its metadata follows `keep-alive.tpl.md`; the general installed-target
`layer`, `status`, and `content_status` requirements do not apply.

Scripts and adapters are freeform support artifacts in this package. They do
not have canonical template mappings unless a project defines local ones.

`SKILL-LOG.md` is an optional debug-only diagnostic artifact governed by the
`## Skill Log` rule in [workflow/WORKFLOW.md](workflow/WORKFLOW.md). It has no
template mapping and must never be created automatically.

Cache-run manifests are templated cache artifacts. They are not installed
generated PACT target files and do not use `content_status`.

Root-level and vendor-specific agent instruction files such as `AGENTS.md`,
`CLAUDE.md`, `GEMINI.md`, `CODEX.md`, `.cursor/rules/*`, and `.windsurfrules`
are legacy discovery bridges when created by an installer. They should point to
`/ai/pact/agents/AGENTS.md`; they are not generated PACT targets and are not
separate PACT rule authorities.

## Startup Sequence

This is the canonical PACT startup sequence.

Default agent startup:

1. Locate `/ai`.
2. Read `/ai/pact/agents/AGENTS.md`.
3. Read `/ai/pact/PACT.md`.
4. Read `/ai/pact/PACT-MANIFEST.md`.
5. Read `/ai/pact/workflow/WORKFLOW.md`, including its `## Execution
   Hierarchy` section.
6. Read `/ai/pact/context/IDEAS.md` for future project ideas.
7. Locate the SPARC folder or attached binding root when project truth is
   needed.
8. Read `SPARC.md` at the SPARC folder or binding root before creating or
   changing project-truth files.
9. If a real project is attached, read SPARC-generated project truth in
   `/ai/docs`.
10. If work changes accepted project truth, route the change through the
    relevant SPARC live contract in `/ai/docs` using the truth map above.
11. Read `/ai/pact/context/state/STATE.md`.
    Read any enabled file guard and inspect owner-authorized pending template
    updates under WORKFLOW before relying on an updated contract. Preserve
    current state; a host drift notice never migrates targets automatically.
12. If state is active, blocked, or handoff, resume, unblock, or hand off the
   active task.
13. If state is clear, read `/ai/pact/context/state/TASKS.md`.
14. At work-session start, follow cache rules in
   `/ai/pact/workflow/WORKFLOW.md`: inspect the latest cache run, create or
   refresh `/ai/pact/cache/runs/YYYY-MM-DDTHH-MM-SSZ--slug/CACHE.md` from
   `/ai/pact/templates/cache-run.tpl.md`, and record the current input basis.

## Non-Goals

This manifest must not define:

- project business logic;
- accepted project truth;
- app structure;
- app schema or data-shape truth;
- design tokens;
- runtime implementation code;
- hidden memory.

Those concerns belong to their responsible layer.
