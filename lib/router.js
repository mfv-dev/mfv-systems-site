// Choix du modèle selon la difficulté de la conversation et le budget mensuel.
const GREETING = /^\s*(bonjour|bonsoir|salut|coucou|hello|hi|hey|hola|ciao|guten tag|hallo|merci|thanks|thank you|ok|d'accord|super|parfait|au revoir|bye)\b[\s!.,?]*$/i;
const COMPLEX = /(\b(projet|application|appli|logiciel|plateforme|saas|crm|erp|api|rag|rgpd|custom|project|website|software|quote|proposal|proyecto|presupuesto|projekt|angebot|preventivo|devis|budget|refonte|migration)\b|automatis|cahier des charges|architecture|int[ée]gration|strat[ée]gie|comparer|diff[ée]rence|pourquoi|comment (faire|mettre|migrer)|s[ée]curit|agent ia|sur mesure|automation)/i;

function route({ message, turns, budgetRatio, hasFiles }) {
  if (budgetRatio >= 1) return { route: 'economy', reason: 'budget' };
  if (hasFiles) return { route: 'premium', reason: 'files' };
  const m = String(message || '');
  if (GREETING.test(m)) return { route: 'economy', reason: 'greeting' };
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(m)) return { route: 'premium', reason: 'lead' };
  if (m.length > 240) return { route: 'premium', reason: 'long' };
  if (COMPLEX.test(m)) return { route: 'premium', reason: 'complex' };
  if (turns >= 6) return { route: 'premium', reason: 'deep_conversation' };
  return { route: 'economy', reason: 'simple' };
}
module.exports = { route };
