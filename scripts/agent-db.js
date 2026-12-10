// Installe le schéma de l'agent. Usage : node scripts/agent-db.js <fichier .env>
const fs = require('fs');
const path = require('path');
const envFile = process.argv[2];
if (envFile) for (const l of fs.readFileSync(envFile, 'utf8').split('\n')) {
  const m = l.match(/^([A-Z0-9_]+)="?(.*?)"?$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const { neon } = require('@neondatabase/serverless');
(async () => {
  const q = neon(process.env.AGENT_DATABASE_URL_UNPOOLED || process.env.AGENT_DATABASE_URL);
  const text = fs.readFileSync(path.join(__dirname, '..', 'db', 'agent-schema.sql'), 'utf8');
  const stmts = text.split(/;\s*\n/).map((s) => s.replace(/^\s*--.*$/gm, '').trim()).filter(Boolean);
  for (const s of stmts) await q.query(s);
  const t = await q.query("select table_name from information_schema.tables where table_schema='public' order by 1");
  console.log('tables:', t.map((r) => r.table_name).join(', '));
})().catch((e) => { console.error('ERREUR', e.message); process.exit(1); });
