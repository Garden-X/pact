# Protocol for Agent Coordination and Tasks

> Version: 2.1
> Updated: 2026-12-19 02:45:00 UTC+00:00
> Status: release prepared
> Purpose: project maintenance for AI-assisted development
> Release title: improved workflow and project syncronization

## Definition

PACT means Protocol for Agent Coordination and Tasks.

PACT is the project-maintenance layer for AI-assisted development. It defines
how agents orient themselves, plan work, use hooks, manage active state,
coordinate handoffs, validate work, and keep maintenance files consistent.

Source repositories:

- PACT: [Garden-X/pact](https://github.com/Garden-X/pact)
- SPARC: [Garden-X/sparc](https://github.com/Garden-X/sparc)

Compatibility:

- PACT expects a SPARC `01.03`-compatible project-truth binding or newer.
- The Conformance Check measures against SPARC `01.07` conformance rules;
  older bindings are checked too, and rules they predate are reported.
- In a PACT-installed Agent OS, SPARC-generated live project-truth files are
  mounted under `/ai/docs`.
- If an attached SPARC package describes its generated docs root as `/docs`,
  treat that as the SPARC docs root and mount it to `/ai/docs` for this PACT
  installation unless the owner selects a different binding.

Core distinction:

```txt
SPARC purpose = project truth.
PACT purpose  = project maintenance.
```

SPARC defines what the project is and what it should be.
PACT defines how the project is maintained while work is being done.

## Specification Location

PACT's operational specification files live under:

```txt
/ai/pact
```

PACT entry file:

```txt
/ai/pact/PACT.md
```

Agent orientation entry file:

```txt
/ai/pact/agents/AGENTS.md
```

`/ai/pact/agents/AGENTS.md` is an agent rules file. Agents must treat it as
binding PACT maintenance instruction, equivalent in role to native agent
configuration files such as `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or other
agent setup files.

Root-level or vendor-specific files such as `AGENTS.md`, `CLAUDE.md`,
`GEMINI.md`, `CODEX.md`, `.cursor/rules/*`, and `.windsurfrules` are legacy
discovery bridges for runtimes that cannot automatically find
`/ai/pact/agents/AGENTS.md`. They should point to the canonical PACT file
instead of duplicating or replacing it.

SPARC package folder:

```txt
/ai/sparc
```

SPARC entry file:

```txt
SPARC.md
```

If SPARC is attached as a binding outside `/ai/sparc`, read `SPARC.md` at that
binding root before creating or changing project-truth files.

The surrounding `/ai` folder is the AI-related container folder.

## Operating Terms

The `/ai` folder may be called the Agent OS root. In this specification, Agent
OS means the `/ai` container viewed as the operating environment for agents.

A SPARC binding is the resolved project-truth root that contains `SPARC.md`.
It may be the `/ai/sparc` directory, a symlink, a submodule, a copied package,
or another owner-provided directory. Operationally, the binding root is the
directory where agents must read `SPARC.md` before creating or changing
project-truth files.

A generated target file is a PACT maintenance file governed by a template
mapping.

An installed target file is a generated target file that exists on disk in the
project.

A seed target file is an installed target file shipped with this specification
package in its initial state.

## System Boundaries

| System | Purpose | Responsibility |
|---|---|---|
| SPARC | project truth | contracts, current project truth, docs structure, gaps, logs |
| PACT | project maintenance | workflow, agents, hooks, state, handoff, validation, templates |
| Project | implementation | source code, runtime behavior, product meaning |

SPARC is not an executor.

PACT is not project truth.

Project code is not a coordination protocol.

## Agent OS Layout

PACT uses a broader `/ai` container:

```txt
/ai
  sparc/
  pact/
  docs/
  raw/
```

`/ai/sparc` is reserved for the SPARC package or compatible project-truth
binding. This specification package tracks it as an empty folder.

`/ai/pact` contains PACT maintenance files.

`/ai/docs` contains SPARC-generated human-readable project truth for the actual
project being developed. It is empty until a real project is attached.

`/ai/raw` contains source material and evidence. It is empty until raw material
is intentionally captured.

## PACT Scope

PACT may define:

- agent orientation;
- agent skills;
- workflow lifecycle;
- hooks;
- task decomposition;
- active work state;
- file reservations;
- validation expectations;
- retries after an identified correction;
- handoffs;
- recovery;
- scripts;
- adapters;
- disposable cache;
- maintenance templates for PACT files.

PACT must not define:

- accepted project truth that belongs in SPARC-generated project-truth files;
- permanent app behavior;
- permanent app structure;
- permanent app schema or data-shape rules;
- permanent design rules;
- platform invariants;
- business logic;
- hidden memory.

## Authority

PACT work follows this authority order:

1. Current owner instruction.
2. Installed PACT files.
3. Attached SPARC package or compatible project-truth binding.
4. SPARC-generated project truth under `/ai/docs`, when present.
5. PACT operational state.
6. Raw source material.
7. Model suggestions.

If PACT state conflicts with SPARC project truth, expose the conflict. Do not
silently merge the two.

## Core Files

Recommended PACT files:

- [PACT.md](PACT.md)
- [PACT-MANIFEST.md](PACT-MANIFEST.md)
- [INSTALL.md](INSTALL.md)
- [workflow/WORKFLOW.md](workflow/WORKFLOW.md)
- [agents/AGENTS.md](agents/AGENTS.md)
- [agents/NICKNAMES.md](agents/NICKNAMES.md)
- [context/IDEAS.md](context/IDEAS.md)
- [context/state/LOGIC-DRAFT.md](context/state/LOGIC-DRAFT.md)
- [context/state/TASKS.md](context/state/TASKS.md)
- [context/state/STATE.md](context/state/STATE.md)

PACT maintenance templates live in:

```txt
/ai/pact/templates
```

## Generated Targets And Templates

PACT uses generated target files such as `AGENTS.md`, `WORKFLOW.md`,
`IDEAS.md`, and the state files under `/ai/pact/context/state`.

In a real project, agents follow generated target files after they are created
or updated from templates.

Templates in `/ai/pact/templates` are maintenance generators and consistency
contracts. They are used when creating or updating generated PACT target files.

Templates are not the active files agents follow during normal execution.

`*.tpl.md` files are immutable template contracts.

Agents may read templates and apply them to generated target files.

Agents must not edit, rename, delete, or create template files during normal
PACT operation.

If a template is missing or appears incorrect, the agent must report the issue
and request template-maintainer action instead of changing the template.

A generated PACT file is an installed target file created or maintained from a
template mapping.

Templates are not generated files.

`PACT.md`, `PACT-MANIFEST.md`, and `INSTALL.md` are specification-level files.
They are maintained by the specification author or maintainer, not generated
from templates.

In this specification package, generated target files may be active followable
target files or seeds with one of these `content_status` values:

| content_status | Meaning |
|---|---|
| `metadata-only` | The seed identifies the target file but does not include generated body content. |
| `current-data` | The target contains current package data or followable package rules that agents may read directly. |
| `current-state` | The seed contains current package state values for the state lifecycle. |

Metadata-only seed target files must not copy template rules or examples.

Active generated target files such as `AGENTS.md` and `WORKFLOW.md` may ship
with followable content when agents need a live entry point before project
installation logic runs.

When a real project requests a generated target file, create or update the
whole target file from the matching template.

When a generated PACT file is created or changed, use the matching template,
then leave the resulting target file as the followable source.

## Wiki-Core Rule

PACT files must remain usable as a plain Markdown wiki-core.

Core Markdown files must have stable filenames, clear headings, and relative
Markdown links from the package index in [PACT-MANIFEST.md](PACT-MANIFEST.md).

Wiki-style links are optional. They are not required for PACT authority,
portability, or agent parsing.

## Workflow Lifecycle

Canonical maintenance lifecycle:

```txt
shape
-> LOGIC-DRAFT.md
-> TASKS.md
-> STATE.md
-> execution
-> validation
-> project truth update through SPARC when needed
-> cleanup
```

`IDEAS.md` may inform work before or during shaping, but ideas are not a
required lifecycle start and do not create tasks directly.

Shapes capture early reasoning.

`IDEAS.md` captures future-facing project ideas.

Ideas may explain why a current decision should leave room for future features
or functionality.

Ideas are not shapes, selected logic, tasks, or active state.

Shapes live in:

```txt
/ai/pact/context/shapes
```

A shape is a pre-draft reasoning artifact.

Shapes may support `LOGIC-DRAFT.md`.

Shapes do not replace `LOGIC-DRAFT.md`.

Tasks must not be created directly from a shape.

Tasks must not be created directly from `IDEAS.md`.

`LOGIC-DRAFT.md` captures selected maintenance logic.

Valid `LOGIC-DRAFT.md` statuses are:

```txt
none-selected
selected
superseded
```

`TASKS.md` lists maintenance tasks derived from the draft.

Valid `TASKS.md` statuses are:

```txt
no-active-draft
active-draft
complete
```

Task IDs follow `PACT-YYYYMMDD-NNN`.

`STATE.md` contains the active execution cursor.

Valid top-level `STATE.md` statuses are:

```txt
clear
active
blocked
handoff
```

Valid state combinations:

| LOGIC-DRAFT.md | TASKS.md | STATE.md | Meaning |
|---|---|---|---|
| `none-selected` | `no-active-draft` | `clear` | No selected maintenance draft exists. |
| `selected` | `no-active-draft` | `clear` | Draft selected; tasks not created yet. |
| `selected` | `active-draft` | `clear` | Tasks exist; no task is active. |
| `selected` | `active-draft` | `active` | Exactly one task is being executed, or a parallel worker set is being executed. |
| `selected` | `active-draft` | `blocked` | Exactly one task is blocked, or no task in a parallel worker set can proceed. |
| `selected` | `active-draft` | `handoff` | Exactly one task is prepared for handoff, or a parallel worker set is prepared for handoff. |
| `selected` | `complete` | `clear` | Draft tasks are complete. |
| `superseded` | `no-active-draft` | `clear` | Old draft is retained as a replaced record. |

These tuples are necessary, not sufficient: `active-draft` requires at least
one pending or active task; `complete` and `no-active-draft` permit neither. `clear` requires no
active object, and a selected/active-draft/clear tuple therefore requires a
nonempty Pending pool. Stored status labels never override contradictory task
records. Canceled tasks do not remain Pending.

Invalid combinations include:

- `STATE.md` active, blocked, or handoff without `TASKS.md` set to
  `active-draft`;
- `TASKS.md` set to `active-draft` while `LOGIC-DRAFT.md` is `none-selected`;
- `LOGIC-DRAFT.md` set to `superseded` while any task remains active, blocked,
  handoff, or pending.

Draft abandonment is a cleanup path. To supersede a selected draft before all
tasks are complete, first resolve any active, blocked, or handoff state, then
complete or explicitly cancel every pending task in `TASKS.md`. Canceled tasks
must move out of Pending and record the cancellation reason. After no active or
pending task remains, set `TASKS.md` to `no-active-draft`, set `STATE.md` to
`clear`, and set `LOGIC-DRAFT.md` to `superseded`.

Starting a next draft cycle is allowed when `STATE.md` is `clear` and the
previous `TASKS.md` cycle is `complete`. Before replacing `LOGIC-DRAFT.md` or
resetting `TASKS.md`, preserve the completed cycle's summary and validation
evidence in `TASKS.md` Done, a SPARC daily log, or both. Then write the new
selected logic into `LOGIC-DRAFT.md`, reset `TASKS.md` for the new draft, and
transfer at most one task into `STATE.md`, or a parallel worker set as defined
below.

`STATE.md` is a project-level active-task mutex. Multiple pending tasks may
exist in `TASKS.md`, but only one task may be transferred into `STATE.md` at a
time. The one exception is a parallel worker set under the Execution Hierarchy:
several tasks may be active together only when one Lead owns them, each
is held by a distinct worker, their write reservations are pairwise disjoint, and
none builds or runs tests. The set as a whole holds the mutex. A second agent
outside the set must wait, help unblock an active task, or receive owner
approval for a separate coordination scope.

SPARC-generated project-truth files are updated only when project truth changes.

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

Use the governing SPARC template when creating, updating, validating, or
resolving gaps in a live contract. For schema work, that template is
`app-schema.tpl.md`.

When behavior work routed through `LOGIC.md` creates or changes entities,
fields, relations, dataset views, data references, or cross-application
references, update or verify `SCHEMA.ts` in the same project-truth update
cycle. When behavior work changes app structure, modules, integrations,
extension points, routes, or contract topology, update or verify `MAP.md` in
the same cycle.

If the relevant SPARC contract is missing, record the missing contract as a
SPARC gap instead of storing project truth in PACT state.

PACT may coordinate the work and record maintenance state, but PACT files do
not own accepted project truth.

The project-truth update step activates when completed work changes or reveals
accepted behavior, architecture, contracts, persistent decisions, documentation
structure, schema/data shape, data references, or other durable project
meaning. It does not activate for transient PACT bookkeeping, cache changes,
task movement, or future ideas that have not become accepted project truth.

Cleanup completes the maintenance cycle:

- move completed work from `TASKS.md` Pending to Done;
- set `STATE.md` to `clear` and `active_task` to `none`;
- release file reservations recorded in `STATE.md`;
- record validation evidence or a reason validation was not possible in the
  completed task entry, the relevant SPARC daily log, or both;
- set `TASKS.md` to `complete` when no pending tasks remain;
- keep supporting shape files unless the owner asks for removal;
- clear disposable cache when it is no longer useful, and remove task or gate
  branches only after their accepted candidate is reachable from the next
  level and no durable record depends on them (WORKFLOW Cleanup);
- leave `LOGIC-DRAFT.md` as `selected` for traceability, set it to
  `superseded` when replaced, or reset it to `none-selected` when the selected
  logic is intentionally cleared.

## Execution Hierarchy

The workflow defines three responsibility roles: Prime, Lead, and Worker.
Prime's Architect function selects the scope and acceptance criteria; its
Inspector function checks the candidate and evidence. Both use High capability,
with the same or different concrete models. Lead coordinates the gate, hires
specialist Workers, reviews their work, and prepares validated slices. A Worker
performs one bounded task and may publish only its own task candidate
branch; it gains no integration or gate authority. Every mutating task
produces an exact candidate from a known gate revision; Lead integrates that
candidate into the gate, Prime integrates the accepted gate into the default
branch, and lower-level resources are garbage-collected only after
reachability is proven and durable records no longer depend on them.

Model tiers are High, Middle, and Light. Effort is expressed as a percentage
and mapped to the selected provider/model's supported control. Capability,
effort, specialty, and authority are distinct. Preserve explicit owner bindings.
The canonical definitions and overridable defaults live in
[workflow/WORKFLOW.md](workflow/WORKFLOW.md), generated from
[templates/workflow.tpl.md](templates/workflow.tpl.md). Optional reusable Lead
and specialist Worker profiles follow
[templates/sub-agent.tpl.md](templates/sub-agent.tpl.md); no fixed roster is
required. Current hires belong in task briefs and STATE, never the package
manifest or a project's MAP.

Lead keeps a ready pool when independent work exists, provides bounded briefs
and relevant evidence, and owns integration and sensitive invariant review.
Changed material code invariants require failing tests before implementation;
documentation and reversible low-impact changes use proportionate checks.
Workers preserve the supplied checks. Records identify actual validation and
changed or verified SPARC contracts without unnecessary truth edits.

[SliceRecordsCheck](agents/hooks/SliceRecordsCheck.md) checks slice records.
[GateClose](agents/hooks/GateClose.md) requires every acceptance result for the
candidate revision before a separate authorized merge.
[StallCover](agents/hooks/StallCover.md) keeps recovery bounded by selected
scope and existing authority. Prime and Lead heartbeat prompts are portable
records; actual host schedules and enforcement require an installed, verified
binding. Markdown alone does not activate automation.

The authority roles stay Prime (gate), Lead (slice), and Worker (task) in any
deployment. Architect, Inspector, Coordinator, Watchdog, and Executor are
operational functions, not roles; model identity, capability tier, role,
function, and harness are separate. A `single` harness topology keeps the Lead
layer, with Lead also acting as Watchdog for its Workers. A `multi` topology
places Prime and Lead in different harnesses without resetting or widening
inherited boundaries. Wakes are event-first with heartbeat fallback: Workers
report to Lead, and Lead wakes Prime only for `escalation` or an explicit
`ready` candidate recorded first in STATE's Gate Handoff. Message delivery is
not the source of truth. Lead is the only writer of that handoff, and each
published `gate_id` + `seq` revision is immutable. Prime records decisions in
the artifact that owns the affected authority, through record-only commits
with the canonical `PACT-Answers:` trailer, and accepts an exact `candidate`;
an accepted gate is closed exactly when its answer commit is reachable from
`default_branch`. The optional role-less
[PrimeWatch](agents/hooks/PrimeWatch.md) observer only observes, classifies,
and wakes Prime once per handoff or incident key. Capability is selected for
the assignment and authority by the role/function contract; tier fields are
routing hints, so Lead, Worker, and Watchdog work may use any adequate tier.
An optional `requires` names an assignment's minimum environment prerequisites; it
is separate from tiers and authority and grants nothing. Host adapters may
enforce the `boundary_contract` natively, narrowing but never widening PACT
authority. Session and evidence references may be opaque host or remote
pointers. PACT defines no transport, authentication, sandbox, artifact, or
provider schema; those stay with adapters and harnesses.


## Runtime Independence

PACT remains usable by humans and agents with Markdown files and Git alone.
An external implementation may enforce these rules, but no runtime, database,
service, provider, operating system or model harness is required by PACT.
PACT may govern development of such a project; that project's architecture
is its project truth, never PACT specification truth.

## Mechanical Interpretation

These rules make existing records comparable; they do not replace prose with
a database. Stable decision references used by the tracked
[source conformance corpus](https://github.com/Garden-X/pact/tree/main/conformance) identify the rules below and
WORKFLOW's Effective PACT authority. The corpus is a specification-maintenance
asset, not a required tool for manually following PACT.

### Record grammar (PACT-RECORD)

Mechanical consumers read an identified committed revision and report that
revision with their verdict. Uncommitted working notes cannot silently replace
its authority. An explicitly evidenced current owner instruction may authorize
work under the authority order; preserve that instruction in the responsible
record before publishing a decision that depends on it. Git author names alone
are not proof of a role or owner instruction.

META remains unique `key: value` scalar lines under the exact `## META`
heading. Consumed keys must occur once; duplicate consumed keys are invalid,
even with identical values. Heading-like text inside code fences is not a
section. Historical headings do not replace the exact current section.

New mechanical blocks use a fenced info string `pact:<type>`; each nonblank
line is `key: <single-line JSON value>` using JSON string/number/boolean/null,
array or object syntax. Keys match `[a-z][a-z0-9_]*`; duplicate keys at any
consumed object level are invalid. JSON numbers consumed as integers must be
exact integers in the field's range; no coercion of strings to booleans/numbers.
JSON whitespace is only space, tab, carriage return and line feed; other Unicode
space characters are not JSON whitespace. Handoff `seq` has the portable range
1 through 9007199254740991 inclusive, serialized without a leading zero in its
answer key. This range is a protocol limit, independent of implementation types.
Input is UTF-8; CRLF and LF are equivalent. No YAML tags, anchors, aliases,
implicit values or multiple documents exist. Unknown fields remain preserved
but confer no permissions. More than one block for a singleton section is
invalid. A task block is scoped to its task entry, not the entire file.

Only these mechanical fields require structure, when their consuming rule is
used; absent optional fields remain absent, not invented defaults:

| Location / type | Consumed fields | Rule |
|---|---|---|
| META | status, active_task, generated_from, generated_from_version; gate_id in selected draft | state combinations, mutex, template reconciliation, selected gate |
| workflow declaration / `pact:workflow` | default_branch, gate_branch_pattern, task_branch_pattern, authority_remote, file_guard | role/ref/path checks |
| `pact:task` | id, role, actor, parent, lead, task_phase, ready, requires, reservations, task_base, task_branch, task_candidate, trace/source pointers, explicit model_tier/model_binding/effort/effective_effort | dispatch, exact binding transfer/resume, reservations, candidate ancestry |
| `pact:gate-handoff` | gate_id, seq, signal, candidate, branch, lead, recorded_at | current publication, immutability, acceptance |
| `pact:acceptance` | decision, candidate, evidence | answer and delivery checks |
| FILE-GUARD META / Entries | mode, path pattern, operations | guard enforcement |

Model/effort bindings, resource limits and hook cadences retain their existing
typed workflow contracts; this table does not turn them into authority grants.
A task block may coexist with existing labeled typed model/effort declarations;
those retain their workflow grammar and must be unique across both surfaces.
Briefs, all six boundary_contract fields, design decisions, validation and
handoff explanations, shapes, ideas, souls and context remain prose. A
mechanical reader may require their presence or compare transfer text, but
must not interpret prose into permission. It consumes the responsible authority's
evidenced resolution for the queried operation in the existing owning
task/boundary decision record. Without that interpretation both mechanical
readers given the same facts/query return `unresolved`; obtain and preserve the
resolution before the affected action. This adds no grant ledger or structured
reasoning requirement.

Compatibility: legacy META, declared `txt` workflow fields, indented task and
handoff `key: value` mappings and labeled acceptance entries remain readable.
Read only the exact owning section/entry; indentation identifies nesting and
lists. In a legacy Active Task section, each same-root-indentation `id:` starts
a separate task object; task IDs must be unique. Repeated consumed keys within
one object remain invalid. Bare booleans are only `true`/`false`, integer fields use decimal digits,
`none` denotes absent coordinates; legacy `null` is accepted for optional
source pointers, never as affirmative validation/authority evidence. Scalar
prose stays opaque text.
Duplicate consumed keys, ambiguous nesting, contradictory blocks or an unknown
construct affecting a consumed field must not be guessed: invalid syntax is
`invalid`; unsupported or insufficient interpretation is `unresolved`.
An unknown template version makes only decisions dependent on its unknown
contract unresolved; it does not erase established role/owner authority.
Never rewrite a published handoff or acceptance decision to modernize syntax.

### Repository paths and operations (PACT-PATH)

A repository path uses `/` separators, one optional leading `/` meaning the
repository root, and nonempty segments. Comparison is case-sensitive Unicode
scalar comparison with no case folding or Unicode normalization. Backslashes,
`.`/`..` segments, drive/URI prefixes, NUL and empty interior segments are
invalid, as are ASCII control characters U+0000 through U+001F and U+007F.
A literal filename containing pattern metacharacters needs an exact
path supplied as an operation target; it cannot be represented by a policy
pattern that would reinterpret those characters.

Policy patterns are root-anchored. `*` matches zero or more characters within
one segment; `**` is a whole segment matching zero or more segments. The
characters `?`, `[`, `]`, `{`, `}` and backslash are invalid in policy patterns;
no bracket, brace or escape syntax exists. `!` is an ordinary literal
character, never a negation operator.
A trailing `/` means `/**`;
a literal path known to be a directory in the selected revision also means
that subtree. Thus `src/**`, `/src/**` and `src/` have the same scope.
A nonexistent literal `src` remains an exact file path: use `src/` to reserve
a future directory. Matching applies to potential future paths, not only files
currently present. Two reservations overlap when their pattern languages have
any common permitted path, including future creates. Read-only reservations
do not claim writes; active write reservations must be pairwise disjoint.

Reservation operations are `read`, `modify`, `create`, `delete`, one operation
per entry; entries with the same path and different operations may be combined
as a set. `modify` requires an existing path, `create` an absent path, and
`delete` removes an existing path. Reads do not imply writes; `modify` does not
imply creation/deletion. Legacy `write` means `modify` plus `create`, never
`delete`; a bare legacy path with no operation is unresolved until reviewed.
Renames/moves consume `delete` on the source and `create` on an absent
destination or `modify` on an existing destination, regardless of Git's rename
similarity detection. A symlink path does not grant authority to its target.
Git metadata/ref operations are checked as ref operations, never authorized
through a repository path reservation.

For FILE-GUARD, union operations from all matching entries, then apply the
guard mode and inherited restrictions. `aggregator` annotates a thin entry
point; it grants no mutation operation. In strict mode unlisted paths are
read-only, but explicit inherited read restrictions still apply. A guard
cannot enlarge role/task authority. A scoped owner override needs explicit
evidence of the affected guard restriction and operation; ordinary task
approval does not disable the guard or transfer a role.

### Git coordinates and remote evidence (PACT-GIT)

`default_branch` and expanded gate/task branches name branch names under
`refs/heads/`, not tags, revision expressions or remote-tracking names. They
must be valid Git branch names; the configured patterns expand their declared
gate/task placeholders without guessing. Candidates and task_base identify
full lowercase hexadecimal immutable Git commit object IDs in that repository's object format, not
moving refs or abbreviated hashes. The relevant commit must be available for
ancestry/path checks; unavailable objects make the check unresolved.

`authority_remote` identifies the project's configured Git remote (default
`origin`, explicitly overridable; legacy omission uses that declared default).
An absent/ambiguous configured remote is unresolved.
The required remote coordinate is `(remote, refs/heads/<expanded-branch>)`.
A local `refs/remotes/...` is an observation/cache only: its presence, absence
or age proves neither current remote existence nor current reachability.

Before a remote reachability decision, explicitly resolve that exact remote
ref and obtain its commit and the history needed for the query. An
implementation may fetch it into a private ref/object set; it must not depend
on clone-wide fetch refspecs creating a tracking ref. Record the observed
remote/ref/object ID. A confirmed absent remote ref yields false reachability;
unavailable remote access or insufficient history yields `unresolved`, never
false or permission to collect resources. Positive ancestry is proven by a
parent path; negative ancestry requires complete relevant history. Fetch or
deepen that exact ref as needed. The semantics are identical for full, shallow,
single-branch, worktree and CI clones. No specific fetch command is mandated.

Changed paths compare trees, treating every deleted and added endpoint
separately, including renames. Integration preserves exact candidate ancestry;
copied content from squash/cherry-pick does not prove candidate integration.
Agents never force-push shared refs. A non-fast-forward update is denied;
cleanup deletion is separate and requires the existing reachability/record
conditions. Before delivery or cleanup, re-observe relevant remote tips and
re-evaluate if they moved; stale observations never authorize overwrites.

### Stored and derived facts (PACT-FACT)

Store selected scope, assignments, reservations, exact candidate coordinates,
explicit handoff publication, decisions and validation evidence in their
existing owning PACT records. Do not add a ledger or stored boolean for:

- candidate integrated: exact candidate is reachable from the observed remote
  gate branch;
- answer delivered / gate closed: the valid accepted answer commit is reachable
  from the observed remote default branch; validate its delivery conditions at
  delivery, not against unrelated later default-branch commits or later gates.
  Subsequent normal commits do not retroactively unclose a delivered gate;
- ready handoff unanswered: the newest valid explicit ready publication has no
  valid answer commit for its key.

Each derived fact has true/false/unresolved results as its required evidence
permits. `ready` is an authored Lead declaration subject to checks, never
derived from task emptiness or time. A verdict records its input revision and
remote observation, not another canonical state file.

## Shared Keep-Alive Registry

Platform audit: repository-path rules do not apply to external host paths.
The classifications below preserve useful examples without making a host a
PACT dependency.

| Existing occurrence | Classification | Portable obligation |
|---|---|---|
| `C:\\...` registry/SPARC examples, PowerShell profile functions | platform-specific example | Resolve the actual project's binding; preserve its launcher semantics. |
| `ParseInput` in keep-alive example | platform-specific example | Validate edited launchers with their declared language parser. |
| `w32tm`, `sntp`, HTTPS clock examples | platform-specific examples | Verify UTC read-only; report skew/unavailability. |
| sibling KEEP-ALIVE location | portable default | Explicit existing bindings/pointers take priority; do not invent a fixed host location. |
| heartbeat cadences/resource defaults | portable overridable defaults | Preserve actual owner settings; elapsed time never transfers authority. |
| Git ancestry, ignore files and exact remote refs | normative PACT semantics | Prove revision identity/reachability independent of clone shape or shell. |

An installed project without service work may select `keep_alive_registry: none`;
the protocol does not require service infrastructure or a particular parent
directory arrangement.

[templates/keep-alive.tpl.md](templates/keep-alive.tpl.md) governs a host-local
`KEEP-ALIVE.md`, generated one directory above the working project. Sibling
projects share this registry for service ports, startup dependencies, aliases,
raw commands, and profile functions. Nested projects/worktrees may bind to the
existing shared registry or a parent-level pointer; do not split one host's
port pool into independently maintained project files.

This is the explicit external operational target of a PACT template. The
template stays inside `/ai/pact/templates`; the live registry and pointers
stay locally excluded from Git, outside product-truth files. Their presence
does not authorize changes to owner-running services.

## PACT Template Discipline

PACT templates are maintenance templates. They keep PACT files consistent when
developers ask for hooks, workflow changes, agent changes, worker files, soul
files, nickname changes, cache-run manifests, or state model changes.

PACT templates are immutable for agents. Agents operate on generated target
files and templated cache artifacts, not on template files themselves.

PACT templates follow this structure:

```txt
META
WHAT
FOR
RULES
EXAMPLE
```

`META` identifies the template.

`WHAT` describes the kind of PACT maintenance file.

`FOR` maps the template to the target path and use case.

`RULES` defines required and forbidden content.

`EXAMPLE` shows a compact valid target file or fragment.

## Target META Blocks

These requirements govern installed PACT maintenance targets. An external
host operational registry such as `KEEP-ALIVE.md` is not an installed PACT
target: its own template defines its metadata, without requiring PACT
`layer`, `status`, or `content_status` fields. Template-origin tracking does
not turn host configuration into project truth or PACT execution state.

Generated PACT target files should start with a Markdown title followed by a
`## META` block.

Required META fields for all PACT target files:

- `name`;
- `canonical_location`;
- `layer`;
- `status`.

Required META fields for seed target files and recommended fields for any
target that needs template-origin tracking:

- `generated_from`;
- `generated_from_version`;
- `content_status`.

Optional META fields may be added when the target needs them. Current optional
fields include:

- `active_task` for `STATE.md`;
- `purpose` for full generated files or template examples.

Generated target META fields keep `updated` as the final field.

Template files use their own META schema:

- `name`;
- `type`;
- `for`;
- `updated`;
- `version`.

Template META fields use this order:

```txt
name
type
...
for
updated
version
```

The final three fields are always `for`, `updated`, and `version` in that
order. Additional template metadata, when needed, belongs between `type` and
`for`.

Template `version` identifies the template contract. Increment it when a
template changes target rules, required fields, lifecycle behavior, or examples
in a way that may change generated target files. Pure typo or formatting fixes
may keep the same version.

`updated` is the human-readable freshness signal for maintained PACT Markdown
files. Use this format:

```txt
updated: YYYY-MM-DD HH:mm:ss UTC+00:00
```

Refresh `updated` when a meaningful Markdown content change is made. Do not
refresh it for mirror-only, sync-only, or file metadata changes.

Use only `UTC+00:00`. Do not write local timezone names, IANA timezone names,
city names, or other location-bearing timezone labels into package metadata.

Stamps must reflect true UTC, not an assumed-correct local clock. Machines in
one project can drift (dual-boot RTC skew, wrong timezone, unsynced hosts).
Before writing date-bearing stamps or filenames, verify the local clock
against a trusted network time source at least once per session. On skew
beyond tolerance, stamp from the verified source and report the skew to the
owner; the system clock itself is owner territory. When verification is
impossible, the affected entry must say so instead of silently trusting the
clock. The canonical procedure is the `Time-Normalization.md` skill (see
Skill Classes).

Version fields remain compatibility and template-drift markers. They are
secondary to `updated` when a human needs to know which file was touched most
recently.

## Hooks

Hooks live in:

```txt
/ai/pact/agents/hooks
```

A hook is a named workflow extension point. It may describe a trigger, inputs,
expected action, output, and failure behavior.

Hooks are PACT maintenance files. They do not define project truth.

Hooks are registered in [workflow/WORKFLOW.md](workflow/WORKFLOW.md).

Hooks have two classes: `pact_hook`, a Markdown workflow extension point owned
by PACT, and `host_hook`, a hook owned by the agent host, IDE, or runtime.
Host hooks are governed by the host and are registered in `WORKFLOW.md` for
visibility only. The Execution Hierarchy heartbeats and the cross-harness
`PrimeWatch` observer are host hooks of this kind.
`SliceRecordsCheck` is the first shipped `pact_hook`; it runs before a slice is
pushed to the gate branch.

`hook.tpl.md` governs one individual hook file.

## File Guard

The file guard is an optional, opt-in allowed-operations ledger for the whole
project. It declares which files or path patterns agents may `read`, `modify`,
`create`, `delete`, or treat as an `aggregator` entry point, generalizing the
per-task file reservations in `STATE.md` into a standing write-discipline
surface.

Recommended path:

```txt
/ai/pact/workflow/FILE-GUARD.md
```

The guard is created from `file-guard.tpl.md` only when the owner asks for it
and `WORKFLOW.md` declares it in its `## File Guard` section. It is never
created automatically.

It declares one `mode`: `strict` (unlisted paths are read-only; a disallowed
write must not proceed), `warn` (writes proceed but violations are recorded in
the daily log), or `off` (inert).

Precedence is owner instruction, then the guard, then per-task `STATE.md`
reservations. The guard governs PACT write discipline only. It does not change
SPARC authority and must not block a project-truth update the owner has
authorized.

The skill log gate and file guard are defined in
[workflow/WORKFLOW.md](workflow/WORKFLOW.md).

`cache-run.tpl.md` governs `CACHE.md` manifests for individual cache runs.
`CACHE.md` files are templated cache artifacts, not installed generated PACT
target files, and follow the cache-run template's META shape.

## Skill Classes

PACT distinguishes two skill classes.

A `host_skill` is a skill owned by the agent host, IDE, or runtime, stored in
that host's own skill directory. Host skills live outside `/ai/pact` and are
not PACT files.

A `pact_skill` is a skill created by the owner, downloaded by the owner, or
extracted by PACT during maintenance work. PACT skills live under
`/ai/pact/agents/skills` and follow `skill.tpl.md`.

### Conventions Skill

Project engineering conventions, such as code-style rules, file-chunking
limits, aggregator-entry-point discipline, and docs-first sequencing, are
maintenance discipline, not project truth and not package-canonical agent
rules. They are recorded as a `pact_skill`.

The canonical pattern is a skill named `Code-Conventions.md` under
`/ai/pact/agents/skills`, following `skill.tpl.md`, and linked from the files
that rely on it, such as `TASKS.md` context or a worker file. A conventions
skill states discipline; it does not override `AGENTS.md`, `WORKFLOW.md`, or
SPARC project truth.

### Time-Normalization Skill

Verified-UTC stamping (see Target META Blocks) has a canonical `pact_skill`:
`Time-Normalization.md` under `/ai/pact/agents/skills`, following
`skill.tpl.md`. This specification package ships it as a seed. It defines the
verification sources, the per-session tolerance, the skew and no-network
behavior, and the annotation format. It governs timestamps in maintained
files only; it never changes system clocks and never rewrites historical
stamps.

## Skill Update Logging

Skill update logging is debug-only PACT maintenance observability. It records
skill update events: a reusable skill was created, updated, improved,
extracted, or deprecated. It never records ordinary skill use or ordinary task
execution.

The skill log is a PACT diagnostic artifact. It is not project truth, not
project documentation, and must not live in `/ai/docs`.

Recommended skill log path:

```txt
/ai/pact/agents/skills/SKILL-LOG.md
```

PACT may write skill update entries only when both gates are true:

1. The attached SPARC binding declares `runtime_mode: debug`. SPARC `01.04`
   and newer declare the runtime mode in `PLATFORM-LOGIC.md`. If the binding
   declares `production`, declares nothing, or cannot declare a runtime mode,
   the mode is `production`.
2. `WORKFLOW.md` declares the skill log artifact in its `## Skill Log`
   section.

If either gate is missing, unclear, or false, PACT must not write skill update
entries.

PACT must not create the skill log file automatically. It is created only when
`WORKFLOW.md` declares it and the first loggable event happens.

The skill update entry format and gate rule are defined in
[workflow/WORKFLOW.md](workflow/WORKFLOW.md).

## Adapters, Scripts, And Cache

Scripts live in:

```txt
/ai/pact/scripts
```

Adapters live in:

```txt
/ai/pact/adapters
```

Cache lives in:

```txt
/ai/pact/cache
```

Scripts and adapters support PACT. They do not govern SPARC project truth.

`/ai/pact/scripts/conformance/` holds the Conformance Check runner (see
[Conformance Check](#conformance-check)).

Scripts and adapters are freeform support artifacts unless a project defines a
local convention for them. There is no canonical `script.tpl.md` or
`adapter.tpl.md` in this package.

When a hook depends on a script or adapter, register the relationship in the
hook file and in [workflow/WORKFLOW.md](workflow/WORKFLOW.md).

Cache is disposable and must not contain irreplaceable decisions.

## Cache Lifecycle

Cache is temporary session memory for work on an addon, a new logic addition,
or another active maintenance task.

Cache is organized by task run, not by topic. Topic-oriented cache folders are
forbidden because they become uncontrolled alternate documentation. Topics
belong in SPARC-generated project-truth files or PACT target files after promotion.

Cache runs live under:

```txt
/ai/pact/cache/runs/YYYY-MM-DDTHH-MM-SSZ--slug/
```

Retained cache runs live under:

```txt
/ai/pact/cache/retained/YYYY-MM-DDTHH-MM-SSZ--slug/
```

Each cache run may contain a `CACHE.md` manifest plus run-local folders such
as:

```txt
CACHE.md
raw-data/
chunks/
summaries/
retrieval/
rag/
rlm/
validation/
artifacts/
promote/
tmp/
```

`CACHE.md` is the manifest, index, and pointer file for one cache run. It
does not replace the cache-run folders and should not contain all cached
material inline. Create `CACHE.md` from
[templates/cache-run.tpl.md](templates/cache-run.tpl.md).

`CACHE.md` must record the cache input basis: user prompts or owner
instructions, internet search queries and source pointers, task state, input
data, `/ai/raw` references when used, and other local file, dataset, project,
or repository references when they inform the task.

`raw-data/` inside a cache run is not `/ai/raw`. Cache `raw-data/` is
session-scoped and disposable. `/ai/raw` is the durable raw/evidence area
outside cache for source material that must survive cache cleanup, such as
cloned Git projects, whole projects selected for transformation, or datasets
for processing.

Cache must not contain accepted project truth, hidden memory, secrets,
credentials, permanent instructions, irreplaceable raw evidence, or durable
decisions. If material would be lost by deleting cache, it belongs somewhere
else before cleanup.

Cache session refresh, previous-cache comparison, promotion, retention, and
cleanup are workflow behavior and are defined in
[workflow/WORKFLOW.md](workflow/WORKFLOW.md).

Agents may use external reasoning, recursive decomposition, or sandbox
libraries as implementation support only when the license and owner policy
allow it. Their intermediate outputs are still cache. They do not become PACT
authority or SPARC project truth until promoted through the proper files.

## Conformance Check

PACT and SPARC are followed first; code is then measured against them. "I
checked it" is not evidence. The Conformance Check is the evidence: a runner
that reads the installed protocols, the SPARC live contracts and the code, and
reports per rule what matches and what does not.

### Order of work

1. Read PACT and the SPARC live contracts for the area being changed.
2. Write or update the responsible SPARC live contract, and the PACT plan
   (shape, `LOGIC-DRAFT.md`, `TASKS.md`) when the work needs one. Commit and
   push the documentation before the code.
3. Write the code.
4. Run the Conformance Check and attach its summary to the task's Done record,
   the gate handoff and any report to the owner.

An agent does not report work as verified, matched or "звірено" without a
Conformance Check run on the exact candidate.

### Runner

```txt
node ai/pact/scripts/conformance/pact-check.mjs [options]
```

The runner is a PACT script: plain Node.js 22 or newer, no dependencies, no
network unless asked. It implements the SPARC `Conformance` rules
(`SPARC-Cxx`, `SPARC-Xxx`), the PACT rules below and any project rules the
repository registers. Options:

| Option | Meaning |
|---|---|
| `--repo <path>` | repository to check (default: current directory) |
| `--with <path>` | add a sibling repository to the workspace (repeatable) |
| `--workspace <dir>` | add every folder in `<dir>` that has `ai/docs` |
| `--all` | also report repository rules for every sibling, not only `--repo` |
| `--rule <id>` | run only the named rule (repeatable) |
| `--sparc <path>`, `--pact <path>` | reference packages for version rules |
| `--range <base>..<head>` | change range for the docs-first rules |
| `--base <ref>` | change range = commits on `HEAD` that are not on `<ref>`, from their merge base (whole branch); exclusive with `--range` |
| `--baseline <file>` | known findings (default `ai/pact/context/conformance/BASELINE.json`) |
| `--update-baseline` | write current findings as the baseline (owner decision only) |
| `--json`, `--md <file>` | machine report; Markdown report for CI summaries |
| `--strict` | warnings also fail the run |

Workspace rules report only findings that involve the checked repository,
unless `--all` is given. The SPARC and PACT repositories found in the
workspace are used as reference packages, not checked as projects.

Exit code `0` means no new failure; `1` means at least one new failure; `2`
means the runner could not run.

### PACT rules

| ID | Rule | Verdict when broken |
|---|---|---|
| PACT-C01 | The installed PACT package `Version` equals the reference PACT package. | warn |
| PACT-C02 | The repository's agent entry file (`AGENTS.md` or `CLAUDE.md`) binds agents to `/ai/pact/agents/AGENTS.md` and to `/ai/sparc/SPARC.md`. | fail |
| PACT-C03 | `STATE.md`, `TASKS.md` and `LOGIC-DRAFT.md` exist under `/ai/pact/context/state/`. | warn |
| PACT-C04 | Docs first. In a checked change range, a change to files outside `/ai/` comes with a change to the SPARC docs root or to PACT plan files (`/ai/pact/context/`) in the same range. A commit may carry the trailer `Docs-Exempt: <reason>`; the report lists every exemption. | fail |
| PACT-C05 | Docs before code. In a checked change range, the first commit that touches documentation is not later than the first commit that touches code. | warn |

### Known findings (baseline)

A repository adopting the check usually starts with existing gaps. The
baseline file lists them by rule and finding key, so the check blocks new
failures without hiding old ones:

- the report always lists every finding and marks baseline ones as known;
- a finding that disappears is reported as fixed and leaves the baseline at
  the next owner-approved update;
- an agent never adds a finding to the baseline to make a run pass; only an
  owner instruction does, and the commit message cites it.

### Gate and CI

Each repository runs the check on every push and pull request
(`.github/workflows/pact-check.yml`). PACT-C04 and PACT-C05 read the whole
change, never one push of it:

- a pull request is checked with its range `base..head`;
- a push to any branch other than the default branch is checked with
  `--base origin/<default>`, the whole branch from its merge base, so a
  docs-only push followed by a code-only push passes, and a branch's first
  push is checked too;
- a push to the default branch is checked with `before..sha`, the commits
  that landed.

If the base or merge base cannot be read, PACT-C04 and PACT-C05 are skipped,
never passed. Cross-repository rules run when the
sibling repositories are reachable; otherwise they are reported as skipped,
never as passed. A gate does not close with a new failure.

Results are disposable evidence. They are not written into `/ai/docs`.

## Forbidden Mixing

Do not place PACT files in `/ai/docs`.

Do not place SPARC-generated project truth in `/ai/pact`.

Do not place raw source material in `/ai/docs` or `/ai/pact`.

Do not treat cache as source of truth.

Do not place application runtime data in `/ai`. Data an app generates at
runtime stays in application territory. PACT may coordinate work on it and
SPARC contracts its shape and lifecycle, but the generated files are not PACT
state, cache, raw evidence, or project truth.
