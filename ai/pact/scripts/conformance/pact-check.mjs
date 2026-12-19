#!/usr/bin/env node
// PACT Conformance Check. Rules: PACT.md "Conformance Check", SPARC.md "Conformance".
import fs from 'node:fs';
import path from 'node:path';
import { buildWorkspace } from './lib/workspace.mjs';
import { git } from './lib/util.mjs';
import { coreRules, loadProjectRules, runRules, readBaseline, applyBaseline, writeBaseline } from './lib/engine.mjs';
import { textReport, mdReport, jsonReport, summary } from './lib/report.mjs';

const USAGE = `usage: node ai/pact/scripts/conformance/pact-check.mjs [options]
  --repo <path>          repository to check (default: current directory)
  --with <path>          add a sibling repository (repeatable)
  --workspace <dir>      add every folder in <dir> that has ai/docs (repeatable)
  --all                  report repository rules for every workspace repository
  --sparc <path>         reference SPARC package (folder with SPARC.md)
  --pact <path>          reference PACT package (folder with ai/pact/PACT.md)
  --range <base>..<head> change range for the docs-first rules
  --base <ref>           change range = commits on HEAD not on <ref>, from the
                         merge base (whole branch); exclusive with --range
  --rule <id>            run only this rule (repeatable)
  --baseline <file>      known findings (default ai/pact/context/conformance/BASELINE.json)
  --update-baseline      write current findings as the baseline (owner decision only)
  --note <text>          note stored with --update-baseline
  --json                 JSON report on stdout
  --md <file>            also write a Markdown report (appends; for CI summaries)
  --strict               warnings also fail the run`;

function parse(argv) {
  const o = { repo: process.cwd(), with: [], workspace: [], rule: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined) throw new Error(`${a} needs a value`); return v; };
    switch (a) {
      case '--repo': o.repo = val(); break;
      case '--with': o.with.push(val()); break;
      case '--workspace': o.workspace.push(val()); break;
      case '--all': o.all = true; break;
      case '--sparc': o.sparcRef = val(); break;
      case '--pact': o.pactRef = val(); break;
      case '--range': o.range = val(); break;
      case '--base': o.base = val(); break;
      case '--rule': o.rule.push(val()); break;
      case '--baseline': o.baseline = val(); break;
      case '--update-baseline': o.updateBaseline = true; break;
      case '--note': o.note = val(); break;
      case '--json': o.json = true; break;
      case '--md': o.md = val(); break;
      case '--strict': o.strict = true; break;
      case '-h': case '--help': o.help = true; break;
      default: throw new Error(`unknown option ${a}`);
    }
  }
  return o;
}

async function main() {
  let opts;
  try { opts = parse(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n' + USAGE); return 2; }
  if (opts.help) { console.log(USAGE); return 0; }
  if (opts.base && opts.range) { console.error('--base and --range are exclusive\n' + USAGE); return 2; }
  if (!fs.existsSync(opts.repo)) { console.error(`no such repository: ${opts.repo}`); return 2; }
  const ws = buildWorkspace({ repoPath: opts.repo, withPaths: opts.with, workspaceDirs: opts.workspace });
  if (opts.base) {
    // whole branch: from the merge base with <ref> to HEAD (PACT.md "Gate and CI")
    try {
      const head = git(ws.main.root, ['rev-parse', 'HEAD']).trim();
      const mb = git(ws.main.root, ['merge-base', opts.base, head]).trim();
      opts.range = `${mb}..${head}`;
    } catch { opts.rangeSkip = `no merge base with ${opts.base} is readable here`; }
  }
  // reference packages default to the workspace copies of Garden-X/sparc and Garden-X/pact
  for (const [k, name, probe] of [['sparcRef', 'sparc', 'SPARC.md'], ['pactRef', 'pact', 'ai/pact/PACT.md']]) {
    if (opts[k]) continue;
    const cands = [...ws.repos.map((x) => x.root), ...opts.workspace.map((d) => path.join(d, name)), ...opts.with];
    const hit = cands.find((root) => path.basename(path.resolve(root)).toLowerCase() === name && fs.existsSync(path.join(root, probe)));
    if (hit) opts[k] = path.resolve(hit);
  }
  // the protocol repositories are references, not checked projects
  ws.repos = ws.repos.filter((r) => r === ws.main || !['sparc', 'pact'].includes(r.name.toLowerCase()));
  const proj = await loadProjectRules(ws);
  let rules = [...coreRules(), ...proj.rules];
  if (opts.rule.length) rules = rules.filter((r) => opts.rule.includes(r.id));
  const results = await runRules(ws, opts, rules);
  for (const e of proj.errors) results.push({ id: 'RULES', title: `project rule failed to load: ${e}`, findings: [], notes: [], error: e, skipped: null });
  const bfile = path.resolve(ws.main.root, opts.baseline || 'ai/pact/context/conformance/BASELINE.json');
  let baseline;
  try { baseline = readBaseline(bfile); } catch (e) { console.error(e.message); return 2; }
  const fixed = applyBaseline(results, baseline);
  if (opts.updateBaseline) {
    const n = writeBaseline(bfile, results, opts.note);
    console.error(`baseline written: ${path.relative(ws.main.root, bfile)} (${n} findings)`);
  }
  if (opts.json) console.log(jsonReport(ws, opts, results, fixed));
  else console.log(textReport(ws, opts, results, fixed));
  if (opts.md) fs.appendFileSync(opts.md, mdReport(ws, opts, results, fixed));
  const s = summary(results, fixed);
  if (opts.updateBaseline) return 0;
  return s.newFails || (opts.strict && s.newWarns) ? 1 : 0;
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(`runner error: ${e.stack || e}`); process.exitCode = 2; });
