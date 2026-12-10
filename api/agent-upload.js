// Réception d'un fichier joint par un visiteur (PDF, PNG, JPEG, WebP, 3 Mo maximum, 3 par conversation).
const { sql } = require('../lib/db');
const files = require('../lib/files');
const crypto = require('crypto');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ERR = { size: 'Ce fichier dépasse 3 Mo.', type: 'Format non accepté : PDF, PNG, JPEG ou WebP uniquement.', count: 'Trois fichiers au maximum par conversation.', empty: 'Le fichier est vide.', unavailable: "L'envoi de fichiers n'est pas disponible pour le moment." };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  const session = String(b.session || '');
  if (!UUID.test(session) || typeof b.data !== 'string') return res.status(400).json({ error: 'bad' });
  try {
    const q = sql();
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
    const key = 'up:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 20);
    const bucket = Math.floor(Date.now() / 3600000);
    const rl = await q.query('INSERT INTO rate_limits (key,bucket) VALUES ($1,$2) ON CONFLICT (key,bucket) DO UPDATE SET hits = rate_limits.hits + 1 RETURNING hits', [key, bucket]);
    if (rl[0].hits > 12) return res.status(429).json({ error: 'rate', message: 'Trop d\'envois. Réessayez plus tard.' });
    const buf = Buffer.from(b.data.replace(/^data:[^,]*,/, ''), 'base64');
    await q.query('INSERT INTO conversations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [session]);
    const f = await files.save(session, String(b.name || 'fichier'), buf);
    await q.query('INSERT INTO action_log (conv_id,actor,action,ok,detail) VALUES ($1,$2,$3,$4,$5)', [session, 'agent', 'fichier_recu', true, f.name + ' ' + f.mime + ' ' + f.size]);
    return res.status(200).json({ ok: true, id: f.id, name: f.name });
  } catch (e) {
    const code = e && e.code;
    if (ERR[code]) return res.status(code === 'unavailable' ? 503 : 400).json({ error: code, message: ERR[code] });
    return res.status(500).json({ error: 'server', message: "Le fichier n'a pas pu être envoyé." });
  }
};
