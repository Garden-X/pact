// SPARC 01.07 Conformance: cross-repository rules SPARC-X01..X04.
import path from 'node:path';
import { DOCS_ROOT, readIf, cmpVersion, packageVersion } from './util.mjs';
import { meta } from './md.mjs';
import { loadSchema, isBindingCopy, findRepo } from './workspace.mjs';

function platformMeta(repo) {
  const rel = `${DOCS_ROOT}/PLATFORM-LOGIC.md`;
  const t = readIf(path.join(repo.root, rel));
  return t == null ? null : { rel, m: meta(t) || {} };
}

/** Canonical copy of an app in the workspace: the one that is not a binding. */
export function appIndex(ws) {
  const idx = new Map();
  for (const repo of ws.repos) for (const app of repo.apps) {
    if (!idx.has(app.name)) idx.set(app.name, []);
    idx.get(app.name).push({ repo, app, binding: isBindingCopy(repo, app) });
  }
  return idx;
}

export const crossRules = [
  {
    id: 'SPARC-X01', title: 'Platform bindings are aligned to their upstream', scope: 'workspace',
    run({ ws, fail, warn, skip, note }) {
      let checked = 0;
      for (const repo of ws.repos) {
        const pm = platformMeta(repo);
        if (!pm || !/binding/i.test(pm.m.kind?.value || '')) continue;
        const up = pm.m.upstream?.value; const upv = pm.m.upstream_version?.value;
        if (!up || !upv) { fail({ repo: repo.slug, file: pm.rel, msg: 'binding file without `upstream` and `upstream_version`', key: 'binding-meta' }); continue; }
        const [owner, name, ...rest] = up.split('/');
        const upRepo = findRepo(ws, `${owner}/${name}`);
        if (!upRepo) { note(`${repo.name}: upstream ${owner}/${name} is not in the workspace`); continue; }
        const upFile = rest.join('/') || `${DOCS_ROOT}/PLATFORM-LOGIC.md`;
        const ut = readIf(path.join(upRepo.root, upFile));
        const uv = ut && (meta(ut) || {}).version?.value;
        if (!uv) { fail({ repo: repo.slug, file: pm.rel, msg: `upstream ${up} has no META version`, key: 'upstream-version' }); continue; }
        checked++;
        const c = cmpVersion(upv, uv);
        if (c < 0) warn({ repo: repo.slug, file: pm.rel, line: pm.m.upstream_version.line, msg: `aligned to upstream ${upv}, upstream is now ${uv}`, key: 'behind' });
        else if (c > 0 || Number.isNaN(c)) fail({ repo: repo.slug, file: pm.rel, msg: `upstream_version ${upv} does not exist upstream (upstream is ${uv})`, key: 'ahead' });
      }
      if (!checked && ws.repos.length < 2) return skip('only one repository in the workspace');
    },
  },
  {
    id: 'SPARC-X02', title: 'Each app has one canonical documentation set', scope: 'workspace',
    run({ ws, fail, skip }) {
      if (ws.repos.length < 2) return skip('only one repository in the workspace');
      for (const [name, copies] of appIndex(ws)) {
        if (copies.length < 2) continue;
        const canon = copies.filter((c) => !c.binding);
        if (canon.length > 1) fail({ repo: canon.map((c) => c.repo.slug).join(' + '), file: `${DOCS_ROOT}/${name}/map/MAP.md`, msg: `app "${name}" is documented as canonical in ${canon.length} repositories (${canon.map((c) => c.repo.name).join(', ')}); all but one should declare \`kind: binding file\` or \`upstream\` in MAP META`, key: `app|${name}` });
      }
    },
  },
  {
    id: 'SPARC-X03', title: 'Cross-app schema references resolve', scope: 'workspace',
    run({ ws, fail, note }) {
      const idx = appIndex(ws);
      let outside = 0;
      for (const repo of ws.repos) for (const app of repo.apps) {
        const s = loadSchema(repo, app);
        if (!s.schema) continue;
        for (const [ename, ent] of Object.entries(s.schema.entities || {})) {
          for (const [fname, f] of Object.entries((ent && ent.fields) || {})) {
            const r = f && f.references;
            if (!r || !r.app) continue;
            const copies = idx.get(r.app);
            if (!copies) { outside++; continue; }
            const owner = copies.find((c) => !c.binding) || copies[0];
            const ts = loadSchema(owner.repo, owner.app);
            const target = ts.schema && (ts.schema.entities || {})[r.entity];
            if (!target) fail({ repo: repo.slug, file: s.rel, msg: `${app.name}.${ename}.${fname} references ${r.app}.${r.entity}, which ${r.app} SCHEMA.ts (${owner.repo.name}) does not define`, key: `${app.name}|${ename}.${fname}` });
            else if (r.field && !(target.fields || {})[r.field]) fail({ repo: repo.slug, file: s.rel, msg: `${app.name}.${ename}.${fname} references ${r.app}.${r.entity}.${r.field}, which does not exist`, key: `${app.name}|${ename}.${fname}|field` });
          }
        }
      }
      if (outside) note(`${outside} reference(s) to apps outside the workspace were not checked`);
    },
  },
  {
    id: 'SPARC-X04', title: 'Installed SPARC package matches the reference', scope: 'workspace',
    run({ ws, opts, warn, skip }) {
      const ref = opts.sparcRef && packageVersion(path.join(opts.sparcRef, 'SPARC.md'));
      if (!ref) return skip('no reference SPARC package (--sparc)');
      for (const repo of ws.repos) {
        const v = packageVersion(path.join(repo.root, 'ai/sparc/SPARC.md'));
        if (!v) { if (repo.hasDocs) warn({ repo: repo.slug, file: 'ai/sparc/SPARC.md', msg: 'SPARC package is not installed', key: 'missing' }); continue; }
        if (cmpVersion(v, ref) !== 0) warn({ repo: repo.slug, file: 'ai/sparc/SPARC.md', msg: `installed SPARC ${v}, reference is ${ref}`, key: 'version' });
      }
    },
  },
];
