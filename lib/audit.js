// Première analyse d'un site : on ne rapporte que ce qui est réellement observé dans le code HTML de la page d'accueil.
const dns = require('dns').promises;
const net = require('net');

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v === '::1' || v === '::') return true;
  if (v.startsWith('::ffff:')) return privateIp(v.slice(7));
  return /^f[cd]/.test(v) || /^fe[89ab]/.test(v);
}

async function safeUrl(raw) {
  let u;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); } catch (e) { throw new Error('adresse invalide'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('adresse invalide');
  if (u.port && !['80', '443'].includes(u.port)) throw new Error('port non autorisé');
  if (u.username || u.password) throw new Error('adresse invalide');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((a) => a.address);
  if (!ips.length || ips.some(privateIp)) throw new Error('adresse non autorisée');
  return u;
}

async function get(raw, maxBytes = 1500000, hops = 3) {
  let url = raw;
  for (let i = 0; i <= hops; i++) {
    const u = await safeUrl(url);
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 9000);
    const t0 = Date.now();
    try {
      const r = await fetch(u, { redirect: 'manual', signal: ctl.signal, headers: { 'user-agent': 'MFV-Systems-Analyse/1.0 (+https://mfv-systems.fr)', accept: 'text/html,*/*' } });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), u).toString(); continue; }
      const reader = r.body.getReader(); const chunks = []; let n = 0;
      while (true) { const { done, value } = await reader.read(); if (done) break; n += value.length; chunks.push(value); if (n > maxBytes) { try { await reader.cancel(); } catch (e) {} break; } }
      return { status: r.status, ms: Date.now() - t0, final: u.toString(), type: r.headers.get('content-type') || '', html: Buffer.concat(chunks).toString('utf8'), truncated: n > maxBytes };
    } finally { clearTimeout(timer); }
  }
  throw new Error('trop de redirections');
}

const attr = (tag, name) => { const m = tag.match(new RegExp(name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i')); return m ? (m[2] ?? m[3]) : null; };

async function analyze(raw) {
  const page = await get(raw);
  if (page.status >= 400) return { ok: false, error: 'la page répond avec le code ' + page.status };
  if (!/html/i.test(page.type) && !/<html/i.test(page.html.slice(0, 2000))) return { ok: false, error: "l'adresse ne renvoie pas une page web" };
  const h = page.html;
  const metas = [...h.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const meta = (n) => { const t = metas.find((x) => (attr(x, 'name') || attr(x, 'property') || '').toLowerCase() === n); return t ? attr(t, 'content') : null; };
  const imgs = [...h.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const noAlt = imgs.filter((t) => { const a = attr(t, 'alt'); return a === null || a.trim() === ''; }).length;
  const text = h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const u = new URL(page.final);
  const links = [...h.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["']/gi)].map((m) => m[1]);
  const internal = links.filter((l) => { try { return new URL(l, u).host === u.host; } catch (e) { return false; } }).length;
  const probe = async (path) => { try { const r = await get(new URL(path, u).toString(), 200000, 1); return r.status === 200 && !/<html/i.test(r.html.slice(0, 500)); } catch (e) { return false; } };
  const [robots, sitemap] = await Promise.all([probe('/robots.txt'), probe('/sitemap.xml')]);
  const title = (h.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  return {
    ok: true,
    url_analysee: page.final,
    limites: "Analyse du code HTML de la page d'accueil uniquement. Rien n'est mesuré sur le rendu réel, la vitesse ressentie, les autres pages ni le positionnement Google. Si le site s'affiche par JavaScript, certains éléments peuvent ne pas être visibles ici.",
    https: u.protocol === 'https:',
    temps_reponse_serveur_ms: page.ms,
    poids_html_ko: Math.round(Buffer.byteLength(h) / 1024) + (page.truncated ? '+ (tronqué)' : ''),
    titre: title ? title.replace(/\s+/g, ' ').trim().slice(0, 160) : null,
    longueur_titre: title ? title.replace(/\s+/g, ' ').trim().length : 0,
    meta_description: meta('description') ? meta('description').slice(0, 220) : null,
    adaptation_mobile_balise_viewport: !!meta('viewport'),
    langue_declaree: (h.match(/<html[^>]*\blang\s*=\s*["']([^"']+)/i) || [])[1] || null,
    nombre_h1: (h.match(/<h1\b/gi) || []).length,
    nombre_h2: (h.match(/<h2\b/gi) || []).length,
    images: imgs.length, images_sans_texte_alternatif: noAlt,
    lien_canonique: /<link\b[^>]*rel\s*=\s*["']canonical/i.test(h),
    partage_reseaux_open_graph: !!meta('og:title'),
    donnees_structurees: /application\/ld\+json/i.test(h),
    nombre_mots_visibles: text ? text.split(' ').length : 0,
    liens_internes: internal,
    robots_txt: robots, sitemap_xml: sitemap,
    favicon: /<link\b[^>]*rel\s*=\s*["'][^"']*icon/i.test(h)
  };
}
module.exports = { analyze, privateIp };
