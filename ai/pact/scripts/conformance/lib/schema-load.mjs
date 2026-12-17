// Child process: import a SCHEMA.ts copy (type stripping) and print its `schema` as JSON.
const file = process.argv[2];
try {
  const mod = await import(new URL(`file://${file}`).href);
  if (!mod.schema || typeof mod.schema !== 'object') {
    process.stdout.write(JSON.stringify({ error: 'no exported `schema` object' }));
  } else {
    process.stdout.write(JSON.stringify({ schema: mod.schema }));
  }
} catch (e) {
  process.stdout.write(JSON.stringify({ error: String(e && e.message || e).split('\n')[0] }));
}
