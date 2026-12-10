// Accès à la base de l'agent (Neon, compte MFV). Les identifiants viennent des variables d'environnement Vercel.
const { neon } = require('@neondatabase/serverless');

let _sql;
function sql() {
  if (_sql) return _sql;
  const url = process.env.AGENT_DATABASE_URL || process.env.AGENT_POSTGRES_URL;
  if (!url) throw new Error('db_not_configured');
  _sql = neon(url);
  return _sql;
}
module.exports = { sql };
