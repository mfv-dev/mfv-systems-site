// Seul fichier qui connaît le fournisseur de modèle (Anthropic). Pour changer de fournisseur, on ne touche qu'à ce fichier.
// Tarifs en dollars par million de tokens (à confirmer sur la page officielle d'Anthropic ; modifiables ici ou via les réglages).
const PRICES = {
  'claude-haiku-5-5': { in: 0.10, out: 0.50 },
  'claude-sonnet-5-5': { in: 2.00, out: 10.00 }
};
// Réglage de la réflexion interne : chaque modèle a sa forme pour la couper (réponses rapides et peu coûteuses).
const THINKING = { 'claude-sonnet-5-5': { type: 'between_tools' } };
const THINK_OFF = { type: 'disabled' };
const CACHE_WRITE = 1.25; // multiplicateur d'écriture du cache
const CACHE_READ = 0.10;  // multiplicateur de lecture du cache

function cost(model, u) {
  const p = PRICES[model] || PRICES['claude-sonnet-5-5'];
  const inT = u.input_tokens || 0, cw = u.cache_creation_input_tokens || 0, cr = u.cache_read_input_tokens || 0, out = u.output_tokens || 0;
  return (inT * p.in + cw * p.in * CACHE_WRITE + cr * p.in * CACHE_READ + out * p.out) / 1e6;
}

// system : tableau de blocs { text, cache?: true }. messages : [{ role, content }].
async function complete({ model, system, messages, tools, maxTokens = 700, timeoutMs = 25000 }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error('no_key'), { code: 'unavailable' });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const call = (thinking) => fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        thinking,
        system: system.map((b) => (b.cache ? { type: 'text', text: b.text, cache_control: { type: 'ephemeral' } } : { type: 'text', text: b.text })),
        messages,
        ...(tools && tools.length ? { tools } : {})
      })
    });
    let r = await call(THINKING[model] || THINK_OFF);
    if (r.status === 400) {
      // Le modèle réclame l'autre forme : on réessaie une fois avec l'autre réglage.
      const t = await r.clone().text().catch(() => '');
      if (/thinking/i.test(t)) r = await call(/between_tools/.test(t) ? { type: 'between_tools' } : THINK_OFF);
    }
    if (!r.ok) { const t = await r.text().catch(() => ''); throw Object.assign(new Error('upstream ' + r.status + ' ' + t.slice(0, 300)), { code: 'upstream' }); }
    const j = await r.json();
    const text = (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
    const usage = j.usage || {};
    return { text, content: j.content || [], stopReason: j.stop_reason, usage, costUsd: cost(model, usage), model };
  } finally { clearTimeout(timer); }
}

module.exports = { complete, cost, PRICES };
