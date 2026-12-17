// SPARC 01.07 Conformance: single-repository rules SPARC-C01..C11.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DOCS_ROOT, STAMP_RE, exists, isDir, read, readIf, lines, globRe } from './util.mjs';
import { meta, frontMatter, headings, section, codeSpans } from './md.mjs';
import { loadSchema, repoHas } from './workspace.mjs';

const REQUIRED = ['map/MAP.md', 'logic/LOGIC.md', 'schema/SCHEMA.ts', 'changes/LOG.md', 'changes/daily', 'design/DESIGN.md'];
const FILE_EXT = /\.(md|mdx|ts|tsx|mts|cts|js|mjs|cjs|jsx|json|jsonl|kt|kts|java|rs|toml|ya?ml|sql|css|scss|html|svg|png|jpe?g|webp|gif|ico|sh|ps1|py|gradle|xml|pro|txt|lock|wgsl|glsl|vue|svelte|go|properties|env|example|csv|tsv|wasm|bin|gltf|glb|ini|cfg|conf|dockerfile|bat|cmd|zip|pdf)$/i;
const ENTRY_MD = /^(README|AGENTS|CLAUDE|LICENSE|NOTICE|CHANGELOG|THIRD-PARTY-NOTICES|CONTRIBUTING|SECURITY|CODE_OF_CONDUCT)(\.[\w-]+)?\.md$/i;
const NOT_INVENTORY = [/^ai\//, /(^|\/)node_modules\//, /(^|\/)(dist|build|out|target|\.next|coverage)\//, /(^|\/)(third_party|vendor)\//, /(^|\/)\.git\//, /(^|\/)(package-lock\.json|Cargo\.lock|pnpm-lock\.yaml|yarn\.lock|gradle-wrapper\.jar)$/];

const NOT_CURRENT_HEAD = /\b(GAPS|planned|plan|target|future|roadmap|excluded|ignored|not tracked|superseded|retired|legacy|removed|history|migration)\b/i;
const NOT_CURRENT_LINE = /\b(planned|target|not (yet )?(present|exist|created|mounted|built|tracked)|do(es)? not exist|not yet|no longer|superseded|retired|removed|deleted|excluded|ignored|legacy|formerly|previous(ly)?|after split|until (migrated|moved)|will be|to be (created|added|built))\b/i;
const ROUTE_LINE = /\b(routes?|routing|endpoints?|URL|URLs|path is|redirects?|aliases|GET|POST|PUT|PATCH|DELETE|proxies|landing|page at)\b/;
const _ign = new Map();
function isIgnored(repo, rel) {
  const k = `${repo.root}|${rel}`;
  if (_ign.has(k)) return _ign.get(k);
  let r = false;
  try { execFileSync('git', ['-C', repo.root, 'check-ignore', '-q', '--no-index', rel.replace(/^\//, '')], { stdio: 'ignore' }); r = true; } catch { r = false; }
  _ign.set(k, r);
  return r;
}

function liveMarkdown(repo, app) {
  const out = [];
  const add = (rel) => { if (exists(path.join(repo.root, rel))) out.push(rel); };
  add(`${app.dir}/map/MAP.md`);
  add(`${app.dir}/changes/LOG.md`);
  const logicDir = path.join(repo.root, app.dir, 'logic');
  add(`${app.dir}/logic/LOGIC.md`);
  if (isDir(logicDir)) for (const f of fs.readdirSync(logicDir).sort()) if (/^LOGIC-\d+\.md$/.test(f)) out.push(`${app.dir}/logic/${f}`);
  return out;
}

export function mapFiles(repo, app) {
  const dir = path.join(repo.root, app.dir, 'map');
  if (!isDir(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => `${app.dir}/map/${f}`);
}

/**
 * Path-like backtick spans of a map file, resolved.
 * Returns [{ token, line, resolved: string[]|null (null = not a path), ok }]
 */
export function mapPaths(repo, app, rel) {
  const text = read(path.join(repo.root, rel));
  const aliases = [];
  for (const l of lines(text)) {
    for (const m of l.matchAll(/`([^`]+?)\/(?:…|\.\.\.)`\s*=\s*`([^`]+?)\/?`/g)) aliases.push({ alias: m[1], full: m[2].replace(/^\//, '') });
  }
  const spans = codeSpans(text);
  // heading-scoped alias: "#### Core Module (`core/…`)"
  const hs = headings(text);
  const scopeAt = (line) => {
    let cur = null;
    for (const h of hs) {
      if (h.line > line) break;
      const m = h.title.match(/`([^`]+?)\/(?:…|\.\.\.)`/);
      if (m) cur = aliases.find((a) => a.alias === m[1]) || null;
      else if (h.level <= 3) cur = null;
    }
    return cur;
  };
  const out = [];
  const allLines = lines(text);
  // Sections that describe what is not (yet) there are not checked: GAPS,
  // planned/target/excluded/superseded headings, and lines that say so.
  const skipSection = (line) => {
    let cur = null;
    for (const h of hs) { if (h.line > line) break; if (h.level <= 2) cur = null; if (NOT_CURRENT_HEAD.test(h.title)) cur = h.level; else if (cur !== null && h.level <= cur) cur = null; }
    return cur !== null;
  };
  const mapDir = path.posix.dirname(rel);
  for (const s of spans) {
    let t = s.text.trim().replace(/[),.;:]+$/, '');
    if (t === '/' || t === '.' || t === './') continue;
    if (/^(\*\.)?[\w-]+(\.[\w-]+)*\.[a-z]{2,}\//i.test(t) && !repoHas(repo, t.split('/')[0])) continue; // host name
    if (skipSection(s.line) || NOT_CURRENT_LINE.test(allLines[s.line - 1] || '')) continue;
    if (/^\.\.?\//.test(t)) {
      const r = path.posix.normalize(`${mapDir}/${t}`).replace(/\/$/, '');
      out.push({ token: s.text, line: s.line, ok: repoHas(repo, r) || isIgnored(repo, r), resolved: r, glob: false });
      continue;
    }
    if (t.startsWith('/') && ROUTE_LINE.test(allLines[s.line - 1] || '') && !t.startsWith('/ai/')) continue;
    if (/\s/.test(t) || /^[a-z]+:\/\//i.test(t) || /[<>{}$|"'=@]/.test(t) || t.startsWith('-')) continue;
    if (/(…|\.\.\.)/.test(t) && !aliases.some((a) => t.startsWith(`${a.alias}/`))) continue;
    if (!t.includes('/') && !FILE_EXT.test(t)) continue;
    if (!/^[\w./*\-\[\]()+~…]+$/.test(t)) continue;
    t = t.replace(/^\.\//, '').replace(/^\//, '');
    // explicit alias use
    for (const a of aliases) {
      for (const pre of [`${a.alias}/…`, `${a.alias}/...`]) if (t.startsWith(pre)) t = `${a.full.replace(/\/$/, '')}/${t.slice(pre.length).replace(/^\//, '')}`;
    }
    if (/(…|\.\.\.)/.test(t)) continue;
    const scope = scopeAt(s.line);
    const bases = ['', `${DOCS_ROOT}/`, `${app.dir}/`];
    if (scope) bases.unshift(`${scope.full.replace(/\/$/, '')}/`);
    const head = t.split('/')[0];
    // Only treat as a path when its first segment is real somewhere (filters mime types, ids, packages).
    const plausible = t.includes('*') ? true : bases.some((b) => repoHas(repo, b + head)) || (!t.includes('/') && FILE_EXT.test(t));
    if (!plausible) continue;
    let ok = false; let resolved = null;
    if (/\/\*$/.test(t) && !t.slice(0, -2).includes('*')) {
      for (const b of bases) if (repoHas(repo, b + t.slice(0, -2))) { ok = true; resolved = b + t.slice(0, -2); break; }
    } else if (t.includes('*')) {
      for (const b of bases) {
        const re = globRe((b + t).replace(/\/$/, ''));
        const hit = repo.files.find((f) => re.test(f));
        if (hit) { ok = true; resolved = b + t; break; }
      }
      if (!ok) { const re = globRe(`**/${t.replace(/\/$/, '')}`); const hit = repo.files.find((f) => re.test(f)); if (hit) { ok = true; resolved = `**/${t}`; } }
    } else if (!t.includes('/') && /\.json$/i.test(t)) {
      continue;
    } else if (!t.includes('/')) {
      // bare file name: anywhere in the repository
      const hit = repo.files.find((f) => f === t || f.endsWith(`/${t}`));
      if (hit) { ok = true; resolved = hit; }
      else if (scope && repoHas(repo, scope.full.replace(/\/$/, '') + '/' + t)) { ok = true; resolved = scope.full + '/' + t; }
    } else {
      for (const b of bases) if (repoHas(repo, b + t)) { ok = true; resolved = (b + t).replace(/\/$/, ''); break; }
      if (!ok) {
        // a relative path named under a parent the map gives elsewhere (e.g. a crate's tests/x.rs)
        const tt = t.replace(/\/$/, '');
        const hit = repo.files.find((f) => f.endsWith(`/${tt}`) || f.includes(`/${tt}/`));
        if (hit) { ok = true; resolved = hit.endsWith(`/${tt}`) ? hit : hit.slice(0, hit.indexOf(`/${tt}/`) + tt.length + 1); }
      }
    }
    if (!ok && !t.includes('*') && isIgnored(repo, t)) continue;
    out.push({ token: s.text, line: s.line, ok, resolved, glob: t.includes('*') });
  }
  return out;
}

function schemaFields(schema) {
  const out = [];
  for (const [ename, ent] of Object.entries(schema.entities || {})) {
    for (const [fname, f] of Object.entries((ent && ent.fields) || {})) out.push({ ename, fname, f });
  }
  return out;
}

export const sparcRules = [
  {
    id: 'SPARC-C01', title: 'Required live contracts exist', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.hasDocs) return skip('no ai/docs folder');
      if (!repoHas(repo, `${DOCS_ROOT}/PLATFORM-LOGIC.md`)) fail({ file: `${DOCS_ROOT}/PLATFORM-LOGIC.md`, msg: 'PLATFORM-LOGIC.md is missing', key: 'PLATFORM-LOGIC.md' });
      for (const app of repo.apps) for (const r of REQUIRED) {
        if (!repoHas(repo, `${app.dir}/${r}`)) fail({ file: `${app.dir}/${r}`, msg: `${app.name}: ${r} is missing`, key: `${app.name}/${r}` });
      }
    },
  },
  {
    id: 'SPARC-C02', title: 'Markdown contracts have META stamp and PURPOSE / CURRENT / GAPS', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.hasDocs) return skip('no ai/docs folder');
      const files = [`${DOCS_ROOT}/PLATFORM-LOGIC.md`];
      for (const app of repo.apps) files.push(...liveMarkdown(repo, app));
      for (const rel of files) {
        const t = readIf(path.join(repo.root, rel));
        if (t == null) continue;
        const m = meta(t);
        if (!m) { fail({ file: rel, msg: 'no ## META section', key: `${rel}|meta` }); continue; }
        if (!m.updated) fail({ file: rel, msg: 'META has no `updated` stamp', key: `${rel}|updated` });
        else if (!STAMP_RE.test(m.updated.value)) fail({ file: rel, line: m.updated.line, msg: `\`updated\` is not "YYYY-MM-DD HH:mm:ss UTC+00:00": ${m.updated.value}`, key: `${rel}|stamp` });
        for (const s of ['PURPOSE', 'CURRENT', 'GAPS']) if (!section(t, s)) fail({ file: rel, msg: `no ## ${s} section`, key: `${rel}|${s}` });
      }
      for (const app of repo.apps) {
        const rel = `${app.dir}/design/DESIGN.md`;
        const t = readIf(path.join(repo.root, rel));
        if (t == null) continue;
        const m = { ...frontMatter(t), ...(meta(t) || {}) };
        if (!m.updated) fail({ file: rel, msg: 'DESIGN.md has no `updated` stamp', key: `${rel}|updated` });
        else if (!STAMP_RE.test(m.updated.value)) fail({ file: rel, msg: `\`updated\` is not "YYYY-MM-DD HH:mm:ss UTC+00:00": ${m.updated.value}`, key: `${rel}|stamp` });
        if (!m.theme) fail({ file: rel, msg: 'DESIGN.md META has no theme', key: `${rel}|theme` });
      }
    },
  },
  {
    id: 'SPARC-C03', title: 'SCHEMA.ts is self-contained and exports the contract', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) {
        const rel = `${app.dir}/schema/SCHEMA.ts`;
        const t = readIf(path.join(repo.root, rel));
        if (t == null) continue; // C01 reports it
        lines(t).forEach((l, i) => {
          if (/^\s*import\s|^\s*export\s+[^=]*\sfrom\s+['"]|\brequire\s*\(/.test(l)) fail({ file: rel, line: i + 1, msg: 'imports another module (SCHEMA.ts must be self-contained)', key: `${rel}|import` });
        });
        if (!/export\s+(type|interface)\s+SparcSchemaContract\b/.test(t)) fail({ file: rel, msg: 'does not export type SparcSchemaContract', key: `${rel}|type` });
        if (!/export\s+const\s+schema\b/.test(t)) fail({ file: rel, msg: 'does not export const schema', key: `${rel}|schema` });
        else if (!/as\s+const\s+satisfies\s+SparcSchemaContract/.test(t)) fail({ file: rel, msg: 'schema is not `as const satisfies SparcSchemaContract`', key: `${rel}|satisfies` });
        const s = loadSchema(repo, app);
        if (s.error) { fail({ file: rel, msg: `schema ${s.error}`, key: `${rel}|eval` }); continue; }
        const sc = s.schema;
        if (!sc.meta || !sc.meta.updated) fail({ file: rel, msg: 'schema.meta.updated is missing', key: `${rel}|meta.updated` });
        else if (!STAMP_RE.test(sc.meta.updated)) fail({ file: rel, msg: `schema.meta.updated is not "YYYY-MM-DD HH:mm:ss UTC+00:00": ${sc.meta.updated}`, key: `${rel}|meta.stamp` });
        if (!sc.meta || !sc.meta.version) fail({ file: rel, msg: 'schema.meta.version is missing', key: `${rel}|meta.version` });
        if (typeof sc.purpose !== 'string') fail({ file: rel, msg: 'schema.purpose is missing', key: `${rel}|purpose` });
        if (!sc.entities || typeof sc.entities !== 'object') fail({ file: rel, msg: 'schema.entities is missing', key: `${rel}|entities` });
        if (!Array.isArray(sc.gaps)) fail({ file: rel, msg: 'schema.gaps is not an array', key: `${rel}|gaps` });
      }
    },
  },
  {
    id: 'SPARC-C04', title: 'Schema references inside one app resolve', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) {
        const s = loadSchema(repo, app);
        if (!s.schema) continue;
        const ents = s.schema.entities || {};
        for (const { ename, fname, f } of schemaFields(s.schema)) {
          const r = f && f.references;
          if (!r || r.app) continue;
          const target = ents[r.entity];
          if (!target) fail({ file: s.rel, msg: `${ename}.${fname} references entity "${r.entity}", which ${app.name} SCHEMA.ts does not define`, key: `${app.name}|${ename}.${fname}` });
          else if (r.field && !(target.fields || {})[r.field]) fail({ file: s.rel, msg: `${ename}.${fname} references ${r.entity}.${r.field}, which does not exist`, key: `${app.name}|${ename}.${fname}|field` });
        }
      }
    },
  },
  {
    id: 'SPARC-C05', title: 'Schema runtime artifacts exist in the code', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) {
        const s = loadSchema(repo, app);
        if (!s.schema) continue;
        for (const a of s.schema.runtimeArtifacts || []) {
          const p = String((typeof a === 'string' ? a : a && a.path) || '').trim().replace(/^\//, '').replace(/#.*$/, '');
          if (!p || /^[a-z]+:\/\//i.test(p)) continue;
          const ok = p.includes('*') ? repo.files.some((f) => globRe(p).test(f)) : repoHas(repo, p);
          if (!ok) fail({ file: s.rel, msg: `${app.name}: runtime artifact \`${p}\` does not exist`, key: `${app.name}|${p}` });
        }
      }
    },
  },
  {
    id: 'SPARC-C06', title: 'Paths named in MAP.md exist', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) for (const rel of mapFiles(repo, app)) {
        for (const p of mapPaths(repo, app, rel)) {
          if (!p.ok) fail({ file: rel, line: p.line, msg: `\`${p.token}\` does not exist`, key: `${rel}|${p.token}` });
        }
      }
    },
  },
  {
    id: 'SPARC-C07', title: 'Maps cover the repository file inventory', scope: 'repo',
    run({ repo, warn, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      const exact = new Set(); const dirs = new Set(); const globs = [];
      for (const app of repo.apps) for (const rel of mapFiles(repo, app)) {
        for (const p of mapPaths(repo, app, rel)) {
          if (!p.ok || !p.resolved) continue;
          if (p.glob) globs.push(globRe(p.resolved.replace(/\/$/, ''))); else { exact.add(p.resolved); dirs.add(p.resolved.replace(/\/$/, '')); }
        }
      }
      const covered = (f) => {
        if (exact.has(f)) return true;
        if (globs.some((g) => g.test(f))) return true;
        const parts = f.split('/');
        for (let i = parts.length - 1; i > 0; i--) if (dirs.has(parts.slice(0, i).join('/'))) return true;
        return false;
      };
      const byDir = new Map();
      for (const f of repo.files) {
        if (NOT_INVENTORY.some((re) => re.test(f)) || (!f.includes('/') && (ENTRY_MD.test(f) || /^\./.test(f))) || f.startsWith('.github/') || covered(f)) continue;
        const d = f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '.';
        byDir.set(d, (byDir.get(d) || 0) + 1);
      }
      for (const [d, n] of [...byDir].sort()) warn({ file: d === '.' ? '(root)' : `${d}/`, msg: `${n} file(s) not named by any map`, key: `dir|${d}` });
    },
  },
  {
    id: 'SPARC-C08', title: 'Change logs follow the log format', scope: 'repo',
    run({ repo, fail, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) {
        const logRel = `${app.dir}/changes/LOG.md`;
        const t = readIf(path.join(repo.root, logRel));
        if (t != null) {
          const cur = section(t, 'CURRENT');
          let bad = 0; let first = null;
          if (cur) {
            let inBullet = false; let fence = false;
            for (const { text: l, line } of cur.body) {
              if (/^\s*```/.test(l)) { fence = !fence; continue; }
              if (fence || !l.trim()) { inBullet = inBullet && !!l.trim(); continue; }
              if (/^###\s+\d{4}-\d{2}-\d{2}\s*$/.test(l)) { inBullet = false; continue; }
              if (/^\s*[-*]\s+/.test(l)) { inBullet = true; continue; }
              if (inBullet && /^\s+\S/.test(l)) continue;
              bad++; if (!first) first = { l, line };
            }
          }
          if (bad) fail({ file: logRel, line: first.line, msg: `${bad} line(s) in CURRENT are neither a "### YYYY-MM-DD" heading nor a bullet (first: "${first.l.trim().slice(0, 60)}")`, key: `${logRel}|format` });
        }
        const dailyDir = path.join(repo.root, app.dir, 'changes', 'daily');
        if (!isDir(dailyDir)) continue;
        for (const f of fs.readdirSync(dailyDir).filter((x) => x.endsWith('.md')).sort()) {
          const rel = `${app.dir}/changes/daily/${f}`;
          const ls = lines(read(path.join(dailyDir, f)));
          let entry = null;
          const close = () => {
            if (!entry) return;
            const miss = [];
            if (!('Actor' in entry)) miss.push('Actor');
            if (!('Time' in entry)) miss.push('Time'); else if (!/(^|[^\d])\d{2}:\d{2}:\d{2}\b/.test(entry.Time)) miss.push('Time (HH:mm:ss)');
            if (!('Changed' in entry)) miss.push('Changed');
            if (miss.length) fail({ file: rel, line: entry.line, msg: `request "${entry.title.slice(0, 50)}" has no ${miss.join(', ')}`, key: `${rel}|${entry.title}` });
          };
          ls.forEach((l, i) => {
            const h = l.match(/^###\s+Request:\s*(.*)$/);
            if (h) { close(); entry = { title: h[1], line: i + 1 }; return; }
            if (/^#{1,3}\s/.test(l)) { close(); entry = null; return; }
            const m = entry && l.match(/^\s*[-*]\s+\**(Actor|Time|Changed)\**\s*:\s*\**\s*(.*)$/);
            if (m && !(m[1] in entry)) entry[m[1]] = m[2].trim();
          });
          close();
        }
      }
    },
  },
  {
    id: 'SPARC-C09', title: 'Live contracts stay under 1000 lines or are split', scope: 'repo',
    run({ repo, warn, skip }) {
      if (!repo.hasDocs) return skip('no ai/docs folder');
      const files = [`${DOCS_ROOT}/PLATFORM-LOGIC.md`];
      for (const app of repo.apps) files.push(...liveMarkdown(repo, app), `${app.dir}/schema/SCHEMA.ts`, `${app.dir}/design/DESIGN.md`);
      for (const rel of files) {
        const t = readIf(path.join(repo.root, rel));
        if (t == null) continue;
        const n = lines(t).length;
        if (n <= 1000) continue;
        const stem = rel.replace(/\.(md|ts)$/, '');
        const split = repo.files.some((f) => f.startsWith(`${stem}-0`) || f.startsWith(`${stem}-1`));
        if (!split) warn({ file: rel, msg: `${n} lines and not split into chunks`, key: rel });
      }
    },
  },
  {
    id: 'SPARC-C10', title: 'Documentation lives in the SPARC docs root', scope: 'repo',
    run({ repo, warn }) {
      const named = new Set();
      for (const app of repo.apps) for (const rel of mapFiles(repo, app)) for (const p of mapPaths(repo, app, rel)) if (p.ok && p.resolved) named.add(p.resolved);
      const byDir = new Map();
      for (const f of repo.files) {
        if (!/\.mdx?$/i.test(f) || f.startsWith('ai/') || NOT_INVENTORY.some((re) => re.test(f))) continue;
        const base = f.split('/').pop();
        if (!f.includes('/') && ENTRY_MD.test(base)) continue;
        if (/^README(\.[\w-]+)?\.md$/i.test(base) && named.has(f)) continue;
        if (/^\.github\//.test(f)) continue;
        const d = f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '.';
        if (!byDir.has(d)) byDir.set(d, []);
        byDir.get(d).push(base);
      }
      for (const [d, list] of [...byDir].sort()) warn({ file: d === '.' ? '(root)' : `${d}/`, msg: `${list.length} document(s) outside ai/docs: ${list.slice(0, 4).join(', ')}${list.length > 4 ? ', …' : ''}`, key: `dir|${d}` });
    },
  },
  {
    id: 'SPARC-C11', title: 'Daily log files are named YYYY-MM-DD.log.md', scope: 'repo',
    run({ repo, warn, skip }) {
      if (!repo.apps.length) return skip('no SPARC apps');
      for (const app of repo.apps) {
        const dir = path.join(repo.root, app.dir, 'changes', 'daily');
        if (!isDir(dir)) continue;
        const bad = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !/^\d{4}-\d{2}-\d{2}\.log\.md$/.test(f));
        if (bad.length) warn({ file: `${app.dir}/changes/daily/`, msg: `${bad.length} file(s) not named YYYY-MM-DD.log.md, e.g. ${bad[0]}`, key: `${app.name}|daily-names` });
      }
    },
  },
];
