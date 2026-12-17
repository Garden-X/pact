// Runs rules over a workspace, applies the baseline and builds the result.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { sparcRules } from './sparc.mjs';
import { crossRules } from './cross.mjs';
import { pactRules } from './pact.mjs';

export const RULES_DIR = 'ai/pact/scripts/conformance/rules';

/** Project rules from every repository of the workspace; first id wins. */
export async function loadProjectRules(ws) {
  const out = []; const seen = new Set(); const errors = [];
  for (const repo of ws.repos) {
    const dir = path.join(repo.root, RULES_DIR);
    let names = [];
    try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.mjs')).sort(); } catch { continue; }
    for (const n of names) {
      try {
        const mod = await import(pathToFileURL(path.join(dir, n)).href);
        const list = [].concat(mod.default || mod.rules || mod.rule || []);
        for (const r of list) {
          if (!r || !r.id || typeof r.run !== 'function') { errors.push(`${repo.name}/${RULES_DIR}/${n}: not a rule module`); continue; }
          if (seen.has(r.id)) continue;
          seen.add(r.id);
          out.push({ ...r, scope: r.scope || 'repo', origin: `${repo.name}/${RULES_DIR}/${n}`, project: true });
        }
      } catch (e) { errors.push(`${repo.name}/${RULES_DIR}/${n}: ${String(e.message).split('\n')[0]}`); }
    }
  }
  return { rules: out, errors };
}

export function coreRules() { return [...sparcRules, ...crossRules, ...pactRules]; }

function involves(f, slug) { return String(f.repo || '').split(' + ').includes(slug); }

/** Run every rule. Returns { results: [{rule, verdict, findings, notes, skipReason}] } */
export async function runRules(ws, opts, rules) {
  const results = [];
  for (const rule of rules) {
    const res = { id: rule.id, title: rule.title, scope: rule.scope, project: !!rule.project, origin: rule.origin, findings: [], notes: [], skipped: null, error: null };
    const repos = rule.scope === 'repo' ? (opts.all ? ws.repos : [ws.main]) : [null];
    for (const repo of repos) {
      let skipped = null;
      const push = (level) => (f) => { res.findings.push({ level, repo: f.repo || repo?.slug || ws.main.slug, file: f.file || '', line: f.line || null, msg: f.msg, key: f.key || `${f.file}|${f.msg}` }); };
      const ctx = { ws, repo, opts, fail: push('fail'), warn: push('warn'), skip: (why) => { skipped = why; }, note: (n) => res.notes.push(repo && opts.all ? `${repo.name}: ${n}` : n) };
      try { await rule.run(ctx); } catch (e) { res.error = `${repo ? repo.name + ': ' : ''}${String(e.stack || e.message).split('\n').slice(0, 2).join(' ')}`; }
      if (skipped) res.skipped = (res.skipped ? res.skipped + '; ' : '') + (repo && opts.all ? `${repo.name}: ${skipped}` : skipped);
    }
    if (!opts.all && rule.scope !== 'repo') res.findings = res.findings.filter((f) => involves(f, ws.main.slug));
    results.push(res);
  }
  return results;
}

export const fid = (ruleId, f) => `${ruleId}|${f.repo}|${f.key}`;

export function readBaseline(file) {
  try {
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { file, data: j, keys: new Set((j.findings || []).map((x) => x.id)) };
  } catch (e) {
    if (e.code === 'ENOENT') return { file, data: null, keys: new Set() };
    throw new Error(`baseline ${file} is not valid JSON: ${e.message}`);
  }
}

export function applyBaseline(results, baseline) {
  const seen = new Set();
  for (const r of results) for (const f of r.findings) {
    f.id = fid(r.id, f);
    f.known = baseline.keys.has(f.id);
    seen.add(f.id);
  }
  const fixed = [...baseline.keys].filter((k) => !seen.has(k));
  for (const r of results) {
    const fails = r.findings.filter((f) => f.level === 'fail');
    const warns = r.findings.filter((f) => f.level === 'warn');
    r.verdict = r.error ? 'error' : fails.length ? 'fail' : warns.length ? 'warn' : r.skipped ? 'skip' : 'pass';
    r.newFails = fails.filter((f) => !f.known).length;
    r.newWarns = warns.filter((f) => !f.known).length;
  }
  return fixed;
}

export function writeBaseline(file, results, note) {
  const findings = [];
  for (const r of results) for (const f of r.findings) findings.push({ id: f.id, level: f.level, msg: f.msg });
  findings.sort((a, b) => a.id.localeCompare(b.id));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().replace('T', ' ').replace(/\.\d+Z$/, ' UTC+00:00'), note: note || '', findings }, null, 2) + '\n');
  return findings.length;
}
