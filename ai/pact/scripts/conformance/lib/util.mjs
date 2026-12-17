// Shared helpers for the PACT Conformance Check. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const DOCS_ROOT = 'ai/docs';
export const STAMP_RE = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC\+00:00$/;

export function exists(p) { try { fs.statSync(p); return true; } catch { return false; } }
export function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }
export function read(p) { return fs.readFileSync(p, 'utf8'); }
export function readIf(p) { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } }
export function lines(text) { return text.split(/\r?\n/); }

export function git(root, args, opts = {}) {
  return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...opts });
}

/** Tracked files (git) or a plain walk when the folder is not a git checkout. */
export function listFiles(root) {
  try {
    return git(root, ['ls-files', '-z']).split('\0').filter(Boolean);
  } catch {
    const out = [];
    const walk = (rel) => {
      for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
        if (e.name === '.git' || e.name === 'node_modules') continue;
        const r = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) walk(r); else out.push(r);
      }
    };
    walk('');
    return out;
  }
}

/** Repository identity: "Owner/name" from origin, else the folder name. */
export function repoSlug(root) {
  try {
    const url = git(root, ['config', '--get', 'remote.origin.url']).trim();
    const m = url.match(/[:/]([^/:]+)\/([^/]+?)(?:\.git)?$/);
    if (m) return `${m[1]}/${m[2]}`;
  } catch { /* not git */ }
  return path.basename(path.resolve(root));
}

/** `glob` with * and ** to a RegExp over forward-slash paths. */
export function globRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') { re += '.*'; i++; if (glob[i + 1] === '/') i++; }
      else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

/** Compare dotted versions numerically ("01.07" vs "1.6", "3.30" vs "3.25"). */
export function cmpVersion(a, b) {
  const pa = String(a).trim().split('.').map((x) => parseInt(x, 10));
  const pb = String(b).trim().split('.').map((x) => parseInt(x, 10));
  if (pa.some(Number.isNaN) || pb.some(Number.isNaN)) return String(a).trim() === String(b).trim() ? 0 : NaN;
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return Math.sign(d);
  }
  return 0;
}

/** `> Version: X` line of a protocol entry file. */
export function packageVersion(file) {
  const t = readIf(file);
  if (t == null) return null;
  const m = t.match(/^>\s*Version:\s*(\S+)/m);
  return m ? m[1] : null;
}
