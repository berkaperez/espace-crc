/* Données de démonstration — tous les noms de personnes sont fictifs. */
(function () {
  const t0 = new Date(); t0.setHours(9, 0, 0, 0);
  const D = (days, h = 9, m = 0) => { const d = new Date(t0); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.toISOString(); };

  const services = [
    { id: 'pres', sigle: 'PRES', nom: 'Cabinet du Président national', resp: 'Président national', icon: 'fa-landmark' },
    { id: 'sg', sigle: 'SG', nom: 'Secrétariat général', resp: 'Secrétaire général', icon: 'fa-briefcase' },
    { id: 'dgc', sigle: 'DGC', nom: 'Direction de la gestion des catastrophes', resp: 'Directeur', icon: 'fa-house-flood-water', cellules: ['Préparation et réponse', 'Abris et moyens de subsistance', 'Rétablissement des liens familiaux'] },
    { id: 'dsas', sigle: 'DSAS', nom: 'Direction de la santé et de l’action sociale', resp: 'Directrice', icon: 'fa-heart-pulse', cellules: ['Premiers secours', 'Santé communautaire', 'Don de sang', 'Eau, hygiène et assainissement'] },
    { id: 'dcd', sigle: 'DCD', nom: 'Direction de la communication et de la diffusion', resp: 'Directrice', icon: 'fa-bullhorn', cellules: ['Communication interne', 'Relations médias', 'Diffusion du DIH et des Principes'] },
    { id: 'drhv', sigle: 'DRHV', nom: 'Direction des ressources humaines et du volontariat', resp: 'Directeur', icon: 'fa-people-group', cellules: ['Gestion du personnel', 'Volontariat et jeunesse', 'Formation'] },
    { id: 'daf', sigle: 'DAF', nom: 'Direction administrative et financière', resp: 'Directeur', icon: 'fa-coins', cellules: ['Comptabilité', 'Budget et contrôle', 'Logistique et achats'] },
    { id: 'ddp', sigle: 'DDP', nom: 'Direction du développement et des partenariats', resp: 'Directeur', icon: 'fa-handshake', cellules: ['Mobilisation des ressources', 'Suivi-évaluation', 'Développement des comités régionaux'] },
  ];
  const unites = [
    { id: 'aud', nom: 'Audit interne' }, { id: 'jur', nom: 'Cellule juridique' }, { id: 'info', nom: 'Service informatique' },
  ];

  const people = [
    { id: 'p1', nom: 'Aïcha MOUNCHIPOU', poste: 'Secrétaire générale', service: 'sg', tel: '201', email: 'a.mounchipou@exemple.cm', statut: 'en ligne' },
    { id: 'p2', nom: 'Jean-Paul ESSOMBA', poste: 'Directeur de la gestion des catastrophes', service: 'dgc', tel: '214', email: 'jp.essomba@exemple.cm', statut: 'en mission' },
    { id: 'p3', nom: 'Dr Clarisse NGO BIYONG', poste: 'Directrice de la santé et de l’action sociale', service: 'dsas', tel: '221', email: 'c.ngobiyong@exemple.cm', statut: 'en ligne' },
    { id: 'p4', nom: 'Sandrine FOTSO', poste: 'Directrice de la communication', service: 'dcd', tel: '230', email: 's.fotso@exemple.cm', statut: 'en ligne' },
    { id: 'p5', nom: 'Ibrahim ABBA', poste: 'Directeur RH et volontariat', service: 'drhv', tel: '240', email: 'i.abba@exemple.cm', statut: 'en réunion' },
    { id: 'p6', nom: 'Martin TCHOUANGUEP', poste: 'Directeur administratif et financier', service: 'daf', tel: '250', email: 'm.tchouanguep@exemple.cm', statut: 'absent' },
    { id: 'p7', nom: 'Estelle MBARGA', poste: 'Directrice du développement et des partenariats', service: 'ddp', tel: '260', email: 'e.mbarga@exemple.cm', statut: 'en ligne' },
    { id: 'p8', nom: 'Rodrigue NKENG', poste: 'Chargé de communication interne', service: 'dcd', tel: '232', email: 'r.nkeng@exemple.cm', statut: 'en ligne' },
    { id: 'p9', nom: 'Linda EYENGA', poste: 'Assistante de direction, SG', service: 'sg', tel: '202', email: 'l.eyenga@exemple.cm', statut: 'en ligne' },
    { id: 'p10', nom: 'Patrick NDZANA', poste: 'Responsable informatique', service: 'info', tel: '270', email: 'p.ndzana@exemple.cm', statut: 'en ligne' },
    { id: 'p11', nom: 'Hawaou BOUBA', poste: 'Coordinatrice du volontariat', service: 'drhv', tel: '243', email: 'h.bouba@exemple.cm', statut: 'en mission' },
    { id: 'p12', nom: 'Serge ATANGANA', poste: 'Chef de la logistique', service: 'daf', tel: '255', email: 's.atangana@exemple.cm', statut: 'en ligne' },
    { id: 'p13', nom: 'Nadège KAMGA', poste: 'Comptable principale', service: 'daf', tel: '252', email: 'n.kamga@exemple.cm', statut: 'en ligne' },
    { id: 'p14', nom: 'Christian OWONA', poste: 'Responsable suivi-évaluation', service: 'ddp', tel: '263', email: 'c.owona@exemple.cm', statut: 'en réunion' },
    { id: 'p15', nom: 'Mireille TAMBA', poste: 'Responsable premiers secours', service: 'dsas', tel: '224', email: 'm.tamba@exemple.cm', statut: 'en ligne' },
    { id: 'p16', nom: 'Yves MOUSSA', poste: 'Auditeur interne', service: 'aud', tel: '280', email: 'y.moussa@exemple.cm', statut: 'absent' },
  ];

  const news = [
    { id: 'n1', type: 'Note de service', service: 'sg', titre: 'Nouvelle procédure de circulation du courrier interne', resume: 'À compter du 1er du mois prochain, tout courrier interne est enregistré et suivi sur Espace CRC.', corps: 'Afin de réduire les délais de traitement et les pertes de documents, le Secrétariat général informe l’ensemble du personnel des services centraux qu’à compter du 1er du mois prochain, tout courrier interne (arrivée et départ) sera enregistré dans le module Courrier de la plateforme Espace CRC.\n\nChaque direction désigne un point focal chargé de l’enregistrement. Les directeurs reçoivent une notification à chaque affectation et doivent accuser réception dans un délai de 24 heures ouvrables.\n\nUne séance de présentation est prévue le jeudi à 10 h en salle de conférence.', date: D(0, 8, 15), auteur: 'p1', important: true, lu: false, accuses: 23 },
    { id: 'n2', type: 'Actualité', service: 'dgc', titre: 'Inondations dans l’Extrême-Nord : point de situation', resume: 'Les équipes de volontaires sont déployées dans trois départements ; besoins en kits abris et hygiène.', corps: 'Depuis le début de la semaine, les volontaires des comités régionaux sont mobilisés pour l’évaluation rapide des besoins. Les priorités : kits abris, kits d’hygiène et eau potable.\n\nLa DGC tiendra un point de coordination quotidien à 8 h 30 (visioconférence). Les directions sont invitées à faire remonter toute information utile via l’espace « Gestion des catastrophes » du forum.', date: D(-1, 16, 40), auteur: 'p2', important: true, lu: false, accuses: 41 },
    { id: 'n3', type: 'RH', service: 'drhv', titre: 'Campagne d’évaluation annuelle du personnel', resume: 'Les fiches d’évaluation sont disponibles dans Documents › Ressources humaines.', corps: 'La campagne d’évaluation annuelle est ouverte. Les entretiens individuels doivent être réalisés avant la fin du mois. Les fiches sont disponibles dans la rubrique Documents.\n\nPour toute question, contactez la Direction des ressources humaines (poste 240).', date: D(-2, 11, 5), auteur: 'p5', important: false, lu: false, accuses: 17 },
    { id: 'n4', type: 'Communiqué', service: 'dcd', titre: 'Lancement du bulletin interne « CRC Infos »', resume: 'Le premier numéro du bulletin interne est disponible sur la plateforme.', corps: 'La Direction de la communication a le plaisir d’annoncer la parution du N°1 de « CRC Infos », le bulletin interne des services centraux. Il sera publié chaque mois et rassemblera les temps forts des directions, les portraits de collègues et les informations pratiques.\n\nVos propositions d’articles sont les bienvenues via la Boîte à idées.', date: D(-3, 9, 30), auteur: 'p4', important: false, lu: true, accuses: 58 },
    { id: 'n5', type: 'Actualité', service: 'dsas', titre: 'Collecte de sang au siège : 74 poches recueillies', resume: 'Merci aux collègues et volontaires mobilisés lors de la journée de don de sang.', corps: 'La journée de don de sang organisée au siège a permis de recueillir 74 poches. Un grand merci aux collègues, volontaires et partenaires hospitaliers. Prochaine collecte prévue dans trois mois.', date: D(-5, 14, 0), auteur: 'p3', important: false, lu: true, accuses: 36 },
    { id: 'n6', type: 'Note de service', service: 'daf', titre: 'Clôture budgétaire : calendrier des pièces justificatives', resume: 'Dépôt des pièces justificatives des missions avant le 20 du mois.', corps: 'Dans le cadre de la clôture budgétaire, toutes les pièces justificatives des missions et avances doivent être déposées à la DAF au plus tard le 20 du mois. Passé ce délai, les dépenses seront reportées sur l’exercice suivant.', date: D(-6, 10, 20), auteur: 'p6', important: true, lu: true, accuses: 29 },
    { id: 'n7', type: 'Actualité', service: 'drhv', titre: 'Formation des formateurs en premiers secours', resume: '24 volontaires certifiés formateurs à l’issue d’une session de cinq jours.', corps: 'Une session de formation des formateurs en premiers secours s’est tenue à Yaoundé. 24 volontaires venant des dix régions ont été certifiés. Ils démultiplieront la formation dans leurs comités.', date: D(-8, 15, 0), auteur: 'p11', important: false, lu: true, accuses: 33 },
    { id: 'n8', type: 'Communiqué', service: 'info', titre: 'Maintenance du réseau informatique samedi', resume: 'Coupure de la messagerie et du partage de fichiers de 8 h à 12 h.', corps: 'Une maintenance du réseau est programmée samedi de 8 h à 12 h. La messagerie et le partage de fichiers seront indisponibles. Espace CRC restera accessible depuis l’extérieur.', date: D(-9, 17, 30), auteur: 'p10', important: false, lu: true, accuses: 19 },
  ];

  const flash = [
    'Réunion de coordination des directeurs jeudi à 9 h — salle de conférence',
    'Nouveau : le bulletin interne CRC Infos N°1 est en ligne',
    'Inondations Extrême-Nord : point quotidien DGC à 8 h 30',
    'Dépôt des pièces justificatives à la DAF avant le 20',
  ];

  const events = [
    { id: 'e1', titre: 'Point de coordination urgence inondations', date: D(1, 8, 30), fin: '9 h 15', lieu: 'Visioconférence', service: 'dgc', type: 'blue' },
    { id: 'e2', titre: 'Comité de direction', date: D(2, 9, 0), fin: '12 h', lieu: 'Salle de conférence', service: 'sg', type: 'red' },
    { id: 'e3', titre: 'Présentation du module Courrier', date: D(2, 10, 0), fin: '11 h', lieu: 'Salle de conférence', service: 'dcd', type: 'green' },
    { id: 'e4', titre: 'Atelier « Mieux communiquer entre directions »', date: D(4, 14, 0), fin: '17 h', lieu: 'Salle polyvalente', service: 'dcd', type: 'green' },
    { id: 'e5', titre: 'Revue trimestrielle des projets', date: D(7, 9, 0), fin: '13 h', lieu: 'Salle de conférence', service: 'ddp', type: 'red' },
    { id: 'e6', titre: 'Session d’accueil des nouveaux agents', date: D(9, 10, 0), fin: '12 h', lieu: 'Salle polyvalente', service: 'drhv', type: 'blue' },
    { id: 'e7', titre: 'Clôture budgétaire — date limite', date: D(10, 17, 0), fin: '', lieu: 'DAF', service: 'daf', type: 'red' },
    { id: 'e8', titre: 'Assemblée du personnel de fin d’année', date: D(14, 15, 0), fin: '18 h', lieu: 'Siège national', service: 'sg', type: 'green' },
    { id: 'e9', titre: 'Formation premiers secours du personnel', date: D(-3, 9, 0), fin: '16 h', lieu: 'Salle polyvalente', service: 'dsas', type: 'blue' },
    { id: 'e10', titre: 'Réunion des points focaux communication', date: D(-6, 11, 0), fin: '12 h', lieu: 'Bureau DCD', service: 'dcd', type: 'green' },
  ];

  const meetings = [
    { id: 'm1', titre: 'Point de coordination urgence inondations', date: D(1, 8, 30), duree: '45 min', hote: 'p2', participants: 14, lien: true },
    { id: 'm2', titre: 'Comité de direction', date: D(2, 9, 0), duree: '3 h', hote: 'p1', participants: 9, lien: true },
    { id: 'm3', titre: 'Atelier « Mieux communiquer entre directions »', date: D(4, 14, 0), duree: '3 h', hote: 'p4', participants: 32, lien: false },
    { id: 'm4', titre: 'Revue trimestrielle des projets', date: D(7, 9, 0), duree: '4 h', hote: 'p7', participants: 18, lien: true },
  ];

  const tasks = [
    { id: 't1', titre: 'Valider le N°2 de CRC Infos', service: 'dcd', resp: 'p8', echeance: D(6), prio: 'high', statut: 'encours', progres: 40 },
    { id: 't2', titre: 'Enregistrer les points focaux courrier de chaque direction', service: 'sg', resp: 'p9', echeance: D(3), prio: 'high', statut: 'afaire', progres: 0 },
    { id: 't3', titre: 'Consolider le rapport de situation inondations', service: 'dgc', resp: 'p2', echeance: D(1), prio: 'high', statut: 'encours', progres: 65 },
    { id: 't4', titre: 'Mettre à jour l’annuaire interne', service: 'drhv', resp: 'p5', echeance: D(8), prio: 'mid', statut: 'afaire', progres: 0 },
    { id: 't5', titre: 'Préparer l’atelier communication inter-directions', service: 'dcd', resp: 'p4', echeance: D(4), prio: 'mid', statut: 'encours', progres: 75 },
    { id: 't6', titre: 'Inventaire des kits abris en entrepôt', service: 'daf', resp: 'p12', echeance: D(2), prio: 'high', statut: 'afaire', progres: 0 },
    { id: 't7', titre: 'Diffuser la note sur la clôture budgétaire', service: 'daf', resp: 'p13', echeance: D(-4), prio: 'low', statut: 'termine', progres: 100 },
    { id: 't8', titre: 'Former les points focaux à Espace CRC', service: 'info', resp: 'p10', echeance: D(-1), prio: 'mid', statut: 'termine', progres: 100 },
    { id: 't9', titre: 'Rédiger les fiches de poste manquantes', service: 'drhv', resp: 'p5', echeance: D(12), prio: 'low', statut: 'afaire', progres: 0 },
  ];

  const projects = [
    { id: 'pr1', nom: 'Espace CRC — plateforme de communication interne', service: 'dcd', progres: 70, fin: D(45), statut: 'En cours' },
    { id: 'pr2', nom: 'Réponse aux inondations de l’Extrême-Nord', service: 'dgc', progres: 35, fin: D(60), statut: 'Urgence' },
    { id: 'pr3', nom: 'Renforcement du volontariat jeunesse', service: 'drhv', progres: 55, fin: D(120), statut: 'En cours' },
    { id: 'pr4', nom: 'Santé communautaire et vaccination', service: 'dsas', progres: 80, fin: D(30), statut: 'En cours' },
  ];

  const channels = [
    { id: 'c-gen', nom: 'Général', desc: 'Annonces et échanges de tous les services centraux', icon: 'fa-hashtag' },
    { id: 'c-dgc', nom: 'Gestion des catastrophes', desc: 'Coordination des opérations d’urgence', icon: 'fa-house-flood-water' },
    { id: 'c-com', nom: 'Points focaux communication', desc: 'Relais de l’information dans chaque direction', icon: 'fa-bullhorn' },
    { id: 'c-rh', nom: 'RH et volontariat', desc: 'Questions RH, formations, volontaires', icon: 'fa-people-group' },
    { id: 'c-idees', nom: 'Vie du siège', desc: 'Entraide, événements, vie quotidienne', icon: 'fa-mug-hot' },
  ];
  const posts = {
    'c-gen': [
      { auteur: 'p9', date: D(-1, 10, 2), texte: 'Bonjour à tous, la salle de conférence est réservée jeudi matin pour le comité de direction.' },
      { auteur: 'p8', date: D(-1, 10, 20), texte: 'Merci Linda. Je rappelle que le bulletin CRC Infos N°1 est disponible dans la rubrique dédiée.' },
      { auteur: 'p10', date: D(0, 8, 5), texte: 'Petit rappel : changez votre mot de passe Espace CRC lors de votre première connexion.' },
    ],
    'c-dgc': [
      { auteur: 'p2', date: D(-1, 17, 0), texte: 'Les évaluations rapides sont terminées dans le Logone-et-Chari. Rapport en cours de consolidation.' },
      { auteur: 'p12', date: D(-1, 17, 25), texte: '600 kits abris disponibles à l’entrepôt de Garoua, départ du convoi prévu demain.' },
      { auteur: 'p3', date: D(0, 7, 50), texte: 'La DSAS peut détacher deux équipes de santé communautaire pour la prévention du choléra.' },
    ],
    'c-com': [
      { auteur: 'p4', date: D(-2, 9, 0), texte: 'Chaque point focal envoie avant vendredi les temps forts de sa direction pour le N°2.' },
      { auteur: 'p14', date: D(-2, 11, 12), texte: 'DDP : la revue trimestrielle et la signature d’un nouveau partenariat.' },
    ],
    'c-rh': [
      { auteur: 'p5', date: D(-2, 14, 0), texte: 'Les fiches d’évaluation annuelle sont en ligne. N’hésitez pas si vous avez des questions.' },
      { auteur: 'p11', date: D(-1, 9, 40), texte: 'Appel à volontaires pour l’accueil lors de l’assemblée du personnel de fin d’année.' },
    ],
    'c-idees': [
      { auteur: 'p13', date: D(-3, 12, 30), texte: 'Qui est partant pour un repas de fin d’année entre collègues ?' },
      { auteur: 'p15', date: D(-3, 12, 41), texte: 'Bonne idée ! Je peux m’occuper des inscriptions.' },
    ],
  };

  const conversations = [
    { id: 'p4', messages: [
      { from: 'p4', date: D(-1, 15, 10), texte: 'Bonjour, peux-tu relire l’édito du N°2 avant jeudi ?' },
      { from: 'me', date: D(-1, 15, 30), texte: 'Oui, je m’en occupe demain matin.' },
      { from: 'p4', date: D(0, 8, 40), texte: 'Merci ! Je l’ai déposé dans Documents › Communication.' },
    ], nonlus: 1 },
    { id: 'p1', messages: [
      { from: 'p1', date: D(0, 8, 20), texte: 'Merci de préparer une courte présentation du module Courrier pour jeudi.' },
    ], nonlus: 1 },
    { id: 'p10', messages: [
      { from: 'me', date: D(-2, 9, 0), texte: 'Bonjour Patrick, la page Réunions affiche-t-elle bien les liens de visio ?' },
      { from: 'p10', date: D(-2, 9, 14), texte: 'Oui, c’est corrigé depuis ce matin.' },
    ], nonlus: 0 },
    { id: 'p11', messages: [
      { from: 'p11', date: D(-4, 16, 0), texte: 'Les photos de la formation des formateurs sont dans la galerie.' },
    ], nonlus: 0 },
  ];

  const documents = [
    { id: 'd1', titre: 'CRC Infos — N°1', cat: 'Communication', type: 'pdf', taille: 'Bulletin', date: D(-3), service: 'dcd', href: 'newsletter/crc-infos-n1.pdf' },
    { id: 'd2', titre: 'Plan de communication interne 2026–2027', cat: 'Communication', type: 'pdf', taille: '1,2 Mo', date: D(-20), service: 'dcd' },
    { id: 'd3', titre: 'Charte d’utilisation d’Espace CRC', cat: 'Procédures', type: 'pdf', taille: '420 Ko', date: D(-15), service: 'info' },
    { id: 'd4', titre: 'Procédure de circulation du courrier interne', cat: 'Procédures', type: 'doc', taille: '210 Ko', date: D(0), service: 'sg' },
    { id: 'd5', titre: 'Modèle de note de service', cat: 'Modèles', type: 'doc', taille: '48 Ko', date: D(-40), service: 'sg' },
    { id: 'd6', titre: 'Modèle de compte rendu de réunion', cat: 'Modèles', type: 'doc', taille: '52 Ko', date: D(-40), service: 'sg' },
    { id: 'd7', titre: 'Fiche d’évaluation annuelle du personnel', cat: 'Ressources humaines', type: 'doc', taille: '96 Ko', date: D(-2), service: 'drhv' },
    { id: 'd8', titre: 'Règlement intérieur du personnel', cat: 'Ressources humaines', type: 'pdf', taille: '880 Ko', date: D(-200), service: 'drhv' },
    { id: 'd9', titre: 'Rapport de situation — inondations (J+3)', cat: 'Rapports', type: 'pdf', taille: '2,4 Mo', date: D(-1), service: 'dgc' },
    { id: 'd10', titre: 'Tableau de suivi budgétaire T3', cat: 'Finances', type: 'xls', taille: '310 Ko', date: D(-12), service: 'daf' },
    { id: 'd11', titre: 'Les Principes fondamentaux du Mouvement', cat: 'Textes de référence', type: 'pdf', taille: '640 Ko', date: D(-300), service: 'dcd' },
    { id: 'd12', titre: 'Présentation — atelier communication inter-directions', cat: 'Communication', type: 'ppt', taille: '3,1 Mo', date: D(-1), service: 'dcd' },
  ];

  const courrier = [
    { id: 'k1', ref: 'CI/2026/0412', objet: 'Demande de véhicule pour mission Extrême-Nord', de: 'dgc', a: 'daf', date: D(0, 9, 10), statut: 'Reçu', urgent: true },
    { id: 'k2', ref: 'CI/2026/0411', objet: 'Transmission des fiches d’évaluation', de: 'drhv', a: 'sg', date: D(-1, 11, 0), statut: 'En traitement', urgent: false },
    { id: 'k3', ref: 'CI/2026/0409', objet: 'Validation du plan de diffusion CRC Infos', de: 'dcd', a: 'sg', date: D(-2, 15, 30), statut: 'Traité', urgent: false },
    { id: 'k4', ref: 'CI/2026/0405', objet: 'Rapport financier mensuel', de: 'daf', a: 'pres', date: D(-4, 10, 0), statut: 'Traité', urgent: false },
    { id: 'k5', ref: 'CI/2026/0402', objet: 'Demande d’appui communication — journée du volontariat', de: 'drhv', a: 'dcd', date: D(-5, 9, 45), statut: 'En traitement', urgent: false },
  ];

  const notifications = [
    { id: 'x1', icon: 'fa-file-signature', texte: 'Nouvelle note de service : circulation du courrier interne', date: D(0, 8, 15), lien: '#/actualites/n1', lu: false },
    { id: 'x2', icon: 'fa-comment-dots', texte: 'Aïcha MOUNCHIPOU vous a envoyé un message', date: D(0, 8, 20), lien: '#/messagerie/p1', lu: false },
    { id: 'x3', icon: 'fa-list-check', texte: 'Tâche « Consolider le rapport de situation » : échéance demain', date: D(0, 7, 0), lien: '#/taches', lu: false },
    { id: 'x4', icon: 'fa-triangle-exclamation', texte: 'Point de situation inondations publié par la DGC', date: D(-1, 16, 40), lien: '#/actualites/n2', lu: false },
    { id: 'x5', icon: 'fa-book-open', texte: 'CRC Infos N°1 est disponible', date: D(-3, 9, 30), lien: '#/bulletin', lu: true },
    { id: 'x6', icon: 'fa-calendar-check', texte: 'Invitation : Atelier « Mieux communiquer entre directions »', date: D(-3, 11, 0), lien: '#/agenda', lu: true },
  ];

  const poll = {
    question: 'Quel canal préférez-vous pour recevoir les informations importantes ?',
    options: [
      { label: 'Notification sur Espace CRC', votes: 34 },
      { label: 'E-mail professionnel', votes: 21 },
      { label: 'Groupe WhatsApp de la direction', votes: 27 },
      { label: 'Réunion de service', votes: 12 },
    ],
  };
  const ideas = [
    { auteur: 'Anonyme', date: D(-2), texte: 'Afficher les notes de service importantes sur un écran dans le hall.', votes: 12 },
    { auteur: 'Rodrigue NKENG', date: D(-4), texte: 'Un mini-portrait d’un collègue dans chaque numéro de CRC Infos.', votes: 19 },
    { auteur: 'Anonyme', date: D(-6), texte: 'Un compte rendu systématique, partagé sous 48 h, après chaque réunion de direction.', votes: 23 },
  ];

  const gallery = [
    { src: 'assets/img/crc-01.jpg', legende: 'Célébration avec les volontaires' },
    { src: 'assets/img/crc-02.jpg', legende: 'Rencontre officielle avec la Fédération internationale (FICR)' },
    { src: 'assets/img/crc-03.jpg', legende: 'Visite de terrain avec la FICR' },
    { src: 'assets/img/crc-04.jpg', legende: 'Distribution de couvertures aux familles sinistrées' },
    { src: 'assets/img/crc-05.jpg', legende: 'Activité de reboisement' },
    { src: 'assets/img/crc-06.jpg', legende: 'Plantation d’arbres par les volontaires' },
    { src: 'assets/img/crc-07.jpg', legende: 'Visite de courtoisie auprès des autorités' },
    { src: 'assets/img/crc-08.jpg', legende: 'Accueil des volontaires et des partenaires' },
    { src: 'assets/img/crc-09.jpg', legende: 'Moment de joie avec les enfants' },
    { src: 'assets/img/crc-10.jpg', legende: 'Remise d’un véhicule à un comité' },
    { src: 'assets/img/crc-11.jpg', legende: 'Séance de travail' },
    { src: 'assets/img/crc-12.jpg', legende: 'Formation : prévention et contrôle des infections' },
    { src: 'assets/img/crc-13.jpg', legende: 'Exercice de désinfection en tenue de protection' },
    { src: 'assets/img/crc-14.jpg', legende: 'Atelier de formation des cadres' },
    { src: 'assets/img/crc-15.jpg', legende: 'Photo de groupe à l’issue d’un atelier' },
    { src: 'assets/img/crc-16.jpg', legende: 'Formation aux premiers secours' },
    { src: 'assets/img/crc-17.jpg', legende: 'Rencontre internationale du Mouvement' },
    { src: 'assets/img/crc-18.jpg', legende: 'Démonstration de réanimation cardio-pulmonaire' },
    { src: 'assets/img/crc-19.jpg', legende: 'La délégation du Cameroun en séance' },
    { src: 'assets/img/crc-20.jpg', legende: 'Échanges lors d’une rencontre internationale' },
  ];

  window.CRC_DATA = { services, unites, people, news, flash, events, meetings, tasks, projects, channels, posts, conversations, documents, courrier, notifications, poll, ideas, gallery };
})();
