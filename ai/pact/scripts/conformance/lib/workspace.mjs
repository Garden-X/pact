// Workspace model: repositories, their SPARC apps and lazily loaded schemas.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DOCS_ROOT, exists, isDir, listFiles, repoSlug, read } from './util.mjs';
import { meta } from './md.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP_PARTS = ['map', 'logic', 'schema', 'changes', 'design'];

export function loadRepo(root) {
  root = path.resolve(root);
  const slug = repoSlug(root);
  const files = listFiles(root);
  const docsAbs = path.join(root, DOCS_ROOT);
  const apps = [];
  if (isDir(docsAbs)) {
    for (const e of fs.readdirSync(docsAbs, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === 'others') continue;
      const dir = path.join(docsAbs, e.name);
      if (APP_PARTS.some((p) => isDir(path.join(dir, p)))) {
        apps.push({ name: e.name, dir: `${DOCS_ROOT}/${e.name}` });
      }
    }
  }
  apps.sort((a, b) => a.name.localeCompare(b.name));
  const repo = { root, slug, name: slug.split('/').pop(), files, fileSet: new Set(files), apps, hasDocs: isDir(docsAbs), _schemas: new Map() };
  for (const app of apps) app.repo = repo;
  return repo;
}

/** A repository-relative path exists (file or folder), tracked or on disk. */
export function repoHas(repo, rel) {
  rel = rel.replace(/^\.?\//, '').replace(/\/$/, '');
  if (!rel) return true;
  if (repo.fileSet.has(rel)) return true;
  return exists(path.join(repo.root, rel));
}

/** Evaluate `<app>/schema/SCHEMA.ts` in a child process; cached. */
export function loadSchema(repo, app) {
  const key = app.name;
  if (repo._schemas.has(key)) return repo._schemas.get(key);
  const rel = `${app.dir}/schema/SCHEMA.ts`;
  const abs = path.join(repo.root, rel);
  let res;
  if (!exists(abs)) res = { error: 'missing', rel };
  else {
    const text = read(abs);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pact-check-'));
    const copy = path.join(tmp, 'SCHEMA.mts');
    fs.writeFileSync(copy, text);
    try {
      const out = execFileSync(process.execPath, ['--no-warnings', '--experimental-strip-types', path.join(HERE, 'schema-load.mjs'), copy], { encoding: 'utf8', timeout: 20000, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });
      res = JSON.parse(out || '{"error":"no output"}');
    } catch (e) {
      res = { error: `could not evaluate: ${String(e.stderr || e.message).split('\n').find(Boolean) || 'unknown error'}` };
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
    res.text = text;
    res.rel = rel;
  }
  repo._schemas.set(key, res);
  return res;
}

/** MAP META declares this copy a binding of another repository's canonical docs. */
export function isBindingCopy(repo, app) {
  const p = path.join(repo.root, app.dir, 'map', 'MAP.md');
  if (!exists(p)) return false;
  const m = meta(read(p)) || {};
  return /binding/i.test(m.kind?.value || '') || !!m.upstream?.value;
}

export function buildWorkspace({ repoPath, withPaths = [], workspaceDirs = [] }) {
  const main = loadRepo(repoPath);
  const repos = [main];
  const seen = new Set([main.root]);
  const add = (p) => {
    const abs = path.resolve(p);
    if (seen.has(abs) || !isDir(abs)) return;
    if (!isDir(path.join(abs, DOCS_ROOT)) && !isDir(path.join(abs, 'ai'))) return;
    seen.add(abs);
    repos.push(loadRepo(abs));
  };
  for (const p of withPaths) add(p);
  for (const d of workspaceDirs) {
    if (!isDir(d)) continue;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) add(path.join(d, e.name));
  }
  return { main, repos };
}

/** Find a workspace repository by "Owner/name" or "name" (case-insensitive). */
export function findRepo(ws, id) {
  const low = id.toLowerCase();
  return ws.repos.find((r) => r.slug.toLowerCase() === low || r.name.toLowerCase() === low.split('/').pop());
}
