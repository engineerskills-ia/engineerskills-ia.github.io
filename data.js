/* =====================================================================
   ENGINEERSKILLS IA — BASE DE DONNÉES (version 2, sources officielles)
   ---------------------------------------------------------------------
   Scores d'exposition : OIT, indice mondial d'exposition des métiers à
   l'IA générative (Gmyrek et al., 2025, ILO Working Paper 140, licence
   CC BY 4.0). Score de 0 à 100 = score OIT (0 à 1) × 100.
   Intitulés français des groupes CITP-08 : classification ESCO
   (Commission européenne).
   Fiches métiers françaises : ROME 4.0, France Travail (Licence Ouverte),
   fichier rome-metiers.js.
   Les tâches en français sont une adaptation de ENGINEERSKILLS IA
   (voir la page Méthodologie).

   Pour ajouter un métier : copier une ligne de METIERS, indiquer son
   code CITP-08 (isco) et ses formations. Les tâches et les scores sont
   repris automatiquement du groupe OIT correspondant (fichier oit-metiers.js).
   ===================================================================== */

const AXES = [
  { id: "tech",  nom: "Fondamentaux techniques" },
  { id: "ia",    nom: "Maîtrise des outils IA" },
  { id: "data",  nom: "Données & numérique" },
  { id: "crit",  nom: "Esprit critique & jugement" },
  { id: "rel",   nom: "Relationnel & management" },
  { id: "adapt", nom: "Adaptabilité & apprentissage" }
];

const SECTEURS = [
  { id: "ing",  nom: "Ingénierie",               icone: "gear" },
  { id: "ind",  nom: "Industrie & maintenance",  icone: "wrench" },
  { id: "btp",  nom: "BTP & construction",       icone: "crane" },
  { id: "nrj",  nom: "Énergie & environnement",  icone: "bolt" },
  { id: "num",  nom: "Numérique & informatique", icone: "code" },
  { id: "fin",  nom: "Finance & comptabilité",   icone: "coin" },
  { id: "com",  nom: "Commerce & marketing",     icone: "cart" },
  { id: "rh",   nom: "RH & administration",      icone: "people" },
  { id: "sante",nom: "Santé",                    icone: "heart" },
  { id: "jur",  nom: "Juridique",                icone: "scale" },
  { id: "log",  nom: "Logistique & transport",   icone: "truck" },
  { id: "edu",  nom: "Éducation & formation",    icone: "book" }
];

