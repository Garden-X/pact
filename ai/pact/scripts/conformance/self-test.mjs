#!/usr/bin/env node
// Self-test: builds small fixture repositories and checks every rule's verdict.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(HERE, 'pact-check.mjs');
const STAMP = '2026-12-17 00:00:00 UTC+00:00';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pact-selftest-'));
let failed = 0; let passed = 0;

function write(root, files) {
  for (const [rel, text] of Object.entries(files)) {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
}
const sh = (root, ...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
function repo(name, files, origin) {
  const root = path.join(tmp, name);
  fs.mkdirSync(root, { recursive: true });
  sh(root, 'init', '-q');
  sh(root, 'config', 'user.email', 't@t'); sh(root, 'config', 'user.name', 't');
  if (origin) sh(root, 'remote', 'add', 'origin', `https://github.com/${origin}.git`);
  write(root, files);
  sh(root, 'add', '-A'); sh(root, 'commit', '-qm', 'init');
  return root;
}
function commit(root, files, msg) { write(root, files); sh(root, 'add', '-A'); sh(root, 'commit', '-qm', msg); return sh(root, 'rev-parse', 'HEAD').trim(); }

const md = (purpose, extraMeta = '') => `# Doc\n\n## META\n\n- updated: ${STAMP}\n- version: 1.0\n${extraMeta}\n## PURPOSE\n\n${purpose}\n\n## CURRENT\n\nok\n\n## GAPS\n\nnone\n`;
const schema = (app, fields = '{ id: { type: "string" } }', extra = '') => `export type SparcSchemaContract = any;\nexport const schema = {\n  meta: { updated: "${STAMP}", version: "1.0" },\n  purpose: "${app}",\n  entities: { Note: { fields: ${fields} } },\n  gaps: [],\n  ${extra}\n} as const satisfies SparcSchemaContract;\n`;
function app(name, opts = {}) {
  const d = `ai/docs/${name}`;
  return {
    [`${d}/map/MAP.md`]: md('map', opts.mapMeta || '').replace('## CURRENT\n\nok', '## CURRENT\n\nok\n' + (opts.mapExtra || '\n- `src/` code\n')),
    [`${d}/logic/LOGIC.md`]: md('logic'),
    [`${d}/schema/SCHEMA.ts`]: opts.schema || schema(name),
    [`${d}/changes/LOG.md`]: md('log').replace('## CURRENT\n\nok', '## CURRENT\n\n### 2026-12-17\n\n- started'),
    [`${d}/changes/daily/2026-12-17.log.md`]: '# Daily\n\n### Request: start\n\n- Actor: t\n- Time: 01:00:00\n- Changed: all\n',
    [`${d}/design/DESIGN.md`]: `---\nupdated: ${STAMP}\ntheme: light\n---\n# Design\n`,
  };
}
const base = (extra = {}) => ({
  'AGENTS.md': 'Read /ai/pact/agents/AGENTS.md and /ai/sparc/SPARC.md first.\n',
  'ai/sparc/SPARC.md': '# SPARC\n\n> Version: 01.07\n',
  'ai/pact/PACT.md': '# PACT\n\n> Version: 2.1\n',
  'ai/pact/context/state/STATE.md': 's', 'ai/pact/context/state/TASKS.md': 't', 'ai/pact/context/state/LOGIC-DRAFT.md': 'l',
  'ai/docs/PLATFORM-LOGIC.md': md('platform'),
  'src/index.js': 'export {}\n',
  ...extra,
});

// references
const sparcRef = repo('ref-sparc', { 'SPARC.md': '# SPARC\n\n> Version: 01.07\n' });
const pactRef = repo('ref-pact', { 'ai/pact/PACT.md': '# PACT\n\n> Version: 2.1\n' });

function run(root, args = []) {
  try {
    const out = execFileSync(process.execPath, [CLI, '--repo', root, '--sparc', sparcRef, '--pact', pactRef, '--json', '--baseline', path.join(root, '.none.json'), ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { code: 0, j: JSON.parse(out) };
  } catch (e) {
    if (e.status === 1) return { code: 1, j: JSON.parse(e.stdout) };
    throw new Error(`runner exit ${e.status}: ${e.stderr}`);
  }
}
function expect(label, res, rule, verdict) {
  const r = res.j.results.find((x) => x.id === rule);
  const got = r ? r.verdict : 'missing';
  if (got === verdict) passed++;
  else { failed++; console.log(`✗ ${label}: ${rule} expected ${verdict}, got ${got}${r && r.findings.length ? ' — ' + r.findings.map((f) => f.msg).join('; ') : ''}${r && r.error ? ' — ' + r.error : ''}${r && r.skipped ? ' — ' + r.skipped : ''}`); }
}

// 1. clean repository: every single-repository rule passes
const good = repo('good', base(app('notes')), 'T/good');
const g = run(good);
for (const id of ['SPARC-C01', 'SPARC-C02', 'SPARC-C03', 'SPARC-C04', 'SPARC-C05', 'SPARC-C06', 'SPARC-C07', 'SPARC-C08', 'SPARC-C09', 'SPARC-C10', 'SPARC-C11', 'PACT-C01', 'PACT-C02', 'PACT-C03', 'SPARC-X04']) expect('clean', g, id, 'pass');
expect('clean', g, 'PACT-C04', 'skip');
expect('clean', g, 'SPARC-X02', 'skip');
if (g.code !== 0) { failed++; console.log('✗ clean: exit code', g.code); } else passed++;

// 2. broken repository: each rule finds its problem
const bad = repo('bad', {
  'CLAUDE.md': 'nothing here\n',
  'ai/sparc/SPARC.md': '# SPARC\n\n> Version: 01.03\n',
  'ai/pact/PACT.md': '# PACT\n\n> Version: draft\n',
  'ai/docs/PLATFORM-LOGIC.md': '# Platform\n\n## META\n\n- updated: yesterday\n',
  'ai/docs/a/map/MAP.md': md('map').replace('## CURRENT\n\nok', '## CURRENT\n\n- `lib/missing/` gone\n') + 'x\n'.repeat(1001),
  'ai/docs/a/logic/LOGIC.md': md('logic'),
  'ai/docs/a/schema/SCHEMA.ts': `export const schema = { meta: { updated: "${STAMP}", version: "1" }, purpose: "a", entities: { N: { fields: { o: { type: "ref", ref: "Missing" } } } }, gaps: [], runtimeArtifacts: ["src/nowhere.ts"] } as const;\n`,
  'ai/docs/c/schema/SCHEMA.ts': `import x from "y";\nexport const schema = {};\n`,
  'ai/docs/a/changes/LOG.md': md('log').replace('## CURRENT\n\nok', '## CURRENT\n\nfree text'),
  'ai/docs/a/changes/daily/2026-12-17.x.log.md': '### Request: q\n\n- Actor: t\n',
  'docs/guide.md': '# guide\n',
  'lib/other.js': 'x',
}, 'T/bad');
const b = run(bad);
for (const [id, v] of [['SPARC-C01', 'fail'], ['SPARC-C02', 'fail'], ['SPARC-C03', 'fail'], ['SPARC-C05', 'fail'], ['SPARC-C06', 'fail'], ['SPARC-C07', 'warn'], ['SPARC-C08', 'fail'], ['SPARC-C09', 'warn'], ['SPARC-C10', 'warn'], ['SPARC-C11', 'warn'], ['PACT-C01', 'warn'], ['PACT-C02', 'fail'], ['PACT-C03', 'warn'], ['SPARC-X04', 'warn']]) expect('broken', b, id, v);
if (b.code !== 1) { failed++; console.log('✗ broken: exit code', b.code); } else passed++;

// 3. baseline: known findings do not fail; a new one does
const bl = path.join(tmp, 'bl.json');
execFileSync(process.execPath, [CLI, '--repo', bad, '--sparc', sparcRef, '--pact', pactRef, '--baseline', bl, '--update-baseline'], { stdio: 'ignore' });
const known = (() => { try { execFileSync(process.execPath, [CLI, '--repo', bad, '--sparc', sparcRef, '--pact', pactRef, '--baseline', bl], { stdio: 'ignore' }); return 0; } catch (e) { return e.status; } })();
if (known === 0) passed++; else { failed++; console.log('✗ baseline: known findings still fail, exit', known); }
commit(bad, { 'ai/docs/b/map/MAP.md': md('map') }, 'new app without contracts');
const again = (() => { try { execFileSync(process.execPath, [CLI, '--repo', bad, '--sparc', sparcRef, '--pact', pactRef, '--baseline', bl], { stdio: 'ignore' }); return 0; } catch (e) { return e.status; } })();
if (again === 1) passed++; else { failed++; console.log('✗ baseline: new failure not caught, exit', again); }

// 4. docs first (PACT-C04, PACT-C05)
const r0 = sh(good, 'rev-parse', 'HEAD').trim();
commit(good, { 'src/a.js': '1' }, 'code only');
const r1 = sh(good, 'rev-parse', 'HEAD').trim();
expect('code without docs', run(good, ['--range', `${r0}..${r1}`]), 'PACT-C04', 'fail');
commit(good, { 'ai/docs/notes/logic/LOGIC.md': md('logic 2') }, 'docs after');
const r2 = sh(good, 'rev-parse', 'HEAD').trim();
const late = run(good, ['--range', `${r0}..${r2}`]);
expect('docs after code', late, 'PACT-C04', 'pass');
expect('docs after code', late, 'PACT-C05', 'warn');
commit(good, { 'ai/docs/notes/logic/LOGIC.md': md('logic 3') }, 'docs first');
commit(good, { 'src/b.js': '2' }, 'code');
const r4 = sh(good, 'rev-parse', 'HEAD').trim();
const ok = run(good, ['--range', `${r2}..${r4}`]);
expect('docs first', ok, 'PACT-C04', 'pass'); expect('docs first', ok, 'PACT-C05', 'pass');
commit(good, { 'src/c.js': '3' }, 'hotfix\n\nDocs-Exempt: typo in a constant');
const r5 = sh(good, 'rev-parse', 'HEAD').trim();
expect('exempt', run(good, ['--range', `${r4}..${r5}`]), 'PACT-C04', 'pass');

// 4b. whole branch from the merge base (--base), the Forge order of 2026-12-19:
// a docs-only push then a code-only push on a working branch
const mainTip = sh(good, 'rev-parse', 'HEAD').trim();
sh(good, 'branch', '-q', 'trunk', mainTip);
sh(good, 'checkout', '-q', '-b', 'work');
const d1 = commit(good, { 'ai/pact/context/state/TASKS.md': 't2' }, 'docs push');
const c1 = commit(good, { '.github/workflows/x.yml': 'on: push\n' }, 'code push');
expect('per-push range (old CI)', run(good, ['--range', `${d1}..${c1}`]), 'PACT-C04', 'fail');
const wb = run(good, ['--base', 'trunk']);
expect('whole branch, docs then code', wb, 'PACT-C04', 'pass');
expect('whole branch, docs then code', wb, 'PACT-C05', 'pass');
if (wb.j.range === `${mainTip}..${c1}`) passed++; else { failed++; console.log('✗ --base: range is not merge-base..HEAD'); }
sh(good, 'checkout', '-q', '-b', 'late', 'trunk');
commit(good, { 'src/late.js': '1' }, 'code first');
commit(good, { 'ai/docs/notes/logic/LOGIC.md': md('logic late') }, 'docs later');
const lb = run(good, ['--base', 'trunk']);
expect('whole branch, code before docs', lb, 'PACT-C04', 'pass');
expect('whole branch, code before docs', lb, 'PACT-C05', 'warn');
sh(good, 'checkout', '-q', '-b', 'nodocs', 'trunk');
commit(good, { 'src/nodocs.js': '1' }, 'code only');
expect('whole branch, code without docs', run(good, ['--base', 'trunk']), 'PACT-C04', 'fail');
sh(good, 'checkout', '-q', '-b', 'merged', 'work');
sh(good, 'checkout', '-q', 'trunk'); commit(good, { 'src/trunk.js': '1' }, 'trunk code without docs (already checked on trunk)');
sh(good, 'checkout', '-q', 'merged'); sh(good, 'merge', '-q', '--no-edit', 'trunk');
expect('whole branch after merging trunk in', run(good, ['--base', 'trunk']), 'PACT-C04', 'pass');
expect('unknown base', run(good, ['--base', 'no-such-ref']), 'PACT-C04', 'skip');
const both = (() => { try { execFileSync(process.execPath, [CLI, '--repo', good, '--base', 'trunk', '--range', 'a..b'], { stdio: 'ignore' }); return 0; } catch (e) { return e.status; } })();
if (both === 2) passed++; else { failed++; console.log('✗ --base with --range: expected exit 2, got', both); }
sh(good, 'checkout', '-q', 'trunk');

// 5. cross-repository rules
const hub = repo('hub', base({ ...app('notes', { schema: schema('notes', '{ id: { type: "string" }, tag: { type: "string" } }') }), 'ai/docs/PLATFORM-LOGIC.md': md('platform').replace('version: 1.0', 'version: 3.31') }), 'T/hub');
const child = repo('child', base({
  'ai/docs/PLATFORM-LOGIC.md': md('binding', '- kind: binding file\n- upstream: T/hub\n- upstream_version: 3.25\n'),
  ...app('cards', { schema: schema('cards', '{ id: { type: "string" }, noteId: { type: "string", references: { app: "notes", entity: "Note", field: "id" } }, bad: { type: "string", references: { app: "notes", entity: "Gone" } } }') }),
  ...app('notes'),
}), 'T/child');
const x = run(child, ['--with', hub]);
expect('cross', x, 'SPARC-X01', 'warn');
expect('cross', x, 'SPARC-X02', 'fail');
expect('cross', x, 'SPARC-X03', 'fail');
const xs = run(child);
expect('cross without siblings', xs, 'SPARC-X03', 'fail'); // its own notes copy lacks Gone
expect('cross without siblings', xs, 'SPARC-X02', 'skip');

// 6. project rules
write(hub, { 'ai/pact/scripts/conformance/rules/hub.mjs': 'export default { id: "HUB-R01", title: "demo", scope: "repo", run({ repo, fail }) { if (!repo.fileSet.has("src/index.js")) fail({ file: "src/index.js", msg: "missing", key: "x" }); } };\n' });
expect('project rule', run(child, ['--with', hub]), 'HUB-R01', 'pass');

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`self-test: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
