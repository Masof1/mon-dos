// Exercices et programmes. Doses et consignes : posture/SEANCE-MAISON.md et posture/ROUTINE.md
// (dépôt musculation, relus contre MISSION_MAC.md § 3 le 30/11/2026). Rien d'un seul côté.
(function () {
  const F = { t: 'floor', y: 235 };
  const MAT = (x, w) => ({ t: 'mat', x, y: 232, w });
  const STAND = { hip: [200, 141], tl: -90, tu: -90, nk: -90, hd: 0, lN: [88, 92, 0], lF: [92, 88, 0] };
  const S = (o) => Object.assign({}, STAND, o);
  const KNEES_UP = [-130, 90, 180];

  const EX = {
    'respiration-9090': {
      nom: 'Respiration 90/90 au mur', court: '90/90', type: 'cycles', unite: 'cycles',
      mat: 'Un mur, le sol', tenue: 0,
      consigne: 'Inspire par le nez en ouvrant les côtes tout autour, côtés et dos, souffle à fond.',
      points: [
        'Allongé sur le dos, pieds à plat contre le mur, hanches et genoux à 90°.',
        'Inspire lentement par le nez : les côtes s’ouvrent tout autour, sur les côtés et dans le dos, pas seulement le ventre.',
        'Souffle à fond par la bouche, longtemps. Le bas du dos se pose au sol.',
      ],
      attention: 'Symétrique : les deux côtés pareils, pas de version « côté creux ».',
      pourquoi: 'Avec la suspension, c’est le geste le plus rentable si tu n’as que 2 minutes.',
      scene: {
        vb: '95 105 240 156', props: [F, MAT(110, 200), { t: 'wall', x: 289, w: 16 }], breath: true,
        k: [
          { p: { hip: [240, 221], tl: 180, tu: 180, nk: 180, hd: 0, aN: [4, 0], aF: [2, -2], lN: [-90, 0, -90], lF: [-88, 2, -90], cw: 31 }, h: 0.8 },
          { p: { cw: 38, hip: [240, 221], tl: 180, tu: 180, nk: 180, hd: 0, aN: [4, 0], aF: [2, -2], lN: [-90, 0, -90], lF: [-88, 2, -90] }, t: 4, h: 0.4 },
        ],
        lab: ['Souffle à fond', 'Inspire par le nez'],
        tempo: [6, 4],
      },
    },
    'rouleau-thoracique': {
      nom: 'Extension thoracique au rouleau', court: 'Rouleau', type: 'reps', unite: 'répétitions',
      mat: 'Un rouleau en mousse', tenue: 0,
      consigne: 'Le rouleau reste au-dessus des côtes flottantes, sous le haut du dos.',
      points: [
        'Assis devant le rouleau, couche-toi dessus : il passe sous les omoplates.',
        'Mains derrière la tête, coudes vers le plafond, fesses au sol.',
        'Laisse le haut du dos s’ouvrir en arrière par-dessus le rouleau, puis reviens. Lentement.',
      ],
      attention: 'Jamais sur le bas du dos. Jamais sur le flanc gauche.',
      pourquoi: 'Ouvre le haut du dos que l’écran et la poussée referment.',
      scene: {
        vb: '70 115 230 150', props: [F, MAT(80, 210), { t: 'roller', x: 205, y: 221, r: 14 }],
        k: [
          { p: { hip: [150, 222], tl: -28, tu: -20, nk: -20, hd: -180, aN: [-70, 75], aF: [-66, 80], lN: KNEES_UP, lF: [-126, 92, 180] }, h: 0.5 },
          { p: { hip: [150, 222], tl: -28, tu: 8, nk: 6, hd: -180, aN: [-52, 82], aF: [-48, 86], lN: KNEES_UP, lF: [-126, 92, 180] }, t: 1.6, h: 0.8 },
        ],
      },
    },
    'suspension': {
      nom: 'Suspension à la barre, deux mains', court: 'Suspension', type: 'secs', unite: 's',
      mat: 'Une barre de traction', tenue: 0,
      consigne: 'Laisse-toi pendre. Ne tire pas, ne hausse pas les épaules.',
      points: [
        'Les deux mains sur la barre, largeur d’épaules.',
        'Lève les pieds et laisse le poids du corps tirer vers le bas.',
        'Respire calmement. Redescends avant que la prise lâche.',
      ],
      attention: 'Toujours deux mains. Pas de suspension à un bras ni « côté creux ».',
      pourquoi: 'Décompresse la colonne. Lukas est passé à 3 puis 4 minutes dès sa première semaine.',
      monte: '+15 s par série',
      scene: {
        vb: '0 0 400 270',
        props: [{ t: 'floor', y: 262 }, { t: 'post', x: 110, y: 8, h: 260 }, { t: 'post', x: 290, y: 8, h: 260 }, { t: 'bar', x1: 104, x2: 296, y: 14 }],
        k: [
          { p: { hip: [200, 151], tl: -90, tu: -90, nk: -90, aN: [-90, -90], aF: [-88, -90], lN: [91, 91, 75], lF: [89, 90, 78], cw: 31 }, h: 0.6 },
          { p: { hip: [200, 151], tl: -90, tu: -90, nk: -90, aN: [-90, -90], aF: [-88, -90], lN: [82, 104, 82], lF: [84, 100, 84], cw: 34 }, t: 2.4, h: 0.6 },
        ],
        lab: ['Se laisser pendre', 'Respirer'],
      },
    },
    'chin-tuck': {
      nom: 'Chin tuck allongé', court: 'Chin tuck', type: 'reps', unite: 'répétitions',
      mat: 'Le sol', tenue: 3,
      consigne: 'L’arrière du crâne reste au sol. Petit mouvement. Le devant du cou reste détendu.',
      points: [
        'Allongé sur le dos, genoux pliés, regard au plafond.',
        'Rentre le menton comme pour faire un double menton : la nuque s’allonge sur le sol.',
        'Tiens 3 secondes, relâche.',
      ],
      attention: 'Si tu sens les muscles du devant du cou forcer, le mouvement est trop grand.',
      pourquoi: 'Ramène la tête au-dessus des épaules (oreille à 3-4 cm devant sur tes photos).',
      scene: {
        vb: '70 110 220 143',
        props: [F, MAT(90, 180)],
        k: [
          { p: { hip: [140, 222], tl: 0, tu: 0, nk: 0, hd: -180, aN: [178, 180], aF: [176, 178], lN: KNEES_UP, lF: [-126, 92, 180] }, h: 0.8 },
          { p: { hip: [140, 222], tl: 0, tu: 0, nk: 8, hd: -214, aN: [178, 180], aF: [176, 178], lN: KNEES_UP, lF: [-126, 92, 180] }, t: 0.9, h: 2.2 },
        ],
        lab: ['Relâcher', 'Menton rentré, tenir 3 s'],
      },
    },
    'wall-angels': {
      nom: 'Wall angels', court: 'Wall angels', type: 'reps', unite: 'répétitions',
      mat: 'Un mur', tenue: 0,
      consigne: 'Dos et crâne au mur, côtes basses. Coudes loin du mur : c’est normal, ne cambre pas.',
      points: [
        'Dos, fesses et arrière de la tête contre le mur, pieds un peu devant.',
        'Bras en chandelier contre le mur, coudes à hauteur d’épaules.',
        'Fais glisser les bras vers le haut sans décoller, puis redescends.',
      ],
      attention: 'Ne triche pas en cambrant le bas du dos pour toucher le mur.',
      pourquoi: 'Réveille le bas des trapèzes et ouvre les épaules enroulées.',
      scene: {
        props: [F, { t: 'wall', x: 160, w: 14 }],
        k: [
          { p: S({ hip: [190, 141], aN: [180, -90], aF: [178, -90], sN: [0.35, 1], sF: [0.35, 1], lN: [86, 92, 0], lF: [88, 90, 0] }), h: 0.5 },
          { p: S({ hip: [190, 141], aN: [-96, -93], aF: [-94, -92], sN: [1, 1], sF: [1, 1], lN: [86, 92, 0], lF: [88, 90, 0] }), t: 1.8, h: 0.4 },
        ],
      },
    },
    'face-pull': {
      nom: 'Face pull à l’élastique', court: 'Face pull', type: 'reps', unite: 'répétitions',
      mat: 'Un élastique accroché à hauteur du visage', tenue: 0,
      consigne: 'Tire vers le front, coudes hauts, finis pouces vers l’arrière.',
      points: [
        'Élastique accroché à hauteur du visage, bras tendus devant toi.',
        'Tire les mains vers le front en écartant les coudes, hauts.',
        'Finis mains à côté des tempes, pouces vers l’arrière. Reviens lentement.',
      ],
      attention: 'Ne hausse pas les épaules, ne cambre pas.',
      pourquoi: 'Le contrepoids des poussées : arrière d’épaule et rotation externe.',
      monte: 'Élastique plus dur',
      scene: {
        props: [F, { t: 'post', x: 342, y: 40, h: 196 }], band: [336, 58],
        k: [
          { p: S({ aN: [-7, -7], aF: [-5, -6], lN: [84, 94, 0], lF: [96, 86, 0] }), h: 0.4 },
          { p: S({ aN: [180, -76], aF: [178, -78], sN: [0.4, 1], sF: [0.4, 1], lN: [84, 94, 0], lF: [96, 86, 0] }), t: 1.1, h: 0.6 },
        ],
      },
    },
    'bird-dog': {
      nom: 'Bird-dog', court: 'Bird-dog', type: 'reps', unite: 'répétitions', cote: ['Bras droit + jambe gauche', 'Bras gauche + jambe droite'],
      mat: 'Un tapis', tenue: 5,
      consigne: 'Dos plat, bassin de niveau, allonge loin plutôt que haut.',
      points: [
        'À quatre pattes : mains sous les épaules, genoux sous les hanches.',
        'Tends un bras devant et la jambe opposée derrière, à l’horizontale.',
        'Tiens 5 secondes sans que le bassin bascule, reviens. Change de côté.',
      ],
      attention: 'Autant de chaque côté. Pas plus d’un côté que de l’autre.',
      pourquoi: 'Gainage recommandé pour la scoliose, sans charge sur la colonne.',
      scene: {
        props: [F, MAT(60, 270)],
        k: [
          { p: { hip: [150, 181], tl: -10, tu: -12, nk: -14, hd: 0, aN: [90, 90], aF: [92, 88], lN: [90, 180, 180], lF: [91, 180, 180] }, h: 0.6 },
          { p: { hip: [150, 181], tl: -10, tu: -12, nk: -14, hd: 0, aN: [-12, -12], aF: [92, 88], lN: [90, 180, 180], lF: [178, 180, 96] }, t: 1.2, h: 1.8 },
          { p: { hip: [150, 181], tl: -10, tu: -12, nk: -14, hd: 0, aN: [90, 90], aF: [92, 88], lN: [90, 180, 180], lF: [91, 180, 180] }, t: 1, h: 0.5 },
          { p: { hip: [150, 181], tl: -10, tu: -12, nk: -14, hd: 0, aN: [90, 90], aF: [-10, -10], lN: [178, 180, 96], lF: [91, 180, 180] }, t: 1.2, h: 1.8 },
        ],
        lab: [null, 'Tenir 5 s', null, 'Tenir 5 s'],
      },
    },
    'planche': {
      nom: 'Planche sur les avant-bras', court: 'Planche', type: 'secs', unite: 's',
      mat: 'Un tapis', tenue: 0,
      consigne: 'Corps aligné, ventre rentré, sans creuser le bas du dos.',
      points: [
        'Avant-bras au sol, coudes sous les épaules.',
        'Monte sur la pointe des pieds : chevilles, hanches, épaules et tête en ligne.',
        'Serre les fessiers, respire. Redescends avant que le dos se creuse.',
      ],
      attention: 'Si le bas du dos tire, pose les genoux.',
      pourquoi: 'Gainage sans charge sur la colonne. Remplace le relevé de jambes et le crunch, en attente du kiné.',
      monte: '+10 s par série',
      scene: {
        props: [F, MAT(60, 270)],
        k: [
          { p: { hip: [184, 220], tl: -20, tu: -24, nk: -18, hd: 0, aN: [93, 0], aF: [91, -2], lN: [178, 179, 120], lF: [179, 180, 120] }, h: 0.8 },
          { p: { hip: [179, 209], tl: -10.7, tu: -10.7, nk: -12, hd: 4, aN: [90, 0], aF: [88, -2], lN: [169.3, 169.3, 40], lF: [170, 169.5, 40] }, t: 1.3, h: 2.6 },
        ],
        lab: [null, 'Tenir'],
      },
    },
    'pallof': {
      nom: 'Pallof press à l’élastique', court: 'Pallof', type: 'reps', unite: 'répétitions', cote: ['Côté faible d’abord', 'Autre côté, même nombre'],
      mat: 'Un élastique accroché sur le côté, à hauteur de poitrine', tenue: 5,
      consigne: 'De profil à l’élastique, pousse bras tendus : le tronc ne tourne pas.',
      points: [
        'Debout de profil à l’accroche, mains jointes contre le sternum.',
        'Pousse les mains droit devant toi. L’élastique tire sur le côté : résiste.',
        'Tiens 5 secondes bras tendus, ramène. Côté faible d’abord.',
      ],
      attention: 'L’autre côté s’arrête au nombre fait du côté faible.',
      pourquoi: 'Gainage anti-rotation, sans plier ni charger la colonne.',
      monte: 'Élastique plus dur',
      scene: {
        props: [F, { t: 'post', x: 128, y: 92, h: 162, front: true, fill: '#B9AE9B' }], band: [128, 98],
        k: [
          { p: S({ hip: [200, 145], aN: [100, -15], aF: [98, -14], lN: [80, 100, 0], lF: [100, 82, 0] }), h: 0.5 },
          { p: S({ hip: [200, 145], aN: [12, 12], aF: [13, 13], lN: [80, 100, 0], lF: [100, 82, 0] }), t: 1, h: 1.8 },
        ],
        lab: ['Élastique sur le côté', 'Tenir 5 s sans tourner'],
      },
    },
    'extension-dos': {
      nom: 'Extension du dos au sol', court: 'Extension', type: 'reps', unite: 'répétitions',
      mat: 'Un tapis', tenue: 0,
      consigne: 'Monte jusqu’au corps aligné, pas plus haut. Poids du corps, sans charge.',
      points: [
        'À plat ventre, les deux jambes au sol, bras le long du corps.',
        'Décolle la poitrine de quelques centimètres en gardant le regard vers le sol.',
        'Redescends lentement. Les deux jambes restent au sol.',
      ],
      attention: 'Jamais sur une jambe, jamais avec un poids. Pas de cambrure forcée.',
      pourquoi: 'Renforce les muscles du dos sans charge, des deux côtés pareils.',
      scene: {
        vb: '40 120 270 175', props: [F, MAT(60, 270)],
        k: [
          { p: { hip: [175, 220], tl: 0, tu: 0, nk: 0, hd: 0, aN: [178, 180], aF: [177, 179], lN: [180, 180, 182], lF: [180, 180, 182] }, h: 0.7 },
          { p: { hip: [175, 220], tl: -4, tu: -16, nk: -15, hd: 3, aN: [170, 178], aF: [169, 177], lN: [180, 180, 182], lF: [180, 180, 182] }, t: 1.2, h: 1 },
        ],
      },
    },
    'etirement-pecs': {
      nom: 'Étirement des pecs dans la porte', court: 'Pecs', type: 'secs', unite: 's', cote: ['Bras droit', 'Bras gauche'],
      mat: 'Un encadrement de porte', tenue: 0,
      consigne: 'Avant-bras sur le montant, coude à hauteur d’épaule, avance d’un pas.',
      points: [
        'Pose l’avant-bras sur le montant de la porte, coude à hauteur d’épaule.',
        'Avance d’un pas jusqu’à sentir l’étirement devant l’épaule et la poitrine.',
        'Respire et reste 30 secondes. Puis l’autre bras.',
      ],
      attention: 'Les deux côtés, autant. Ça tire, ça ne fait pas mal.',
      pourquoi: 'Ouvre l’avant des épaules que les poussées et l’escalade raccourcissent.',
      scene: {
        props: [F, { t: 'frame', x: 176, y: -20, w: 12, h: 255 }],
        k: [
          { p: S({ hip: [200, 141], aN: [180, -90], sN: [0.5, 1], aF: [96, 90] }), h: 0.6 },
          { p: S({ hip: [214, 144], aN: [180, -90], sN: [0.97, 1], aF: [98, 92], lN: [70, 100, 0], lF: [112, 88, 0] }), t: 1.4, h: 1.8 },
        ],
      },
    },
  };

  // Programmes. min/max = fourchette de la dose ; une série par côté si l'exercice a `cote`.
  const PROG = {
    maison: {
      nom: 'Séance maison', duree: '25 min', jours: [3, 0], quand: 'Mercredi et dimanche, 15 h',
      blocs: [
        { nom: 'Ouvrir', ex: [['respiration-9090', 1, 6, 8, 0], ['rouleau-thoracique', 2, 8, 10, 30], ['suspension', 2, 30, 60, 60]] },
        { nom: 'Tête et épaules', ex: [['chin-tuck', 2, 10, 10, 20], ['wall-angels', 2, 10, 10, 30], ['face-pull', 3, 15, 15, 45]] },
        { nom: 'Gainage', ex: [['bird-dog', 2, 8, 8, 30], ['planche', 3, 20, 30, 30], ['pallof', 2, 8, 8, 30], ['extension-dos', 2, 10, 10, 45]] },
        { nom: 'Finir', ex: [['etirement-pecs', 2, 30, 30, 0]] },
      ],
    },
    socle: {
      nom: 'Socle du jour', duree: '10 min', jours: [1, 2, 4, 5, 6], quand: 'Le soir, après l’écran',
      blocs: [
        { nom: 'Décompresser', ex: [['suspension', 2, 30, 45, 45]] },
        { nom: 'Mobiliser', ex: [['rouleau-thoracique', 1, 8, 10, 0], ['respiration-9090', 1, 6, 8, 0]] },
        { nom: 'Contrôler', ex: [['chin-tuck', 2, 10, 10, 20], ['wall-angels', 2, 10, 10, 30]] },
      ],
    },
    express: {
      nom: 'Express', duree: '3 min', jours: [], quand: 'Si une seule chose est faisable',
      blocs: [{ nom: 'Le minimum qui compte', ex: [['suspension', 1, 30, 45, 0], ['respiration-9090', 1, 6, 8, 0]] }],
    },
  };

  const STOP = 'Douleur franche dans le bas du dos, fourmillements, vertiges ou points visuels : l’exercice s’arrête aujourd’hui.';
  const JAMAIS = [
    ['Travail d’un seul côté', 'Pas avant le kiné : ta courbe a deux côtés creux opposés.'],
    ['Étirer le flanc gauche', 'Il est surmené, pas raccourci.'],
    ['Relevé de jambes, crunch', 'En attente du kiné : planche et Pallof à la place.'],
    ['Charge sur le bas du dos', 'Plafond tant que le kiné n’a pas tranché.'],
  ];

  window.DATA = { EX, PROG, STOP, JAMAIS };
})();