/* Métiers : id, secteur, nom, code ROME 4.0 (France Travail), code CITP-08 (isco), correspondance (ESCO ou manuelle), formations recommandées */
const METIERS = [
  /* Ingénierie */
  {"id": "ing-civil", "s": "ing", "n": "Ingénieur génie civil", "rome": "F1111", "isco": "2142", "map": "ESCO", "f": ["I1", "B3", "I6", "T2"]},
  {"id": "ing-affaires", "s": "ing", "n": "Ingénieur d'affaires", "rome": "H1102", "isco": "2433", "map": "ESCO", "f": ["C3", "T9", "I6", "T1"]},
  {"id": "ing-info", "s": "ing", "n": "Ingénieur informatique", "rome": "M1818", "isco": "2512", "map": "ESCO", "f": ["N1", "N2", "I5", "T2"]},
  {"id": "ing-methodes", "s": "ing", "n": "Ingénieur méthodes", "rome": "H1402", "isco": "2141", "map": "ESCO", "f": ["I7", "D1", "I4", "T3"]},
  {"id": "ing-elec", "s": "ing", "n": "Ingénieur électrique", "rome": "F1141", "isco": "2151", "map": "ESCO", "f": ["E1", "I2", "I5", "I8"]},
  {"id": "ing-meca", "s": "ing", "n": "Ingénieur mécanique / conception", "rome": "H1206", "isco": "2144", "map": "ESCO", "f": ["I3", "I8", "I4", "T2"]},
  {"id": "ing-energie", "s": "ing", "n": "Ingénieur énergie", "rome": "F1113", "isco": "2151", "map": "manuelle", "f": ["E3", "E1", "E2", "I8"]},
  {"id": "ing-env", "s": "ing", "n": "Ingénieur environnement / HSE", "rome": "H1302", "isco": "2143", "map": "ESCO", "f": ["E2", "T5", "T3", "T6"]},
  {"id": "ing-aero", "s": "ing", "n": "Ingénieur aéronautique", "rome": "H1206", "isco": "2144", "map": "ESCO", "f": ["I3", "N1", "I5", "T2"]},
  {"id": "ing-qualite", "s": "ing", "n": "Ingénieur qualité", "rome": "H1520", "isco": "2141", "map": "manuelle", "f": ["I4", "I7", "T3", "T5"]},
  /* Industrie & maintenance */
  {"id": "ind-techmaint", "s": "ind", "n": "Technicien de maintenance", "rome": "I1304", "isco": "7233", "map": "ESCO", "f": ["I2", "D2", "D3", "T1"]},
  {"id": "ind-respmaint", "s": "ind", "n": "Responsable maintenance", "rome": "I1102", "isco": "1321", "map": "manuelle", "f": ["I2", "D2", "T7", "T3"]},
  {"id": "ind-tn", "s": "ind", "n": "Ingénieur travaux neufs", "rome": "I1102", "isco": "2142", "map": "ESCO", "f": ["I6", "I1", "T1", "D3"]},
  {"id": "ind-conducteur", "s": "ind", "n": "Conducteur de ligne de production", "rome": "H2102", "isco": "3122", "map": "ESCO", "f": ["D1", "I4", "T1", "T8"]},
  /* BTP & construction */
  {"id": "btp-condtx", "s": "btp", "n": "Conducteur de travaux", "rome": "F1201", "isco": "1323", "map": "ESCO", "f": ["B1", "I6", "D3", "T7"]},
  {"id": "btp-projeteur", "s": "btp", "n": "Dessinateur-projeteur BIM", "rome": "F1104", "isco": "3118", "map": "ESCO", "f": ["I1", "T1", "T3", "T8"]},
  {"id": "btp-eco", "s": "btp", "n": "Économiste de la construction", "rome": "F1120", "isco": "3112", "map": "manuelle", "f": ["B2", "B3", "T1", "T2"]},
  {"id": "btp-chef", "s": "btp", "n": "Chef de chantier", "rome": "F1202", "isco": "3123", "map": "ESCO", "f": ["B1", "D3", "T1", "T7"]},
  /* Énergie & environnement */
  {"id": "nrj-manager", "s": "nrj", "n": "Energy manager", "rome": "F1113", "isco": "1349", "map": "ESCO", "f": ["E3", "E1", "T3", "T6"]},
  {"id": "nrj-cvc", "s": "nrj", "n": "Technicien CVC / génie climatique", "rome": "I1316", "isco": "7127", "map": "manuelle", "f": ["E3", "I2", "T1", "D3"]},
  {"id": "nrj-enr", "s": "nrj", "n": "Chargé de projets énergies renouvelables", "rome": "H1237", "isco": "2151", "map": "manuelle", "f": ["E1", "E2", "F1", "I6"]},
  {"id": "nrj-rse", "s": "nrj", "n": "Consultant RSE / carbone", "rome": "M1406", "isco": "2143", "map": "ESCO", "f": ["E2", "T5", "T3", "T9"]},
  /* Numérique & informatique */
  {"id": "num-dev", "s": "num", "n": "Développeur web", "rome": "M1855", "isco": "2513", "map": "ESCO", "f": ["N1", "N3", "T2", "T8"]},
  {"id": "num-data", "s": "num", "n": "Data analyst", "rome": "M1419", "isco": "2511", "map": "ESCO", "f": ["T3", "N2", "T2", "T9"]},
  {"id": "num-support", "s": "num", "n": "Technicien support informatique", "rome": "I1404", "isco": "3512", "map": "manuelle", "f": ["I5", "T1", "T4", "C2"]},
  {"id": "num-cdp", "s": "num", "n": "Chef de projet informatique", "rome": "M1853", "isco": "1330", "map": "ESCO", "f": ["N2", "I6", "T7", "T6"]},
  /* Finance & comptabilité */
  {"id": "fin-compta", "s": "fin", "n": "Comptable", "rome": "M1203", "isco": "2411", "map": "ESCO", "f": ["F1", "F2", "T4", "T3"]},
  {"id": "fin-cdg", "s": "fin", "n": "Contrôleur de gestion", "rome": "M1204", "isco": "2421", "map": "ESCO", "f": ["F1", "T3", "T2", "T9"]},
  {"id": "fin-banque", "s": "fin", "n": "Conseiller bancaire", "rome": "C1206", "isco": "3312", "map": "ESCO", "f": ["F3", "C2", "T5", "T1"]},
  {"id": "fin-audit", "s": "fin", "n": "Auditeur", "rome": "M1202", "isco": "2411", "map": "ESCO", "f": ["F2", "J2", "T2", "T3"]},
  /* Commerce & marketing */
  {"id": "com-mkt", "s": "com", "n": "Chargé de marketing / communication", "rome": "M1705", "isco": "2431", "map": "ESCO", "f": ["C1", "T5", "T3", "T2"]},
  {"id": "com-commercial", "s": "com", "n": "Commercial terrain", "rome": "D1113", "isco": "3322", "map": "ESCO", "f": ["C3", "C2", "T1", "T9"]},
  {"id": "com-client", "s": "com", "n": "Conseiller relation client", "rome": "D1408", "isco": "4222", "map": "manuelle", "f": ["C2", "T9", "T1", "T8"]},
  {"id": "com-ecom", "s": "com", "n": "Responsable e-commerce", "rome": "E1113", "isco": "1221", "map": "ESCO", "f": ["C1", "T3", "T4", "L1"]},
  /* RH & administration */
  {"id": "rh-recrut", "s": "rh", "n": "Chargé de recrutement", "rome": "M1502", "isco": "2423", "map": "ESCO", "f": ["R1", "T5", "T2", "T9"]},
  {"id": "rh-paie", "s": "rh", "n": "Gestionnaire de paie", "rome": "M1507", "isco": "4313", "map": "ESCO", "f": ["F2", "T4", "T5", "T3"]},
  {"id": "rh-assistant", "s": "rh", "n": "Assistant(e) de direction", "rome": "M1604", "isco": "3343", "map": "ESCO", "f": ["R2", "T1", "T4", "T8"]},
  {"id": "rh-rrh", "s": "rh", "n": "Responsable RH", "rome": "M1503", "isco": "1212", "map": "ESCO", "f": ["R3", "T6", "R1", "T5"]},
  /* Santé */
  {"id": "sante-ide", "s": "sante", "n": "Infirmier(e)", "rome": "J1506", "isco": "2221", "map": "ESCO", "f": ["S2", "T1", "T2", "T8"]},
  {"id": "sante-radio", "s": "sante", "n": "Médecin radiologue", "rome": "J1118", "isco": "2212", "map": "ESCO", "f": ["S1", "T2", "T5", "T8"]},
  {"id": "sante-secr", "s": "sante", "n": "Secrétaire médical(e)", "rome": "M1609", "isco": "3344", "map": "ESCO", "f": ["R2", "S2", "T4", "T1"]},
  {"id": "sante-pharma", "s": "sante", "n": "Pharmacien d'officine", "rome": "J1202", "isco": "2262", "map": "ESCO", "f": ["S1", "S2", "T9", "T3"]},
  /* Juridique */
  {"id": "jur-juriste", "s": "jur", "n": "Juriste d'entreprise", "rome": "K1903", "isco": "2611", "map": "manuelle", "f": ["J1", "J2", "T5", "T2"]},
  {"id": "jur-avocat", "s": "jur", "n": "Avocat", "rome": "K1915", "isco": "2611", "map": "ESCO", "f": ["J1", "T2", "T9", "T5"]},
  {"id": "jur-paralegal", "s": "jur", "n": "Assistant juridique", "rome": "M1612", "isco": "3411", "map": "ESCO", "f": ["J1", "T4", "T1", "T8"]},
  {"id": "jur-dpo", "s": "jur", "n": "Délégué à la protection des données (DPO)", "rome": "K1906", "isco": "2619", "map": "manuelle", "f": ["J2", "T5", "I5", "T6"]},
  /* Logistique & transport */
  {"id": "log-appro", "s": "log", "n": "Approvisionneur / supply planner", "rome": "N1303", "isco": "3323", "map": "ESCO", "f": ["L1", "T3", "T4", "T9"]},
  {"id": "log-prep", "s": "log", "n": "Préparateur de commandes / cariste", "rome": "N1103", "isco": "9333", "map": "ESCO", "f": ["L2", "D3", "T8", "T1"]},
  {"id": "log-entrepot", "s": "log", "n": "Responsable d'entrepôt", "rome": "N1302", "isco": "1324", "map": "ESCO", "f": ["L2", "L1", "T7", "T6"]},
  {"id": "log-transport", "s": "log", "n": "Exploitant transport", "rome": "N4203", "isco": "4323", "map": "manuelle", "f": ["L1", "T4", "T9", "T3"]},
  /* Éducation & formation */
  {"id": "edu-formateur", "s": "edu", "n": "Formateur professionnel", "rome": "K2111", "isco": "2424", "map": "ESCO", "f": ["P1", "P2", "T1", "T2"]},
  {"id": "edu-ec", "s": "edu", "n": "Enseignant-chercheur en école d'ingénieurs", "rome": "K2108", "isco": "2310", "map": "ESCO", "f": ["P1", "P2", "T2", "T5"]},
  {"id": "edu-cep", "s": "edu", "n": "Conseiller en évolution professionnelle", "rome": "K1801", "isco": "2423", "map": "ESCO", "f": ["P2", "R3", "T1", "T9"]},
  {"id": "edu-rp", "s": "edu", "n": "Responsable pédagogique", "rome": "K2102", "isco": "2351", "map": "ESCO", "f": ["P1", "P2", "R3", "T6"]}
];

