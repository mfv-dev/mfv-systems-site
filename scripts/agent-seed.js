// Amorce la base de connaissances de l'agent à partir des faits déjà confirmés.
// Ne remplace jamais une fiche existante (les modifications faites dans l'administration sont conservées).
// Usage : node scripts/agent-seed.js <fichier .env>
const fs = require('fs');
const envFile = process.argv[2];
if (envFile) for (const l of fs.readFileSync(envFile, 'utf8').split('\n')) {
  const m = l.match(/^([A-Z0-9_]+)="?(.*?)"?$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const { neon } = require('@neondatabase/serverless');

// [slug, titre, catégorie, statut, socle permanent, tags, texte]
const E = [
['identite', 'Qui est MFV Systems', 'core', 'confirmed', true, ['mfv','entreprise','presentation'],
 "MFV Systems est un studio technologique : une seule équipe construit des sites web, des logiciels métier, des applications et des agents IA pour des professionnels de plusieurs métiers (hôtellerie, restauration, immobilier, boutiques, entreprises, startups). Principe commun : le client garde la maîtrise de ses données, de son nom de domaine et de ses contenus, avec export complet. L'hôtellerie est une verticale importante, mais MFV n'est pas une entreprise exclusivement hôtelière."],
['niveaux', 'Ce que MFV propose, ce qu'+"'"+'elle peut étudier', 'core', 'confirmed', true, ['regles','perimetre'],
 "Trois niveaux à toujours distinguer. 1) Prestations proposées par MFV (fiches de catégorie service). 2) Produits MFV existants, avec uniquement les fonctionnalités documentées (fiches de catégorie product). 3) Possibilités techniques à étudier : MFV peut étudier le besoin, mais ce n'est ni une offre standard ni une promesse. Une fiche au statut « à étudier » ne doit jamais être présentée comme une prestation commercialisée."],

['site-web', 'Création et refonte de sites internet', 'service', 'confirmed', false, ['site','refonte','vitrine','boutique','ecommerce','web'],
 "MFV crée et refond des sites internet : sites vitrines, boutiques en ligne, refontes. Création sur mesure, identité visuelle, contenus, photo et vidéo via MFV Studio. Un site peut être relié à des outils (réservation, paiement, CRM) selon le projet."],
['logiciels-sur-mesure', 'Logiciels, plateformes et applications sur mesure', 'service', 'confirmed', false, ['logiciel','saas','crm','application','app','plateforme','outil metier','developpement'],
 "MFV conçoit et développe des logiciels sur mesure : SaaS, CRM, outils métier, plateformes. Applications sur mesure pour App Store, Play Store, Windows, macOS, Linux et navigateur. Un CRM sur mesure peut couvrir le suivi clients, le pipeline commercial, les automatisations, l'e-mail et des tableaux de bord. Chaque projet démarre par un cadrage."],
['ia-automatisation', 'Intelligence artificielle et automatisation', 'service', 'confirmed', false, ['ia','agent','automatisation','chatbot','email','workflow','api','integration'],
 "MFV conçoit des agents IA : ils répondent aux clients, trient les e-mails, préparent les relances, jour et nuit, et sont intégrés aux outils de l'entreprise. MFV réalise aussi des automatisations de processus, des intégrations techniques et des interconnexions via API."],
['seo-visibilite', 'Référencement et visibilité', 'service', 'confirmed', false, ['seo','referencement','google','geo','visibilite','fiche google','publicite','ads'],
 "MFV travaille le référencement naturel, la visibilité dans les assistants IA, la fiche Google et la publicité. Côté hôtellerie, MFV Insight regroupe l'analyse du parcours de réservation et des paniers abandonnés (Insight Analytics) et les services de référencement, Google Ads, fiche Google, optimisation de la conversion et reporting (Insight Growth, réalisés par les équipes MFV)."],
['contenu-creatif', 'Contenu, direction artistique et création', 'service', 'confirmed', false, ['contenu','video','visuel','branding','identite','direction artistique','reseaux sociaux'],
 "MFV réalise du contenu IA : vidéos de marque, visuels produits, films d'identité. Ainsi que de l'identité visuelle, de la direction artistique et des supports créatifs, via MFV Studio (offre indépendante des autres produits)."],
['marketing-digital', 'Marketing digital et acquisition', 'service', 'confirmed', false, ['marketing','acquisition','campagne','publicite','ads'],
 "MFV accompagne l'acquisition et la visibilité digitale (référencement, publicité, fiche Google). Le détail d'une stratégie d'acquisition se définit après un échange sur les objectifs de l'entreprise."],
['meta-ads', 'Campagnes Meta Ads, retargeting et génération de prospects', 'service', 'to_study', false, ['meta','facebook','instagram','retargeting','prospects'],
 "À étudier selon le besoin : MFV n'a pas de fiche d'offre détaillée sur ces campagnes. Ne pas les présenter comme une prestation standard. Proposer d'en parler avec l'équipe."],
['erp', 'ERP', 'service', 'to_study', false, ['erp','gestion integree'],
 "À étudier : MFV développe des logiciels et CRM sur mesure, mais n'a pas d'offre ERP standard. Ne pas promettre un ERP. Proposer un échange pour étudier le besoin."],

['book', 'MFV Book (hôtellerie)', 'product', 'confirmed', false, ['book','reservation directe','moteur','hotel','commission'],
 "MFV Book est le moteur de réservation directe, intégré au site de l'hôtel. Le voyageur réserve et paie en ligne, les fonds vont directement sur le compte de l'hôtel, la réservation est créée dans son PMS, aucune commission MFV. Deux manières de l'avoir : le moteur seul (greffé sur le site existant) ou le moteur avec la création ou la refonte du site."],
['stay', 'MFV Stay, le PMS (hôtellerie)', 'product', 'confirmed', false, ['stay','pms','hotel','planning','chambres'],
 "MFV Stay est le PMS pensé pour les hôtels indépendants : tableau de bord, chambres, planning sur 14 jours, réservations, paiements, CRM clients, tâches et main courante, recherche universelle. Quatre rôles (propriétaire, manager, réception, ménage). Il fonctionne seul et se branche en option au site, aux plateformes et aux e-mails. Les données de chaque hôtel sont cloisonnées."],
['studio', 'MFV Studio', 'product', 'confirmed', false, ['studio','site','identite','photo','video'],
 "MFV Studio : création de sites sur mesure, identité visuelle, contenus, photo et vidéo, production créative assistée par IA, pour les hôtels et pour d'autres secteurs. Offre indépendante des autres produits."],
['insight', 'MFV Insight', 'product', 'confirmed', false, ['insight','analytics','seo','ads','conversion'],
 "MFV Insight : analyse du parcours de réservation et des paniers abandonnés (Insight Analytics), et référencement, Google Ads, fiche Google, optimisation de la conversion, reporting (Insight Growth, une offre de services réalisée par les équipes MFV)."],
['pos', 'MFV POS, la caisse du restaurant', 'product', 'confirmed', false, ['pos','caisse','restaurant','restauration','encaissement','cuisine'],
 "MFV POS est la caisse du restaurant : plan de salle sur tablette, commande à la table, écran cuisine, encaissement, note imputable sur la chambre d'un hôtel équipé de MFV Stay, une seule clôture et un seul rapport PDF par jour pour l'hôtel et le restaurant. Ne jamais dire qu'il est certifié ou conforme à une norme fiscale, qu'il fonctionne sans Internet, qu'il est compatible avec un matériel précis ou relié à un terminal de carte : proposer d'en parler lors d'une démonstration. Ni prix ni date."],
['table', 'MFV Table (restauration)', 'product', 'confirmed', false, ['table','restaurant','reservation','restaurateur'],
 "MFV Table est un logiciel fait pour les restaurateurs eux-mêmes, leur outil de travail au quotidien. Le restaurateur y gère ses réservations, voit l'état de chaque table, sait quelle table a payé et qui a encaissé. Ses clients peuvent aussi réserver en ligne, à toute heure, depuis son site et sa fiche Google, avec un module à ses couleurs. Présenter d'abord le logiciel du restaurateur pour gérer son service, puis seulement la réservation en ligne. Ne détailler aucune autre fonction."],
['prospect', 'MFV Prospect (immobilier)', 'product', 'confirmed', false, ['prospect','immobilier','prospection','parcelle','agence immobiliere','pige'],
 "MFV Prospect est un logiciel de prospection pour les agents immobiliers : à partir d'une adresse, il retrouve la parcelle, les ventes passées et les sociétés propriétaires ; ventes constatées ; recherches enregistrées avec alertes ; pige d'annonces par import (pas de flux temps réel) ; historique du dossier ; relié au CRM. La couverture géographique se configure selon la région voulue. Les propriétaires affichés sont des personnes morales. Ne pas promettre de flux d'annonces en temps réel."],
['estate', 'MFV Estate (immobilier)', 'product', 'confirmed', false, ['estate','crm immobilier','mandat','acquereur','agence immobiliere'],
 "MFV Estate est le CRM des agences immobilières : biens, acquéreurs et mandats au même endroit, rapprochements entre biens et acquéreurs, relances automatiques, e-mails conservés avec résumé et proposition de réponse, mandats et offres générés, fiche et dossier de commercialisation en PDF (y compris pour un immeuble à plusieurs niveaux), publication d'un bien sur le site d'agence. Outil conçu sur mesure à partir d'un cadrage, construit avec les professionnels."],

['secteurs', 'Secteurs accompagnés', 'sector', 'confirmed', false, ['secteur','metier','hotel','restaurant','immobilier','boutique','startup','entreprise'],
 "Hôtellerie (Book, Stay, Studio, Insight). Restauration (Table, POS). Immobilier (Prospect, Estate). Entreprises : site web, référencement, CRM sur mesure, automatisations, logiciels et agents IA. Boutiques : vente en ligne, visibilité locale sur Google, lien avec les clients. Startups : conception et développement d'un SaaS ou d'une application."],

['ebauche-gratuite', 'Première ébauche visuelle gratuite (sites)', 'offer', 'confirmed', false, ['ebauche','maquette','gratuit','gratuite','site'],
 "Pour certains projets de création ou de refonte de site, MFV peut préparer une première ébauche visuelle gratuite, après validation par l'équipe. C'est uniquement une première direction visuelle ou maquette préliminaire : pas un site complet, pas de développement fonctionnel, pas d'intégration, pas de livrables sources, pas de révisions illimitées. Ne jamais la garantir : comprendre d'abord le projet, l'activité, les objectifs et l'univers visuel, puis proposer de transmettre la demande à l'équipe pour validation. Pour les logiciels, applications, agents IA et projets complexes, ne pas proposer de gratuité : proposer une première réflexion, une étude préliminaire ou un échange avec l'équipe. Conditions précises : à compléter par MFV dans l'administration."],
['tarifs', 'Tarifs et paiement', 'policy', 'confirmed', false, ['prix','tarif','devis','cout','budget','paiement'],
 "Chaque projet est chiffré après un premier échange, avec un paiement initial unique. Ne jamais donner de prix ni de fourchette. Pour un devis : comprendre le besoin, puis proposer un échange avec l'équipe."],
['donnees', 'Données et RGPD', 'policy', 'confirmed', false, ['rgpd','donnees','hebergement','confidentialite'],
 "Données hébergées en Europe, traitement conforme au RGPD. Le client reste responsable de traitement, MFV agit comme sous-traitant."],
['mise-en-route', 'Calendrier de mise en route', 'policy', 'confirmed', false, ['delai','calendrier','mise en route','planning'],
 "Le calendrier est donné au cadrage, selon le périmètre. Ne jamais annoncer un délai. Pour l'hôtellerie : les plateformes comme Booking et Expedia ne sont pas coupées."],
['reprise-site', 'Reprise d’un site géré par une autre agence', 'policy', 'confirmed', false, ['reprise','site existant','agence','nom de domaine','hebergement'],
 "MFV peut créer ou refondre un site sur mesure. Savoir si l'on peut reprendre la gestion d'un site déjà tenu par une autre agence dépend du site, de l'hébergement et des accès : ne jamais confirmer à l'avance. Rappeler que le nom de domaine et les contenus appartiennent au client, et proposer un échange de 30 minutes."],
['commissions-hotel', 'Commissions des plateformes (hôtellerie seulement)', 'policy', 'confirmed', false, ['commission','ota','booking','expedia','loi macron','hotel'],
 "Les hôtels reversent en moyenne 17 % de commission à chaque réservation passée par une OTA (moyenne observée par Coach Omnium). MFV ne prend aucune commission sur les réservations directes. Depuis la loi Macron de 2015 (article L311-5-2 du Code du tourisme), l'hôtelier peut proposer de meilleures conditions sur son propre site. À évoquer uniquement pour une question d'hôtellerie."],
['equipe', 'Équipe et contact', 'core', 'confirmed', false, ['equipe','contact','direction','demo','rendez-vous'],
 "Direction : Amaury Finaz de Villaine (président), Thomas Finaz de Villaine (direction commerciale et stratégie), Yassmine Meyer (direction marque et produit). Sébastien Narboni est directeur technique. Contact : démonstration de 30 minutes sans engagement sur la page /demo, message sur la page /contact, ou contact@mfv-systems.fr."],
];

(async () => {
  const q = neon(process.env.AGENT_DATABASE_URL_UNPOOLED || process.env.AGENT_DATABASE_URL);
  let n = 0;
  for (const [slug, title, category, status, always, tags, body] of E) {
    const r = await q.query(
      `INSERT INTO kb_entries (slug,title,body,category,status,always_on,tags,updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,'seed') ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [slug, title, body, category, status, always, tags]);
    n += r.length;
  }
  await q.query(`INSERT INTO settings (key,value,updated_by) VALUES
    ('monthly_budget_usd','50','seed'),('model_economy','"claude-haiku-5-5"','seed'),('model_premium','"claude-sonnet-5-5"','seed'),
    ('lead_to','""','seed') ON CONFLICT (key) DO NOTHING`);
  const c = await q.query('select status, count(*)::int n from kb_entries group by 1 order by 1');
  console.log('ajoutées:', n, JSON.stringify(c));
})().catch((e) => { console.error('ERREUR', e.message); process.exit(1); });
