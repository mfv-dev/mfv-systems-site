// Purge quotidienne (tâche planifiée Vercel) : conversations sans suite après 30 jours, prospects après 12 mois.
const { sql } = require('../lib/db');
const files = require('../lib/files');

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== 'Bearer ' + secret) return res.status(401).json({ error: 'auth' });
  const q = sql();
  try {
    // 1) Conversations sans prospect rattaché, inactives depuis plus de 30 jours
    const a = await q.query("SELECT id FROM conversations c WHERE last_at < now() - interval '30 days' AND NOT EXISTS (SELECT 1 FROM leads l WHERE l.conv_id=c.id)");
    // 2) Prospects de plus de 12 mois, et leur conversation
    const oldLeads = await q.query("SELECT id, conv_id FROM leads WHERE created_at < now() - interval '12 months'");
    const convIds = [...new Set(a.map((r) => r.id).concat(oldLeads.map((r) => r.conv_id).filter(Boolean)))];
    const nFiles = await files.removeAll(convIds);
    if (convIds.length) {
      await q.query('DELETE FROM unanswered WHERE conv_id = ANY($1::uuid[])', [convIds]);
      await q.query('DELETE FROM action_log WHERE conv_id = ANY($1::uuid[])', [convIds]);
    }
    if (oldLeads.length) await q.query('DELETE FROM leads WHERE id = ANY($1::bigint[])', [oldLeads.map((r) => r.id)]);
    if (convIds.length) await q.query('DELETE FROM conversations WHERE id = ANY($1::uuid[])', [convIds]);
    await q.query("DELETE FROM rate_limits WHERE bucket < $1", [Math.floor(Date.now() / 600000) - 200]);
    await q.query("DELETE FROM action_log WHERE created_at < now() - interval '12 months'");
    await q.query("DELETE FROM unanswered WHERE created_at < now() - interval '12 months'");
    await q.query('INSERT INTO action_log (actor,action,ok,detail) VALUES ($1,$2,$3,$4)', ['system', 'purge', true, `${convIds.length} conversations, ${oldLeads.length} prospects, ${nFiles} fichiers`]);
    return res.status(200).json({ ok: true, conversations: convIds.length, leads: oldLeads.length, files: nFiles });
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