/* Formations : id, nom, secteurs ("all" = tous), durée (h), niveau, objectif, programme, axes travaillés */
const FORMATIONS = [
  /* Transversales */
  { id: "T1", n: "IA générative au travail : bien s'en servir", s: ["all"], d: 14, l: "Débutant",
    o: "Utiliser les assistants IA pour gagner du temps sans perdre en qualité.",
    p: ["Comprendre comment fonctionne un modèle de langage", "Rédiger des demandes efficaces", "Vérifier et sourcer les réponses", "Cas pratiques dans son métier"], c: ["ia"] },
  { id: "T2", n: "Esprit critique face à l'IA", s: ["all"], d: 10, l: "Tous niveaux",
    o: "Repérer les erreurs de l'IA et garder la responsabilité de ses décisions.",
    p: ["Biais et hallucinations", "Croiser les sources", "Valider un livrable produit avec l'IA", "Responsabilité professionnelle"], c: ["crit"] },
  { id: "T3", n: "Culture des données", s: ["all"], d: 21, l: "Débutant",
    o: "Lire, préparer et exploiter des données pour décider.",
    p: ["Collecter et nettoyer des données", "Indicateurs et tableaux de bord", "Lire une statistique sans se tromper", "Qualité et gouvernance des données"], c: ["data"] },
  { id: "T4", n: "Automatiser sans coder", s: ["all"], d: 14, l: "Intermédiaire",
    o: "Automatiser ses tâches répétitives avec des outils no-code.",
    p: ["Repérer les tâches automatisables", "Outils no-code (Power Automate, Make…)", "Construire un premier flux", "Mesurer le gain de temps"], c: ["ia", "data"] },
  { id: "T5", n: "Réglementation de l'IA : AI Act et RGPD", s: ["all"], d: 7, l: "Tous niveaux",
    o: "Utiliser l'IA dans le respect du cadre légal européen.",
    p: ["Classement des systèmes d'IA par niveau de risque", "Obligations des utilisateurs", "Données personnelles et IA", "Rédiger une charte d'usage interne"], c: ["crit"] },
  { id: "T6", n: "Piloter le changement lié à l'IA", s: ["all"], d: 14, l: "Intermédiaire",
    o: "Accompagner une équipe ou une organisation dans l'adoption de l'IA.",
    p: ["Diagnostiquer l'impact sur les postes", "Accompagner les équipes", "Communiquer sur la transformation", "Suivre l'adoption"], c: ["rel", "adapt"] },
  { id: "T7", n: "Manager une équipe augmentée par l'IA", s: ["all"], d: 14, l: "Confirmé",
    o: "Organiser le travail entre les personnes et les outils d'IA.",
    p: ["Répartir les tâches entre humain et IA", "Contrôler la qualité", "Développer les compétences de l'équipe", "Indicateurs de pilotage"], c: ["rel"] },
  { id: "T8", n: "Apprendre à apprendre", s: ["all"], d: 7, l: "Tous niveaux",
    o: "Se former en continu tout au long de sa carrière.",
    p: ["Organiser sa veille métier", "Construire son plan de développement", "Microlearning et pratique", "S'appuyer sur son réseau"], c: ["adapt"] },
  { id: "T9", n: "Communication et négociation", s: ["all"], d: 14, l: "Tous niveaux",
    o: "Renforcer les compétences relationnelles que l'IA ne remplace pas.",
    p: ["Écoute active", "Argumenter et convaincre", "Gérer les désaccords", "Négocier gagnant-gagnant"], c: ["rel"] },

  /* Ingénierie */
  { id: "I1", n: "BIM et jumeaux numériques", s: ["ing", "btp", "ind"], d: 21, l: "Intermédiaire",
    o: "Exploiter la maquette numérique sur tout le cycle de vie d'un ouvrage.",
    p: ["Standards et échanges de données (IFC)", "Modélisation et détection de conflits", "Du nuage de points à la maquette", "Jumeau numérique pour l'exploitation"], c: ["tech", "data"] },
  { id: "I2", n: "Maintenance prédictive par l'IA", s: ["ing", "ind", "nrj"], d: 21, l: "Intermédiaire",
    o: "Anticiper les pannes grâce aux capteurs et à l'analyse de données.",
    p: ["Capteurs et acquisition de données", "Analyse vibratoire et thermique", "Modèles de prédiction de panne", "Intégrer les alertes dans la GMAO"], c: ["tech", "data"] },
  { id: "I3", n: "Simulation et conception générative", s: ["ing"], d: 21, l: "Confirmé",
    o: "Utiliser l'IA pour explorer et valider des solutions de conception.",
    p: ["Optimisation topologique", "Conception générative", "Valider un résultat de simulation", "Corrélation essais-calcul"], c: ["tech", "ia"] },
  { id: "I4", n: "Vision industrielle et contrôle qualité par IA", s: ["ing", "ind"], d: 14, l: "Intermédiaire",
    o: "Mettre en place une inspection automatique fiable.",
    p: ["Caméras et éclairage industriels", "Principes de la vision par IA", "Mesurer la fiabilité d'un modèle", "Déploiement sur une ligne"], c: ["tech", "ia"] },
  { id: "I5", n: "Cybersécurité des systèmes industriels et numériques", s: ["ing", "ind", "num", "jur"], d: 14, l: "Intermédiaire",
    o: "Protéger les systèmes connectés et les données.",
    p: ["Menaces et attaques courantes", "Sécurité des automates et réseaux", "IA pour la détection d'intrusion", "Plan de réponse à incident"], c: ["tech", "data"] },
  { id: "I6", n: "Gestion de projet augmentée par l'IA", s: ["ing", "btp", "ind", "num", "nrj"], d: 14, l: "Intermédiaire",
    o: "Piloter coûts, délais et risques avec l'aide de l'IA.",
    p: ["Planification assistée", "Analyse prédictive des risques", "Reporting automatisé", "Garder la main sur les arbitrages"], c: ["rel", "ia"] },
  { id: "I7", n: "Lean 4.0 et amélioration continue", s: ["ing", "ind"], d: 14, l: "Intermédiaire",
    o: "Combiner les méthodes Lean et les données temps réel.",
    p: ["Rappels DMAIC et Lean", "Collecte automatique des données terrain", "Management visuel numérique", "Résolution de problèmes en équipe"], c: ["tech", "data"] },
  { id: "I8", n: "Python pour l'ingénieur", s: ["ing", "num", "nrj"], d: 28, l: "Débutant",
    o: "Automatiser ses calculs et analyses avec un langage simple.",
    p: ["Bases du langage", "Traiter des fichiers Excel et CSV", "Graphiques et rapports", "Premiers modèles prédictifs"], c: ["data", "ia"] },

  /* Industrie */
  { id: "D1", n: "Robotique collaborative", s: ["ind", "ing"], d: 14, l: "Intermédiaire",
    o: "Intégrer et programmer des cobots en sécurité.",
    p: ["Types de cobots et applications", "Programmation par apprentissage", "Analyse de risques homme-machine", "Mesurer le gain de productivité"], c: ["tech"] },
  { id: "D2", n: "GMAO et données de maintenance", s: ["ind", "nrj"], d: 14, l: "Débutant",
    o: "Fiabiliser les données de maintenance pour mieux décider.",
    p: ["Structurer l'arborescence des équipements", "Saisie efficace (mobile, voix)", "Indicateurs MTBF, MTTR, disponibilité", "Préparer la maintenance prédictive"], c: ["data", "tech"] },
  { id: "D3", n: "Sécurité et prévention à l'ère des capteurs", s: ["ind", "btp", "log", "nrj"], d: 7, l: "Tous niveaux",
    o: "Utiliser les outils connectés pour mieux prévenir les accidents.",
    p: ["Analyse des risques au poste", "Capteurs et équipements connectés", "Analyse des presque-accidents", "Culture sécurité et rôle du manager"], c: ["tech", "rel"] },

  /* BTP */
  { id: "B1", n: "Conduite de travaux numérique", s: ["btp"], d: 14, l: "Intermédiaire",
    o: "Piloter un chantier avec les outils numériques et l'IA.",
    p: ["Planning et suivi d'avancement", "Relevés par drone et photo", "Comptes rendus automatisés", "Coordination par la maquette"], c: ["tech", "ia"] },
  { id: "B2", n: "Métrés et chiffrage automatisés", s: ["btp"], d: 14, l: "Intermédiaire",
    o: "Extraire les quantités de la maquette et contrôler les résultats.",
    p: ["Quantitatifs depuis la maquette BIM", "Bases de prix et IA", "Contrôler un chiffrage automatique", "Analyse comparative des offres"], c: ["data", "crit"] },
  { id: "B3", n: "Construction bas carbone (RE2020, ACV)", s: ["btp", "nrj", "ing"], d: 14, l: "Intermédiaire",
    o: "Concevoir et justifier des ouvrages à faible empreinte.",
    p: ["Cadre RE2020", "Analyse de cycle de vie", "Matériaux biosourcés et réemploi", "Outils de calcul et vérification"], c: ["tech", "crit"] },

  /* Énergie */
  { id: "E1", n: "Smart grids et pilotage énergétique", s: ["nrj", "ing"], d: 21, l: "Intermédiaire",
    o: "Comprendre et piloter les réseaux électriques intelligents.",
    p: ["Architecture des réseaux intelligents", "Intégration des énergies renouvelables", "Prévision de production et de consommation", "Flexibilité et stockage"], c: ["tech", "data"] },
  { id: "E2", n: "Bilan carbone et plan de décarbonation", s: ["nrj", "ing", "ind", "fin"], d: 14, l: "Débutant",
    o: "Mesurer les émissions et construire un plan d'action crédible.",
    p: ["Scopes 1, 2 et 3", "Collecte et contrôle des données", "Reporting CSRD", "Construire une trajectoire de réduction"], c: ["data", "crit"] },
  { id: "E3", n: "Efficacité énergétique et IA", s: ["nrj", "ing", "btp", "ind"], d: 14, l: "Intermédiaire",
    o: "Réduire les consommations des bâtiments et procédés.",
    p: ["Comptage et suivi des consommations", "Optimisation CVC et GTB", "Détection automatique des dérives", "Mesure et vérification des gains"], c: ["tech", "data"] },

  /* Numérique */
  { id: "N1", n: "Développer avec un assistant IA", s: ["num", "ing"], d: 14, l: "Intermédiaire",
    o: "Coder plus vite tout en garantissant la qualité.",
    p: ["Assistants de code : usages et limites", "Revue de code générée", "Tests automatisés", "Sécurité du code produit"], c: ["ia", "crit"] },
  { id: "N2", n: "Architecture et intégration de solutions IA", s: ["num", "ing"], d: 21, l: "Confirmé",
    o: "Concevoir des systèmes qui intègrent l'IA de façon fiable.",
    p: ["Choisir entre outils du marché et développement", "Connecter l'IA aux données de l'entreprise", "Évaluer les performances", "Coûts et maintenance"], c: ["tech", "ia"] },
  { id: "N3", n: "Mise en production de modèles (MLOps)", s: ["num"], d: 21, l: "Confirmé",
    o: "Déployer et surveiller des modèles d'IA en production.",
    p: ["Cycle de vie d'un modèle", "Automatisation du déploiement", "Surveillance et dérive", "Gouvernance"], c: ["tech", "data"] },

  /* Finance */
  { id: "F1", n: "Finance augmentée : analyse et prévision avec l'IA", s: ["fin", "nrj"], d: 14, l: "Intermédiaire",
    o: "Passer de la production des chiffres à leur analyse.",
    p: ["Automatiser la consolidation", "Prévisions assistées", "Détection d'anomalies", "Raconter les chiffres aux décideurs"], c: ["data", "ia"] },
  { id: "F2", n: "Audit et contrôle des processus automatisés", s: ["fin", "rh"], d: 14, l: "Intermédiaire",
    o: "Contrôler ce que les outils automatiques produisent.",
    p: ["Cartographier les flux automatisés", "Points de contrôle clés", "Tester un algorithme", "Documenter pour l'auditeur"], c: ["crit", "data"] },
  { id: "F3", n: "Conseil financier et relation client", s: ["fin"], d: 14, l: "Intermédiaire",
    o: "Renforcer la valeur du conseil humain.",
    p: ["Comprendre le projet du client", "Expliquer simplement", "Situations sensibles", "Éthique et devoir de conseil"], c: ["rel"] },

  /* Commerce */
  { id: "C1", n: "Marketing et contenus avec l'IA générative", s: ["com"], d: 14, l: "Intermédiaire",
    o: "Produire plus de contenus sans perdre l'identité de la marque.",
    p: ["Textes et visuels générés", "Ligne éditoriale et contrôle", "Droits d'auteur et transparence", "Mesurer la performance"], c: ["ia", "crit"] },
  { id: "C2", n: "Relation client augmentée", s: ["com", "fin", "num"], d: 14, l: "Débutant",
    o: "Travailler avec les chatbots et se concentrer sur les cas à valeur.",
    p: ["Ce que gèrent les chatbots", "Reprendre la main au bon moment", "Gérer une réclamation complexe", "Fidéliser"], c: ["rel", "ia"] },
  { id: "C3", n: "Vente consultative B2B", s: ["com", "ing"], d: 14, l: "Intermédiaire",
    o: "Vendre des solutions complexes avec une forte valeur de conseil.",
    p: ["Préparer un compte avec l'IA", "Découverte des besoins", "Construire une proposition de valeur", "Négocier et conclure"], c: ["rel"] },

  /* RH */
  { id: "R1", n: "RH augmentée : recrutement et compétences", s: ["rh"], d: 14, l: "Intermédiaire",
    o: "Utiliser l'IA dans les processus RH de façon équitable.",
    p: ["Outils de tri et leurs biais", "Recrutement par compétences", "Cadre légal (AI Act : usage à haut risque)", "Expérience candidat"], c: ["ia", "crit"] },
  { id: "R2", n: "Assistant(e) augmenté(e) : organisation et automatisation", s: ["rh", "sante", "jur"], d: 14, l: "Débutant",
    o: "Faire évoluer le poste vers la coordination et l'organisation.",
    p: ["Automatiser agenda et courriers", "Assistants IA de bureautique", "Gestion de projet légère", "Valoriser son rôle de coordination"], c: ["ia", "adapt"] },
  { id: "R3", n: "Gestion prévisionnelle des emplois et des compétences", s: ["rh", "edu"], d: 14, l: "Confirmé",
    o: "Anticiper l'évolution des métiers dans l'organisation.",
    p: ["Cartographier les métiers et compétences", "Évaluer l'exposition à l'IA", "Construire les plans de formation", "Mobilité et reconversion"], c: ["data", "rel"] },

  /* Santé */
  { id: "S1", n: "IA en santé : aide au diagnostic et limites", s: ["sante"], d: 14, l: "Intermédiaire",
    o: "Utiliser les outils d'aide au diagnostic en gardant la décision clinique.",
    p: ["Fonctionnement des aides au diagnostic", "Performances et erreurs", "Responsabilité et information du patient", "Cadre réglementaire"], c: ["ia", "crit"] },
  { id: "S2", n: "Données de santé et coordination des soins", s: ["sante"], d: 14, l: "Débutant",
    o: "Mieux exploiter le dossier patient et les outils de coordination.",
    p: ["Dossier patient informatisé", "Dictée et transcription automatiques", "Sécurité des données de santé", "Coordination ville-hôpital"], c: ["data"] },

  /* Juridique */
  { id: "J1", n: "Legal tech : recherche et rédaction assistées", s: ["jur"], d: 14, l: "Intermédiaire",
    o: "Gagner du temps sur la recherche et la rédaction en contrôlant chaque source.",
    p: ["Outils de recherche juridique par IA", "Rédaction assistée de contrats", "Vérifier les références citées", "Confidentialité et secret professionnel"], c: ["ia", "crit"] },
  { id: "J2", n: "Conformité et gouvernance de l'IA", s: ["jur", "fin", "num"], d: 14, l: "Confirmé",
    o: "Mettre en place la conformité de l'organisation à l'AI Act.",
    p: ["Inventaire des systèmes d'IA", "Analyse des risques", "Documentation et transparence", "Contrôle et audit"], c: ["crit", "data"] },

  /* Logistique */
  { id: "L1", n: "Supply chain prédictive", s: ["log", "com", "ind"], d: 14, l: "Intermédiaire",
    o: "Anticiper la demande et sécuriser les approvisionnements.",
    p: ["Prévision de la demande", "Optimisation des stocks", "Optimisation des tournées", "Gestion des risques fournisseurs"], c: ["data", "ia"] },
  { id: "L2", n: "Entrepôt automatisé et robotique", s: ["log"], d: 14, l: "Débutant",
    o: "Travailler et encadrer dans un entrepôt automatisé.",
    p: ["Robots et convoyeurs", "Logiciel de gestion d'entrepôt", "Sécurité avec les machines", "Nouveaux rôles en entrepôt"], c: ["tech", "adapt"] },

  /* Éducation */
  { id: "P1", n: "Enseigner et évaluer à l'ère de l'IA", s: ["edu"], d: 14, l: "Intermédiaire",
    o: "Repenser les cours et les évaluations face aux usages étudiants de l'IA.",
    p: ["Ce que les étudiants font avec l'IA", "Évaluer l'apprentissage réel", "Intégrer l'IA comme outil pédagogique", "Charte d'usage en classe"], c: ["crit", "ia"] },
  { id: "P2", n: "Concevoir des parcours de formation personnalisés", s: ["edu", "rh"], d: 14, l: "Intermédiaire",
    o: "Construire des parcours adaptés à chaque profil.",
    p: ["Diagnostic des compétences", "Modularisation des contenus", "Plateformes adaptatives", "Mesurer l'efficacité"], c: ["data", "adapt"] }
];
