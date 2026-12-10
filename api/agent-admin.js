// Administration de l'agent : connaissances, réglages, statistiques. Accès par mot de passe (variable AGENT_ADMIN_PASSWORD).
const crypto = require('crypto');
const { sql } = require('../lib/db');
const files = require('../lib/files');

const TTL = 12 * 3600; // secondes
const secret = () => process.env.AGENT_ADMIN_SECRET || '';
const sign = (exp) => crypto.createHmac('sha256', secret()).update('agent-admin.' + exp).digest('hex');
function token() { const exp = Math.floor(Date.now() / 1000) + TTL; return exp + '.' + sign(exp); }
function valid(req) {
  const c = String(req.headers.cookie || '').split(/;\s*/).find((x) => x.startsWith('agent_admin='));
  if (!c || !secret()) return false;
  const [exp, mac] = decodeURIComponent(c.slice(12)).split('.');
  if (!exp || !mac || Number(exp) < Date.now() / 1000) return false;
  const good = sign(exp);
  return mac.length === good.length && crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good));
}
const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };
const attempts = new Map();

const STATUS = ['confirmed', 'to_study', 'disabled'];
const CAT = ['core', 'service', 'product', 'sector', 'policy', 'faq', 'offer', 'general'];
const slugify = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'fiche';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    if (!valid(req)) return res.status(401).json({ error: 'auth' });
    const id = String((req.query && req.query.file) || '');
    if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'id' });
    try {
      const r = (await sql().query('SELECT name,mime,blob_path FROM attachments WHERE id=$1', [id]))[0];
      if (!r) return res.status(404).json({ error: 'absent' });
      const buf = await files.read(r.blob_path);
      if (!buf) return res.status(404).json({ error: 'absent' });
      res.setHeader('Content-Type', r.mime);
      res.setHeader('Content-Disposition', 'attachment; filename="' + r.name.replace(/"/g, '') + '"');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(buf);
    } catch (e) { return res.status(500).json({ error: 'server' }); }
  }
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';

  if (b.action === 'login') {
    const now = Date.now(), rec = (attempts.get(ip) || []).filter((t) => now - t < 15 * 60000);
    if (rec.length >= 8) return res.status(429).json({ error: 'rate' });
    rec.push(now); attempts.set(ip, rec);
    const pw = process.env.AGENT_ADMIN_PASSWORD;
    if (!pw || !secret() || !same(b.password || '', pw)) return res.status(401).json({ error: 'auth' });
    res.setHeader('Set-Cookie', `agent_admin=${encodeURIComponent(token())}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${TTL}`);
    return res.status(200).json({ ok: true });
  }
  if (!valid(req)) return res.status(401).json({ error: 'auth' });
  const q = sql();
  const log = (action, detail) => q.query('INSERT INTO action_log (actor,action,ok,detail) VALUES ($1,$2,$3,$4)', ['admin', action, true, String(detail || '').slice(0, 300)]);

  try {
    switch (b.action) {
      case 'logout':
        res.setHeader('Set-Cookie', 'agent_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');
        return res.status(200).json({ ok: true });
      case 'kb_list':
        return res.status(200).json({ items: await q.query('SELECT id,slug,title,body,category,status,always_on,tags,updated_at,updated_by FROM kb_entries ORDER BY category, id') });
      case 'kb_save': {
        const e = b.entry || {};
        const title = String(e.title || '').trim().slice(0, 160), body = String(e.body || '').trim().slice(0, 6000);
        if (!title || !body) return res.status(400).json({ error: 'fields' });
        const status = STATUS.includes(e.status) ? e.status : 'confirmed', category = CAT.includes(e.category) ? e.category : 'general';
        const tags = (Array.isArray(e.tags) ? e.tags : String(e.tags || '').split(',')).map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 20);
        if (e.id) {
          await q.query('UPDATE kb_entries SET title=$2,body=$3,category=$4,status=$5,always_on=$6,tags=$7,updated_at=now(),updated_by=$8 WHERE id=$1', [e.id, title, body, category, status, !!e.always_on, tags, 'admin']);
          await log('kb_update', title);
        } else {
          let slug = slugify(title);
          if ((await q.query('SELECT 1 FROM kb_entries WHERE slug=$1', [slug])).length) slug += '-' + Date.now().toString(36).slice(-4);
          await q.query('INSERT INTO kb_entries (slug,title,body,category,status,always_on,tags,updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [slug, title, body, category, status, !!e.always_on, tags, 'admin']);
          await log('kb_create', title);
        }
        return res.status(200).json({ ok: true });
      }
      case 'settings_get': {
        const r = await q.query("SELECT key,value FROM settings WHERE key IN ('monthly_budget_usd','model_economy','model_premium','lead_to')");
        return res.status(200).json({ settings: Object.fromEntries(r.map((x) => [x.key, x.value])) });
      }
      case 'settings_save': {
        const s = b.settings || {};
        const up = async (k, v) => q.query('INSERT INTO settings (key,value,updated_by) VALUES ($1,$2::jsonb,$3) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now(), updated_by=EXCLUDED.updated_by', [k, JSON.stringify(v), 'admin']);
        if (s.monthly_budget_usd !== undefined) { const n = Number(s.monthly_budget_usd); if (!(n >= 0 && n <= 5000)) return res.status(400).json({ error: 'budget' }); await up('monthly_budget_usd', n); }
        if (s.lead_to !== undefined) { const m = String(s.lead_to).trim(); if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) return res.status(400).json({ error: 'email' }); await up('lead_to', m); }
        for (const k of ['model_economy', 'model_premium']) if (s[k] !== undefined) { const m = String(s[k]).trim(); if (!/^claude-[a-z0-9.-]{3,40}$/.test(m)) return res.status(400).json({ error: 'model' }); await up(k, m); }
        await log('settings_update', Object.keys(s).join(','));
        return res.status(200).json({ ok: true });
      }
      case 'stats': {
        const one = async (sqlText) => (await q.query(sqlText))[0];
        const conv = await one("SELECT count(*)::int AS total, (count(*) FILTER (WHERE created_at >= now() - interval '7 days'))::int AS week, (count(*) FILTER (WHERE messages_count >= 4))::int AS engaged FROM conversations WHERE deleted_at IS NULL");
        const cost = await one("SELECT COALESCE(sum(cost_usd),0)::float AS month, count(*)::int AS answers FROM messages WHERE role='assistant' AND created_at >= date_trunc('month', now())");
        const byRoute = await q.query("SELECT route, count(*)::int AS n, COALESCE(sum(cost_usd),0)::float AS cost FROM messages WHERE role='assistant' AND created_at >= date_trunc('month', now()) GROUP BY route");
        const unanswered = await q.query('SELECT id, question, created_at FROM unanswered WHERE NOT resolved ORDER BY id DESC LIMIT 30');
        const leads = await one('SELECT count(*)::int AS n FROM leads');
        const budget = Number((await q.query("SELECT value FROM settings WHERE key='monthly_budget_usd'"))[0]?.value ?? 50);
        return res.status(200).json({ conv, cost, byRoute, unanswered, leads, budget });
      }
      case 'files_list':
        return res.status(200).json({ items: await q.query('SELECT id,name,mime,size,conv_id,created_at FROM attachments ORDER BY created_at DESC LIMIT 50') });
      case 'unanswered_resolve':
        await q.query('UPDATE unanswered SET resolved=TRUE WHERE id=$1', [b.id]);
        return res.status(200).json({ ok: true });
      default: return res.status(400).json({ error: 'action' });
    }
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
