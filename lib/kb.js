// Base de connaissances : socle permanent + recherche des fiches utiles à chaque message.
const { sql } = require('./db');

const STOP = new Set('les des une aux est sont pour dans avec sans que qui quoi comment vous nous mon mes mais plus tout tous cette cet elle ils elles par sur pas bien très tres peut puis donc alors aussi voudrais veux souhaite avoir faire fait être etre j’ai jai the and for with you your can'.split(' '));

function tokens(text) {
  return [...new Set(String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w)))].slice(0, 12);
}

async function core() {
  const q = sql();
  const always = await q.query("SELECT title, body, status FROM kb_entries WHERE always_on AND status <> 'disabled' ORDER BY id");
  const cat = await q.query("SELECT title, category, status FROM kb_entries WHERE status <> 'disabled' AND NOT always_on ORDER BY category, id");
  return { always, catalogue: cat };
}

async function search(message, limit = 5) {
  const t = tokens(message);
  if (!t.length) return [];
  const q = sql();
  const ts = t.map((w) => w.replace(/[^a-z0-9]/g, '') + ':*').join(' | ');
  return q.query(
    `SELECT slug, title, body, category, status,
       ts_rank(to_tsvector('french', title || ' ' || body), to_tsquery('simple', $1)) +
       (CASE WHEN tags && $2::text[] THEN 0.5 ELSE 0 END) AS score
     FROM kb_entries
     WHERE status <> 'disabled' AND NOT always_on
       AND (to_tsvector('simple', title || ' ' || body) @@ to_tsquery('simple', $1) OR tags && $2::text[])
     ORDER BY score DESC LIMIT $3`, [ts, t, limit]);
}

module.exports = { core, search, tokens };
