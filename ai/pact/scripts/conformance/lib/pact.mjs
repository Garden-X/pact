// PACT 2.1 Conformance Check rules PACT-C01..C05.
import path from 'node:path';
import { readIf, cmpVersion, packageVersion, git } from './util.mjs';
import { repoHas } from './workspace.mjs';

const DOCS = /^ai\/(docs|pact\/context)\//;
const isCode = (f) => !f.startsWith('ai/') && !/\.mdx?$/i.test(f);

function rangeCommits(repo, range) {
  const out = git(repo.root, ['log', '--reverse', '--format=%x1e%H%x1f%B%x1f', '--name-only', range]);
  return out.split('\x1e').filter((x) => x.trim()).map((block) => {
    const [sha, body, names] = block.split('\x1f');
    return { sha, body: body || '', files: (names || '').split('\n').map((s) => s.trim()).filter(Boolean) };
  });
}

export const pactRules = [
  {
    id: 'PACT-C01', title: 'Installed PACT package matches the reference', scope: 'workspace',
    run({ ws, opts, warn, skip }) {
      const ref = opts.pactRef && packageVersion(path.join(opts.pactRef, 'ai/pact/PACT.md'));
      if (!ref) return skip('no reference PACT package (--pact)');
      for (const repo of ws.repos) {
        const v = packageVersion(path.join(repo.root, 'ai/pact/PACT.md'));
        if (!v) { warn({ repo: repo.slug, file: 'ai/pact/PACT.md', msg: 'PACT package is not installed', key: 'missing' }); continue; }
        if (cmpVersion(v, ref) !== 0) warn({ repo: repo.slug, file: 'ai/pact/PACT.md', msg: `installed PACT ${v}, reference is ${ref}`, key: 'version' });
      }
    },
  },
  {
    id: 'PACT-C02', title: 'Agent entry file binds agents to PACT and SPARC', scope: 'repo',
    run({ repo, fail }) {
      const texts = ['AGENTS.md', 'CLAUDE.md'].map((f) => readIf(path.join(repo.root, f))).filter((t) => t != null);
      if (!texts.length) return fail({ file: 'AGENTS.md', msg: 'no AGENTS.md or CLAUDE.md', key: 'entry' });
      const all = texts.join('\n');
      if (!/ai\/pact\/agents\/AGENTS\.md/.test(all)) fail({ file: 'AGENTS.md', msg: 'does not point agents to /ai/pact/agents/AGENTS.md', key: 'pact' });
      if (!/ai\/sparc\/SPARC\.md/.test(all)) fail({ file: 'AGENTS.md', msg: 'does not point agents to /ai/sparc/SPARC.md', key: 'sparc' });
    },
  },
  {
    id: 'PACT-C03', title: 'PACT state files exist', scope: 'repo',
    run({ repo, warn }) {
      for (const f of ['STATE.md', 'TASKS.md', 'LOGIC-DRAFT.md']) {
        if (!repoHas(repo, `ai/pact/context/state/${f}`)) warn({ file: `ai/pact/context/state/${f}`, msg: `${f} is missing`, key: f });
      }
    },
  },
  {
    id: 'PACT-C04', title: 'Docs first: code changes come with documentation changes', scope: 'repo',
    run({ repo, opts, fail, skip, note }) {
      if (!opts.range) return skip(opts.rangeSkip || 'no change range given (--range base..head or --base ref)');
      let commits;
      try { commits = rangeCommits(repo, opts.range); } catch (e) { return skip(`change range ${opts.range} is not readable here`); }
      const code = commits.flatMap((c) => c.files).filter(isCode);
      if (!code.length) return;
      const docs = commits.flatMap((c) => c.files).filter((f) => DOCS.test(f));
      const exempt = commits.map((c) => (c.body.match(/^Docs-Exempt:\s*(.+)$/mi) || [])[1]).filter(Boolean);
      for (const e of exempt) note(`Docs-Exempt: ${e}`);
      if (!docs.length && !exempt.length) fail({ file: code[0], msg: `${new Set(code).size} code file(s) changed in ${opts.range} with no change in ai/docs or ai/pact/context`, key: `range|${opts.range}` });
    },
  },
  {
    id: 'PACT-C05', title: 'Docs before code: documentation is committed first', scope: 'repo',
    run({ repo, opts, warn, skip }) {
      if (!opts.range) return skip(opts.rangeSkip || 'no change range given (--range base..head or --base ref)');
      let commits;
      try { commits = rangeCommits(repo, opts.range); } catch { return skip(`change range ${opts.range} is not readable here`); }
      const firstCode = commits.findIndex((c) => c.files.some(isCode));
      const firstDocs = commits.findIndex((c) => c.files.some((f) => DOCS.test(f)));
      if (firstCode >= 0 && firstDocs > firstCode) warn({ file: commits[firstCode].files.find(isCode), msg: `first code commit ${commits[firstCode].sha.slice(0, 7)} comes before the first docs commit ${commits[firstDocs].sha.slice(0, 7)}`, key: `range|${opts.range}` });
    },
  },
];
