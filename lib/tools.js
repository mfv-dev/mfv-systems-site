// Outils réellement exécutés pour l'agent. Chaque outil renvoie un résultat confirmé ou une erreur : l'agent ne peut rien annoncer d'autre.
const { sql } = require('./db');
const { send } = require('./mail');
const { analyze } = require('./audit');

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const t = (v, n) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, n);

const AUDIT_DEF = {
  name: 'analyser_site',
  description: "Lance une première analyse automatisée de la page d'accueil d'un site internet (balises, mobile, SEO observable, structure). À appeler seulement quand le visiteur donne l'adresse de son site et souhaite une analyse. Renvoie uniquement des constats réellement mesurés.",
  input_schema: { type: 'object', properties: { url: { type: 'string', description: 'Adresse du site' } }, required: ['url'] }
};
const DEFS = [AUDIT_DEF, {
  name: 'transmettre_a_equipe',
  description: "Transmet à l'équipe MFV la demande du visiteur sous forme de fiche. À n'appeler que si le visiteur a donné son nom et son adresse e-mail ET a accepté d'être recontacté. Ne remplis que ce que le visiteur a réellement dit : n'invente rien, ne déduis jamais un budget.",
  input_schema: {
    type: 'object',
    properties: {
      nom: { type: 'string' }, email: { type: 'string' }, telephone: { type: 'string' }, entreprise: { type: 'string' }, secteur: { type: 'string' },
      besoin: { type: 'string', description: 'Le besoin exprimé' },
      probleme: { type: 'string', description: 'Le problème rencontré' },
      objectif: { type: 'string', description: "L'objectif recherché" },
      services_mfv: { type: 'string', description: 'Services MFV potentiellement pertinents' },
      budget_communique: { type: 'string', description: "Seulement si le visiteur l'a donné lui-même" },
      echeance: { type: 'string' },
      questions_ouvertes: { type: 'string' },
      maturite: { type: 'string', description: 'idée vague, projet défini, prêt à démarrer…' },
      resume: { type: 'string', description: 'Résumé de la conversation en quelques phrases' },
      prochaine_action: { type: 'string' }
    },
    required: ['nom', 'email', 'besoin', 'resume']
  }
}];

async function run(name, input, ctx) {
  if (name === 'analyser_site') {
    try {
      const r = await analyze(String((input || {}).url || '').trim().slice(0, 300));
      await sql().query('INSERT INTO action_log (conv_id,actor,action,ok,detail) VALUES ($1,$2,$3,$4,$5)', [ctx.convId, 'agent', 'analyse_site', !!r.ok, String(r.url_analysee || r.error || '').slice(0, 250)]);
      return r;
    } catch (e) {
      await sql().query('INSERT INTO action_log (conv_id,actor,action,ok,detail) VALUES ($1,$2,$3,$4,$5)', [ctx.convId, 'agent', 'analyse_site', false, String(e.message).slice(0, 250)]);
      return { ok: false, error: "impossible d'analyser cette adresse (" + (e.message || 'erreur') + ')' };
    }
  }
  if (name !== 'transmettre_a_equipe') return { ok: false, error: 'outil inconnu' };
  const i = input || {};
  const email = t(i.email, 160);
  if (!t(i.nom, 120)) return { ok: false, error: 'nom manquant' };
  if (!MAIL.test(email)) return { ok: false, error: 'adresse e-mail invalide' };
  const q = sql();
  const L = {
    name: t(i.nom, 120), email, phone: t(i.telephone, 30), company: t(i.entreprise, 160), sector: t(i.secteur, 120),
    need: t(i.besoin, 1200), problem: t(i.probleme, 800), objective: t(i.objectif, 800), services: t(i.services_mfv, 400),
    budget: t(i.budget_communique, 200), deadline: t(i.echeance, 200), open: t(i.questions_ouvertes, 800), maturity: t(i.maturite, 200),
    summary: t(i.resume, 2000), next: t(i.prochaine_action, 400)
  };
  const row = await q.query(
    `INSERT INTO leads (conv_id,name,email,phone,company,sector,need,problem,objective,services,budget,deadline,open_questions,maturity,summary,next_action)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
    [ctx.convId, L.name, L.email, L.phone, L.company, L.sector, L.need, L.problem, L.objective, L.services, L.budget, L.deadline, L.open, L.maturity, L.summary, L.next]);
  const id = row[0].id;
  const cfg = await q.query("SELECT value FROM settings WHERE key='lead_to'");
  const to = (cfg[0] && typeof cfg[0].value === 'string' && cfg[0].value) || process.env.LEAD_TO || 'contact@mfv-systems.fr';
  const att = await q.query('SELECT name FROM attachments WHERE conv_id=$1 ORDER BY created_at', [ctx.convId]);
  const ln = (label, v) => (v ? label + ' : ' + v : null);
  const body = [
    "Nouvelle demande qualifiée via l'agent du site (fiche n° " + id + ')', '',
    ln('Nom', L.name), ln('E-mail', L.email), ln('Téléphone', L.phone), ln('Entreprise', L.company), ln('Secteur', L.sector), '',
    ln('Besoin', L.need), ln('Problème', L.problem), ln('Objectif', L.objective), ln('Services MFV pertinents', L.services),
    ln('Budget communiqué par le visiteur', L.budget), ln('Échéance', L.deadline), ln('Maturité du projet', L.maturity), ln('Questions à clarifier', L.open), '',
    att.length ? 'Fichiers joints par le visiteur (consultables dans l\'administration de l\'agent) : ' + att.map((a) => a.name).join(', ') : null,
    ln('Résumé', L.summary), ln('Prochaine action recommandée', L.next), '',
    "Le visiteur a accepté d'être recontacté. Répondre à ce message écrit directement à " + L.email + '.'
  ].filter((x) => x !== null).join('\n');
  const ok = await send(to, 'Nouvelle demande via l\'agent : ' + L.name + (L.company ? ' · ' + L.company : ''), body, { replyTo: L.email });
  await q.query('UPDATE leads SET sent_ok=$2, sent_at=CASE WHEN $2 THEN now() END WHERE id=$1', [id, ok]);
  await q.query('INSERT INTO action_log (conv_id,actor,action,ok,detail) VALUES ($1,$2,$3,$4,$5)', [ctx.convId, 'agent', 'lead_transmis', ok, 'fiche ' + id]);
  return ok ? { ok: true, fiche: id } : { ok: false, error: "l'envoi à l'équipe n'a pas abouti" };
}
module.exports = { DEFS, run };
