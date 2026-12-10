// Choix du modèle selon la difficulté de la conversation et le budget mensuel.
const GREETING = /^\s*(bonjour|bonsoir|salut|coucou|hello|hi|hey|hola|ciao|guten tag|hallo|merci|thanks|thank you|ok|d'accord|super|parfait|au revoir|bye)\b[\s!.,?]*$/i;
const COMPLEX = /(projet|application|appli|logiciel|plateforme|saas|crm|erp|automatis|cahier des charges|architecture|api|int[ée]gration|refonte|devis|budget|strat[ée]gie|comparer|diff[ée]rence|pourquoi|comment (faire|mettre|migrer)|migration|s[ée]curit|rgpd|agent ia|rag|sur mesure|custom|project|website|software|automation|quote|proposal|proyecto|presupuesto|projekt|angebot|preventivo)/i;

function route({ message, turns, budgetRatio }) {
  if (budgetRatio >= 1) return { route: 'economy', reason: 'budget' };
  const m = String(message || '');
  if (GREETING.test(m)) return { route: 'economy', reason: 'greeting' };
  if (m.length > 240) return { route: 'premium', reason: 'long' };
  if (COMPLEX.test(m)) return { route: 'premium', reason: 'complex' };
  if (turns >= 6) return { route: 'premium', reason: 'deep_conversation' };
  return { route: 'economy', reason: 'simple' };
}
module.exports = { route };
