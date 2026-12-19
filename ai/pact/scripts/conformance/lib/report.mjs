// Plain-text and Markdown reports.
const MARK = { pass: '✓', fail: '✗', warn: '!', skip: '–', error: '✗' };
const WORD = { pass: 'pass', fail: 'FAIL', warn: 'warn', skip: 'skip', error: 'ERROR' };

function where(f) { return `${f.repo}: ${f.file}${f.line ? ':' + f.line : ''}`; }

export function summary(results, fixed) {
  const c = { pass: 0, fail: 0, warn: 0, skip: 0, error: 0 };
  for (const r of results) c[r.verdict]++;
  const newFails = results.reduce((n, r) => n + r.newFails, 0) + results.filter((r) => r.error).length;
  const newWarns = results.reduce((n, r) => n + r.newWarns, 0);
  const known = results.reduce((n, r) => n + r.findings.filter((f) => f.known).length, 0);
  return { counts: c, newFails, newWarns, known, fixed: fixed.length };
}

export function textReport(ws, opts, results, fixed, max = 8) {
  const out = [];
  const s = summary(results, fixed);
  out.push(`PACT Conformance Check  ${ws.main.slug}`);
  out.push(`workspace: ${ws.repos.map((r) => r.name).join(', ')}${opts.range ? `   range: ${opts.range}${opts.base ? ` (--base ${opts.base})` : ''}` : ''}`);
  out.push('');
  for (const r of results) {
    const tail = r.verdict === 'skip' ? `  (${r.skipped})` : r.findings.length ? `  (${r.findings.length}${r.findings.some((f) => f.known) ? `, ${r.findings.filter((f) => f.known).length} known` : ''})` : '';
    out.push(`${MARK[r.verdict]} ${WORD[r.verdict].padEnd(5)} ${r.id.padEnd(10)} ${r.title}${tail}`);
    if (r.error) out.push(`      runner error: ${r.error}`);
    const shown = [...r.findings].sort((a, b) => (a.known - b.known) || (a.level === 'fail' ? -1 : 1));
    for (const f of shown.slice(0, max)) out.push(`      ${f.level === 'fail' ? '✗' : '!'}${f.known ? ' (known)' : ''} ${where(f)}  ${f.msg}`);
    if (shown.length > max) out.push(`      … ${shown.length - max} more (use --json for all)`);
    for (const n of r.notes.slice(0, 5)) out.push(`      note: ${n}`);
  }
  out.push('');
  out.push(`Result: ${s.counts.pass} pass, ${s.counts.fail} fail, ${s.counts.warn} warn, ${s.counts.skip} skip${s.counts.error ? `, ${s.counts.error} runner error` : ''}.`);
  out.push(`New failures: ${s.newFails}. New warnings: ${s.newWarns}. Known (baseline): ${s.known}. Fixed since baseline: ${s.fixed}.`);
  return out.join('\n');
}

export function mdReport(ws, opts, results, fixed, max = 15) {
  const s = summary(results, fixed);
  const out = [];
  out.push(`## PACT Conformance Check — ${ws.main.slug}`);
  out.push('');
  out.push(`${s.newFails ? '❌' : '✅'} **${s.newFails} new failure(s)**, ${s.newWarns} new warning(s), ${s.known} known, ${s.fixed} fixed since baseline.`);
  out.push(`Workspace: ${ws.repos.map((r) => '`' + r.name + '`').join(', ')}${opts.range ? ` · range \`${opts.range}\`${opts.base ? ` (--base \`${opts.base}\`)` : ''}` : ''}`);
  out.push('');
  out.push('| | Rule | Check | Findings |');
  out.push('|---|---|---|---|');
  for (const r of results) out.push(`| ${MARK[r.verdict]} | ${r.id} | ${r.title.replace(/\|/g, '\\|')} | ${r.verdict === 'skip' ? 'skipped: ' + r.skipped : r.findings.length || ''} |`);
  const bad = results.filter((r) => r.findings.length || r.error);
  if (bad.length) {
    out.push('');
    out.push('<details><summary>Findings</summary>');
    out.push('');
    for (const r of bad) {
      out.push(`**${r.id}** ${r.title}`);
      if (r.error) out.push(`- runner error: ${r.error}`);
      for (const f of r.findings.slice(0, max)) out.push(`- ${f.level}${f.known ? ' (known)' : ''} \`${where(f)}\` ${f.msg}`);
      if (r.findings.length > max) out.push(`- … ${r.findings.length - max} more`);
      out.push('');
    }
    out.push('</details>');
  }
  return out.join('\n') + '\n';
}

export function jsonReport(ws, opts, results, fixed) {
  return JSON.stringify({ repo: ws.main.slug, workspace: ws.repos.map((r) => r.slug), range: opts.range || null, summary: summary(results, fixed), fixed, results }, null, 2);
}
