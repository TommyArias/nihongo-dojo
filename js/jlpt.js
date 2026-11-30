'use strict';

/* =========================================================
   Niveaux du JLPT (Japanese-Language Proficiency Test)
   Les volumes « officiels » sont des estimations courantes :
   le JLPT ne publie plus de listes depuis 2010.
   ========================================================= */
const JLPT_LEVELS = [
  {
    id: 'N5', name: 'Débutant', passMark: 80,
    estimate: { kanji: 100, vocab: 800 },
    can: [
      'Lire les hiragana, les katakana et des kanji très courants.',
      'Comprendre des phrases simples sur la vie de tous les jours.',
      'Suivre une conversation lente : se présenter, acheter, demander son chemin.',
    ],
  },
  {
    id: 'N4', name: 'Élémentaire', passMark: 90,
    estimate: { kanji: 300, vocab: 1500 },
    can: [
      'Lire des textes courts sur des sujets familiers.',
      'Conjuguer les verbes (formes en て, ない, た, potentiel).',
      'Comprendre une conversation quotidienne parlée un peu lentement.',
    ],
  },
  {
    id: 'N3', name: 'Intermédiaire', passMark: 95,
    estimate: { kanji: 650, vocab: 3750 },
    can: [
      'Comprendre le japonais du quotidien dans une bonne mesure.',
      'Saisir l’essentiel d’un titre de journal ou d’un texte un peu plus long.',
      'Suivre une conversation à une vitesse presque naturelle.',
    ],
  },
  {
    id: 'N2', name: 'Avancé', passMark: 90,
    estimate: { kanji: 1000, vocab: 6000 },
    can: [
      'Lire des articles de presse, critiques et commentaires clairs.',
      'Suivre des conversations et des informations à vitesse naturelle.',
      'Le niveau souvent demandé pour travailler dans une entreprise japonaise.',
    ],
  },
  {
    id: 'N1', name: 'Expert', passMark: 100,
    estimate: { kanji: 2000, vocab: 10000 },
    can: [
      'Comprendre des textes complexes et abstraits (éditoriaux, essais).',
      'Suivre conférences, débats et actualités dans toutes leurs nuances.',
      'Le niveau le plus élevé, proche d’un locuteur natif cultivé.',
    ],
  },
];

/* ---------- Vocabulaire N4 → N1 : [japonais, kana, romaji, français] ---------- */
const JLPT_VOCAB = [
  { id: 'n4-quotidien', level: 'N4', title: 'Vie quotidienne', icon: '生', words: [
    ['季節', 'きせつ', 'kisetsu', 'saison'],
    ['天気予報', 'てんきよほう', 'tenki yohō', 'prévisions météo'],
    ['旅行', 'りょこう', 'ryokō', 'voyage'],
    ['趣味', 'しゅみ', 'shumi', 'passe-temps, loisir'],
    ['約束', 'やくそく', 'yakusoku', 'promesse, rendez-vous'],
    ['準備', 'じゅんび', 'junbi', 'préparation'],
    ['説明', 'せつめい', 'setsumei', 'explication'],
    ['経験', 'けいけん', 'keiken', 'expérience'],
    ['予定', 'よてい', 'yotei', 'programme, ce qui est prévu'],
    ['会議', 'かいぎ', 'kaigi', 'réunion'],
    ['試験', 'しけん', 'shiken', 'examen'],
    ['意見', 'いけん', 'iken', 'opinion'],
    ['空港', 'くうこう', 'kūkō', 'aéroport'],
    ['地図', 'ちず', 'chizu', 'carte (géographique)'],
  ]},
  { id: 'n4-actions', level: 'N4', title: 'Verbes utiles', icon: '動', words: [
    ['始める', 'はじめる', 'hajimeru', 'commencer (qqch)'],
    ['終わる', 'おわる', 'owaru', 'se terminer'],
    ['調べる', 'しらべる', 'shiraberu', 'chercher, vérifier'],
    ['決める', 'きめる', 'kimeru', 'décider'],
    ['忘れる', 'わすれる', 'wasureru', 'oublier'],
    ['覚える', 'おぼえる', 'oboeru', 'mémoriser, retenir'],
    ['手伝う', 'てつだう', 'tetsudau', 'aider'],
    ['送る', 'おくる', 'okuru', 'envoyer'],
    ['集める', 'あつめる', 'atsumeru', 'rassembler, collectionner'],
    ['遅れる', 'おくれる', 'okureru', 'être en retard'],
    ['慣れる', 'なれる', 'nareru', 's’habituer'],
    ['間に合う', 'まにあう', 'maniau', 'arriver à temps'],
  ]},
  { id: 'n4-decrire', level: 'N4', title: 'Décrire', icon: '様', words: [
    ['便利', 'べんり', 'benri', 'pratique'],
    ['大切', 'たいせつ', 'taisetsu', 'important, précieux'],
    ['簡単', 'かんたん', 'kantan', 'simple, facile'],
    ['危ない', 'あぶない', 'abunai', 'dangereux'],
    ['珍しい', 'めずらしい', 'mezurashii', 'rare, inhabituel'],
    ['正しい', 'ただしい', 'tadashii', 'correct, juste'],
    ['厳しい', 'きびしい', 'kibishii', 'sévère, strict'],
    ['丁寧', 'ていねい', 'teinei', 'poli, soigné'],
    ['特に', 'とくに', 'toku ni', 'particulièrement'],
    ['必ず', 'かならず', 'kanarazu', 'sans faute, à coup sûr'],
    ['急に', 'きゅうに', 'kyū ni', 'soudainement'],
  ]},

  { id: 'n3-societe', level: 'N3', title: 'Société & travail', icon: '社', words: [
    ['経済', 'けいざい', 'keizai', 'économie'],
    ['政治', 'せいじ', 'seiji', 'politique'],
    ['社会', 'しゃかい', 'shakai', 'société'],
    ['環境', 'かんきょう', 'kankyō', 'environnement'],
    ['情報', 'じょうほう', 'jōhō', 'information'],
    ['関係', 'かんけい', 'kankei', 'relation, rapport'],
    ['結果', 'けっか', 'kekka', 'résultat'],
    ['原因', 'げんいん', 'gen’in', 'cause'],
    ['状態', 'じょうたい', 'jōtai', 'état, condition'],
    ['目的', 'もくてき', 'mokuteki', 'but, objectif'],
    ['給料', 'きゅうりょう', 'kyūryō', 'salaire'],
    ['機会', 'きかい', 'kikai', 'occasion, opportunité'],
    ['違い', 'ちがい', 'chigai', 'différence'],
  ]},
  { id: 'n3-verbes', level: 'N3', title: 'Verbes & adverbes', icon: '働', words: [
    ['比べる', 'くらべる', 'kuraberu', 'comparer'],
    ['増える', 'ふえる', 'fueru', 'augmenter'],
    ['減る', 'へる', 'heru', 'diminuer'],
    ['続ける', 'つづける', 'tsuzukeru', 'continuer (qqch)'],
    ['選ぶ', 'えらぶ', 'erabu', 'choisir'],
    ['守る', 'まもる', 'mamoru', 'protéger, respecter (une règle)'],
    ['認める', 'みとめる', 'mitomeru', 'reconnaître, admettre'],
    ['伝える', 'つたえる', 'tsutaeru', 'transmettre (un message)'],
    ['断る', 'ことわる', 'kotowaru', 'refuser'],
    ['我慢する', 'がまんする', 'gaman suru', 'endurer, se retenir'],
    ['確か', 'たしか', 'tashika', 'sûr ; si je ne me trompe pas'],
    ['全然', 'ぜんぜん', 'zenzen', 'pas du tout (avec négation)'],
    ['偶然', 'ぐうぜん', 'gūzen', 'par hasard'],
  ]},

  { id: 'n2-notions', level: 'N2', title: 'Notions abstraites', icon: '論', words: [
    ['影響', 'えいきょう', 'eikyō', 'influence'],
    ['解決', 'かいけつ', 'kaiketsu', 'résolution (d’un problème)'],
    ['判断', 'はんだん', 'handan', 'jugement, décision'],
    ['責任', 'せきにん', 'sekinin', 'responsabilité'],
    ['傾向', 'けいこう', 'keikō', 'tendance'],
    ['価値', 'かち', 'kachi', 'valeur'],
    ['制度', 'せいど', 'seido', 'système, institution'],
    ['現象', 'げんしょう', 'genshō', 'phénomène'],
    ['範囲', 'はんい', 'han’i', 'étendue, portée'],
    ['証拠', 'しょうこ', 'shōko', 'preuve'],
    ['対策', 'たいさく', 'taisaku', 'mesure (pour contrer)'],
    ['印象', 'いんしょう', 'inshō', 'impression'],
  ]},
  { id: 'n2-verbes', level: 'N2', title: 'Verbes & nuances', icon: '述', words: [
    ['与える', 'あたえる', 'ataeru', 'donner, accorder'],
    ['防ぐ', 'ふせぐ', 'fusegu', 'prévenir, empêcher'],
    ['支える', 'ささえる', 'sasaeru', 'soutenir'],
    ['含む', 'ふくむ', 'fukumu', 'contenir, inclure'],
    ['補う', 'おぎなう', 'oginau', 'compenser, combler'],
    ['異なる', 'ことなる', 'kotonaru', 'différer'],
    ['述べる', 'のべる', 'noberu', 'exposer, déclarer'],
    ['迫る', 'せまる', 'semaru', 'approcher, presser'],
    ['実際', 'じっさい', 'jissai', 'en réalité'],
    ['次第に', 'しだいに', 'shidai ni', 'progressivement'],
    ['相変わらず', 'あいかわらず', 'aikawarazu', 'comme toujours'],
    ['曖昧', 'あいまい', 'aimai', 'ambigu, vague'],
  ]},

  { id: 'n1-soutenu', level: 'N1', title: 'Langue soutenue', icon: '雅', words: [
    ['把握', 'はあく', 'haaku', 'saisir, avoir une vue d’ensemble'],
    ['妥協', 'だきょう', 'dakyō', 'compromis'],
    ['矛盾', 'むじゅん', 'mujun', 'contradiction'],
    ['措置', 'そち', 'sochi', 'mesure (administrative)'],
    ['懸念', 'けねん', 'kenen', 'préoccupation, crainte'],
    ['貢献', 'こうけん', 'kōken', 'contribution'],
    ['抜本的', 'ばっぽんてき', 'bapponteki', 'radical, en profondeur'],
    ['顕著', 'けんちょ', 'kencho', 'remarquable, marqué'],
    ['円滑', 'えんかつ', 'enkatsu', 'fluide, sans accroc'],
    ['示唆', 'しさ', 'shisa', 'suggestion, indication'],
    ['根拠', 'こんきょ', 'konkyo', 'fondement, justification'],
    ['漠然', 'ばくぜん', 'bakuzen', 'vague, flou'],
  ]},
  { id: 'n1-verbes', level: 'N1', title: 'Verbes littéraires', icon: '筆', words: [
    ['促す', 'うながす', 'unagasu', 'inciter, presser'],
    ['損なう', 'そこなう', 'sokonau', 'nuire à, abîmer'],
    ['賄う', 'まかなう', 'makanau', 'couvrir (des frais), subvenir'],
    ['携わる', 'たずさわる', 'tazusawaru', 'participer à, être impliqué dans'],
    ['培う', 'つちかう', 'tsuchikau', 'cultiver, développer (une qualité)'],
    ['覆す', 'くつがえす', 'kutsugaesu', 'renverser, infirmer'],
    ['阻む', 'はばむ', 'habamu', 'entraver, faire obstacle'],
    ['委ねる', 'ゆだねる', 'yudaneru', 'confier, s’en remettre à'],
    ['怠る', 'おこたる', 'okotaru', 'négliger'],
    ['甚だしい', 'はなはだしい', 'hanahadashii', 'extrême, excessif'],
    ['潔い', 'いさぎよい', 'isagiyoi', 'digne, sans regret'],
    ['殊に', 'ことに', 'koto ni', 'particulièrement'],
  ]},
];

/* ---------- Kanji : [kanji, on, kun, sens, [[mot, lecture, sens], …]] ---------- */
const JLPT_KANJI = {
  N5: [
    ['一', 'イチ', 'ひと(つ)', 'un', [['一人', 'ひとり', 'une personne, seul']]],
    ['二', 'ニ', 'ふた(つ)', 'deux', [['二月', 'にがつ', 'février']]],
    ['三', 'サン', 'みっ(つ)', 'trois', [['三日', 'みっか', 'le 3 du mois']]],
    ['四', 'シ', 'よ・よん', 'quatre', [['四月', 'しがつ', 'avril']]],
    ['五', 'ゴ', 'いつ(つ)', 'cinq', [['五分', 'ごふん', 'cinq minutes']]],
    ['六', 'ロク', 'むっ(つ)', 'six', [['六時', 'ろくじ', 'six heures']]],
    ['七', 'シチ', 'なな', 'sept', [['七月', 'しちがつ', 'juillet']]],
    ['八', 'ハチ', 'やっ(つ)', 'huit', [['八月', 'はちがつ', 'août']]],
    ['九', 'キュウ・ク', 'ここの(つ)', 'neuf', [['九月', 'くがつ', 'septembre']]],
    ['十', 'ジュウ', 'とお', 'dix', [['十日', 'とおか', 'le 10 du mois']]],
    ['百', 'ヒャク', '—', 'cent', [['三百', 'さんびゃく', 'trois cents']]],
    ['今', 'コン', 'いま', 'maintenant', [['今日', 'きょう', 'aujourd’hui'], ['今週', 'こんしゅう', 'cette semaine']]],
    ['分', 'ブン・フン', 'わ(かる)', 'minute, partie', [['分かる', 'わかる', 'comprendre'], ['十分', 'じゅっぷん', 'dix minutes']]],
    ['半', 'ハン', 'なか(ば)', 'moitié', [['三時半', 'さんじはん', 'trois heures et demie']]],
    ['午', 'ゴ', '—', 'midi', [['午前', 'ごぜん', 'le matin (a.m.)']]],
    ['前', 'ゼン', 'まえ', 'avant, devant', [['名前', 'なまえ', 'nom']]],
    ['後', 'ゴ・コウ', 'あと・うし(ろ)', 'après, derrière', [['午後', 'ごご', 'l’après-midi']]],
    ['毎', 'マイ', '—', 'chaque', [['毎朝', 'まいあさ', 'chaque matin']]],
    ['週', 'シュウ', '—', 'semaine', [['来週', 'らいしゅう', 'la semaine prochaine']]],
    ['左', 'サ', 'ひだり', 'gauche', [['左', 'ひだり', 'la gauche']]],
    ['右', 'ウ', 'みぎ', 'droite', [['右', 'みぎ', 'la droite']]],
    ['外', 'ガイ', 'そと', 'extérieur', [['外国', 'がいこく', 'pays étranger']]],
    ['出', 'シュツ', 'で(る)・だ(す)', 'sortir', [['出口', 'でぐち', 'sortie']]],
    ['入', 'ニュウ', 'はい(る)・い(れる)', 'entrer', [['入口', 'いりぐち', 'entrée']]],
    ['休', 'キュウ', 'やす(む)', 'repos', [['休み', 'やすみ', 'congé, vacances']]],
    ['来', 'ライ', 'く(る)', 'venir', [['来年', 'らいねん', 'l’an prochain']]],
    ['会', 'カイ', 'あ(う)', 'rencontrer, réunion', [['会社', 'かいしゃ', 'entreprise']]],
    ['車', 'シャ', 'くるま', 'voiture', [['電車', 'でんしゃ', 'train']]],
    ['電', 'デン', '—', 'électricité', [['電話', 'でんわ', 'téléphone']]],
    ['語', 'ゴ', 'かた(る)', 'langue, mot', [['日本語', 'にほんご', 'langue japonaise']]],
    ['聞', 'ブン', 'き(く)', 'entendre, écouter', [['聞く', 'きく', 'écouter']]],
    ['父', 'フ', 'ちち', 'père', [['お父さん', 'おとうさん', 'père (de qqn)']]],
    ['母', 'ボ', 'はは', 'mère', [['お母さん', 'おかあさん', 'mère (de qqn)']]],
    ['友', 'ユウ', 'とも', 'ami', [['友達', 'ともだち', 'ami(e)']]],
    ['高', 'コウ', 'たか(い)', 'haut, cher', [['高校', 'こうこう', 'lycée']]],
    ['長', 'チョウ', 'なが(い)', 'long, chef', [['社長', 'しゃちょう', 'PDG']]],
    ['校', 'コウ', '—', 'école', [['学校', 'がっこう', 'école']]],
    ['駅', 'エキ', '—', 'gare', [['駅', 'えき', 'gare']]],
    ['新', 'シン', 'あたら(しい)', 'nouveau', [['新聞', 'しんぶん', 'journal']]],
    ['古', 'コ', 'ふる(い)', 'vieux', [['古い', 'ふるい', 'vieux']]],
    ['安', 'アン', 'やす(い)', 'bon marché, paisible', [['安全', 'あんぜん', 'sécurité']]],
  ],
  N4: [
    ['動', 'ドウ', 'うご(く)', 'bouger', [['動物', 'どうぶつ', 'animal']]],
    ['働', 'ドウ', 'はたら(く)', 'travailler', [['働く', 'はたらく', 'travailler']]],
    ['思', 'シ', 'おも(う)', 'penser', [['思い出', 'おもいで', 'souvenir']]],
    ['考', 'コウ', 'かんが(える)', 'réfléchir', [['考える', 'かんがえる', 'réfléchir']]],
    ['知', 'チ', 'し(る)', 'savoir, connaître', [['知る', 'しる', 'savoir']]],
    ['習', 'シュウ', 'なら(う)', 'apprendre (auprès de qqn)', [['習う', 'ならう', 'apprendre'], ['練習', 'れんしゅう', 'entraînement']]],
    ['始', 'シ', 'はじ(める)', 'commencer', [['始める', 'はじめる', 'commencer']]],
    ['終', 'シュウ', 'お(わる)', 'finir', [['終わる', 'おわる', 'se terminer']]],
    ['送', 'ソウ', 'おく(る)', 'envoyer', [['送る', 'おくる', 'envoyer']]],
    ['写', 'シャ', 'うつ(す)', 'copier, photographier', [['写真', 'しゃしん', 'photo']]],
    ['真', 'シン', 'ま', 'vrai, pur', [['真ん中', 'まんなか', 'le milieu']]],
    ['族', 'ゾク', '—', 'famille, tribu', [['家族', 'かぞく', 'famille']]],
    ['堂', 'ドウ', '—', 'salle, hall', [['食堂', 'しょくどう', 'cantine']]],
    ['旅', 'リョ', 'たび', 'voyage', [['旅行', 'りょこう', 'voyage']]],
    ['開', 'カイ', 'ひら(く)・あ(ける)', 'ouvrir', [['開ける', 'あける', 'ouvrir']]],
    ['閉', 'ヘイ', 'し(める)・と(じる)', 'fermer', [['閉める', 'しめる', 'fermer']]],
    ['早', 'ソウ', 'はや(い)', 'tôt', [['早い', 'はやい', 'tôt, rapide']]],
    ['洋', 'ヨウ', '—', 'océan, occidental', [['洋服', 'ようふく', 'vêtements (occidentaux)']]],
    ['病', 'ビョウ', 'やまい', 'maladie', [['病気', 'びょうき', 'maladie']]],
    ['院', 'イン', '—', 'institution', [['病院', 'びょういん', 'hôpital']]],
    ['医', 'イ', '—', 'médecine', [['医者', 'いしゃ', 'médecin']]],
    ['春', 'シュン', 'はる', 'printemps', [['春', 'はる', 'printemps']]],
    ['夏', 'カ', 'なつ', 'été', [['夏休み', 'なつやすみ', 'vacances d’été']]],
    ['秋', 'シュウ', 'あき', 'automne', [['秋', 'あき', 'automne']]],
    ['冬', 'トウ', 'ふゆ', 'hiver', [['冬', 'ふゆ', 'hiver']]],
    ['意', 'イ', '—', 'intention, sens', [['意見', 'いけん', 'opinion']]],
    ['味', 'ミ', 'あじ', 'goût', [['意味', 'いみ', 'sens, signification']]],
    ['料', 'リョウ', '—', 'frais, matière', [['料理', 'りょうり', 'cuisine (plats)']]],
    ['理', 'リ', '—', 'raison, logique', [['理由', 'りゆう', 'raison']]],
  ],
  N3: [
    ['政', 'セイ', 'まつりごと', 'politique, gouvernement', [['政治', 'せいじ', 'politique']]],
    ['治', 'ジ・チ', 'なお(す)・おさ(める)', 'gouverner, guérir', [['治る', 'なおる', 'guérir']]],
    ['経', 'ケイ', 'へ(る)', 'passer par, gérer', [['経済', 'けいざい', 'économie']]],
    ['済', 'サイ', 'す(む)', 'régler, finir', [['済む', 'すむ', 'être réglé']]],
    ['関', 'カン', 'せき', 'barrière, rapport', [['関係', 'かんけい', 'relation']]],
    ['係', 'ケイ', 'かかり', 'lien, responsable', [['係員', 'かかりいん', 'préposé']]],
    ['結', 'ケツ', 'むす(ぶ)', 'nouer, conclure', [['結婚', 'けっこん', 'mariage']]],
    ['果', 'カ', 'は(たす)', 'fruit, résultat', [['結果', 'けっか', 'résultat']]],
    ['情', 'ジョウ', 'なさ(け)', 'sentiment', [['情報', 'じょうほう', 'information']]],
    ['報', 'ホウ', 'むく(いる)', 'rapport, nouvelle', [['予報', 'よほう', 'prévision']]],
    ['増', 'ゾウ', 'ふ(える)', 'augmenter', [['増える', 'ふえる', 'augmenter']]],
    ['減', 'ゲン', 'へ(る)', 'diminuer', [['減る', 'へる', 'diminuer']]],
    ['選', 'セン', 'えら(ぶ)', 'choisir', [['選挙', 'せんきょ', 'élection']]],
    ['続', 'ゾク', 'つづ(く)', 'continuer', [['続ける', 'つづける', 'continuer']]],
    ['違', 'イ', 'ちが(う)', 'différer', [['違う', 'ちがう', 'être différent']]],
    ['調', 'チョウ', 'しら(べる)', 'examiner, ton', [['調子', 'ちょうし', 'forme, état']]],
    ['確', 'カク', 'たし(か)', 'certain', [['確認', 'かくにん', 'vérification']]],
    ['守', 'シュ・ス', 'まも(る)', 'protéger', [['留守', 'るす', 'absence (de chez soi)']]],
    ['伝', 'デン', 'つた(える)', 'transmettre', [['手伝う', 'てつだう', 'aider']]],
    ['比', 'ヒ', 'くら(べる)', 'comparer', [['比べる', 'くらべる', 'comparer']]],
    ['原', 'ゲン', 'はら', 'plaine, origine', [['原因', 'げんいん', 'cause']]],
    ['因', 'イン', 'よ(る)', 'cause', [['原因', 'げんいん', 'cause']]],
    ['状', 'ジョウ', '—', 'état, lettre', [['状態', 'じょうたい', 'état']]],
    ['態', 'タイ', '—', 'attitude, état', [['態度', 'たいど', 'attitude']]],
  ],
  N2: [
    ['影', 'エイ', 'かげ', 'ombre', [['影響', 'えいきょう', 'influence']]],
    ['響', 'キョウ', 'ひび(く)', 'résonner', [['響く', 'ひびく', 'résonner']]],
    ['解', 'カイ', 'と(く)', 'résoudre, défaire', [['解決', 'かいけつ', 'résolution']]],
    ['判', 'ハン・バン', '—', 'juger, sceau', [['判断', 'はんだん', 'jugement']]],
    ['断', 'ダン', 'ことわ(る)', 'couper, refuser', [['断る', 'ことわる', 'refuser']]],
    ['責', 'セキ', 'せ(める)', 'blâmer, devoir', [['責任', 'せきにん', 'responsabilité']]],
    ['任', 'ニン', 'まか(せる)', 'confier', [['任せる', 'まかせる', 'confier']]],
    ['価', 'カ', 'あたい', 'prix, valeur', [['価格', 'かかく', 'prix']]],
    ['値', 'チ', 'ね・あたい', 'valeur, prix', [['値段', 'ねだん', 'prix']]],
    ['制', 'セイ', '—', 'système, contrôle', [['制度', 'せいど', 'système']]],
    ['証', 'ショウ', 'あかし', 'preuve', [['証明', 'しょうめい', 'certificat, preuve']]],
    ['拠', 'キョ', 'よ(る)', 'base, appui', [['証拠', 'しょうこ', 'preuve']]],
    ['策', 'サク', '—', 'mesure, plan', [['対策', 'たいさく', 'contre-mesure']]],
    ['与', 'ヨ', 'あた(える)', 'donner', [['与える', 'あたえる', 'accorder']]],
    ['防', 'ボウ', 'ふせ(ぐ)', 'protéger, prévenir', [['予防', 'よぼう', 'prévention']]],
    ['支', 'シ', 'ささ(える)', 'soutenir, branche', [['支店', 'してん', 'succursale']]],
    ['含', 'ガン', 'ふく(む)', 'contenir', [['含む', 'ふくむ', 'inclure']]],
    ['異', 'イ', 'こと(なる)', 'différent', [['異なる', 'ことなる', 'différer']]],
    ['際', 'サイ', 'きわ', 'bord, occasion', [['国際', 'こくさい', 'international']]],
    ['象', 'ショウ・ゾウ', '—', 'phénomène, éléphant', [['印象', 'いんしょう', 'impression']]],
  ],
  N1: [
    ['把', 'ハ', '—', 'saisir, tenir', [['把握', 'はあく', 'saisir, comprendre']]],
    ['握', 'アク', 'にぎ(る)', 'serrer, empoigner', [['握手', 'あくしゅ', 'poignée de main']]],
    ['妥', 'ダ', '—', 'convenable, apaiser', [['妥協', 'だきょう', 'compromis']]],
    ['矛', 'ム', 'ほこ', 'hallebarde', [['矛盾', 'むじゅん', 'contradiction']]],
    ['盾', 'ジュン', 'たて', 'bouclier', [['矛盾', 'むじゅん', 'contradiction']]],
    ['措', 'ソ', '—', 'placer, disposer', [['措置', 'そち', 'mesure']]],
    ['懸', 'ケン・ケ', 'か(ける)', 'suspendre, enjeu', [['懸念', 'けねん', 'préoccupation']]],
    ['貢', 'コウ', 'みつ(ぐ)', 'tribut', [['貢献', 'こうけん', 'contribution']]],
    ['献', 'ケン・コン', '—', 'offrir', [['献立', 'こんだて', 'menu']]],
    ['顕', 'ケン', '—', 'évident, manifeste', [['顕著', 'けんちょ', 'remarquable']]],
    ['滑', 'カツ', 'すべ(る)', 'glisser', [['円滑', 'えんかつ', 'fluide']]],
    ['唆', 'サ', 'そそのか(す)', 'inciter', [['示唆', 'しさ', 'suggestion']]],
    ['促', 'ソク', 'うなが(す)', 'presser, inciter', [['促進', 'そくしん', 'promotion, accélération']]],
    ['損', 'ソン', 'そこ(なう)', 'perte, nuire', [['損害', 'そんがい', 'dommage']]],
    ['賄', 'ワイ', 'まかな(う)', 'fournir, corrompre', [['賄賂', 'わいろ', 'pot-de-vin']]],
    ['培', 'バイ', 'つちか(う)', 'cultiver', [['栽培', 'さいばい', 'culture (de plantes)']]],
    ['覆', 'フク', 'おお(う)・くつがえ(す)', 'couvrir, renverser', [['覆う', 'おおう', 'couvrir']]],
    ['阻', 'ソ', 'はば(む)', 'entraver', [['阻止', 'そし', 'blocage']]],
    ['怠', 'タイ', 'おこた(る)・なま(ける)', 'négliger, paresse', [['怠ける', 'なまける', 'paresser']]],
  ],
};

/* ---------- Grammaire N4 → N1 (même format que LESSONS) ---------- */
const JLPT_LESSONS = [
  /* ===== N4 ===== */
  {
    level: 'N4', title: 'La forme en て', summary: 'La forme qui relie tout : demander, décrire une action en cours.',
    body: `
      <p>La forme en <b class="jp">て</b> sert à enchaîner des actions et à construire des dizaines de tournures.</p>
      <table class="mini-table">
        <tr><th>Groupe</th><th>Dictionnaire</th><th>Forme て</th></tr>
        <tr><td>Groupe 2 (～る)</td><td class="jp">たべる</td><td class="jp">たべて</td></tr>
        <tr><td>く → いて</td><td class="jp">かく</td><td class="jp">かいて</td></tr>
        <tr><td>む・ぶ・ぬ → んで</td><td class="jp">のむ</td><td class="jp">のんで</td></tr>
        <tr><td>う・つ・る → って</td><td class="jp">かう</td><td class="jp">かって</td></tr>
        <tr><td>す → して</td><td class="jp">はなす</td><td class="jp">はなして</td></tr>
        <tr><td>Irréguliers</td><td class="jp">する・くる・いく</td><td class="jp">して・きて・いって</td></tr>
      </table>
      <ul>
        <li><b class="jp">～てください</b> : demande polie (« faites… s’il vous plaît »).</li>
        <li><b class="jp">～ています</b> : action en cours ou état qui dure.</li>
      </ul>`,
    ex: [
      ['ちょっと まってください。', 'Chotto matte kudasai.', 'Attendez un instant, s’il vous plaît.'],
      ['いま、ごはんを たべています。', 'Ima, gohan o tabete imasu.', 'Je suis en train de manger.'],
      ['あさ おきて、シャワーを あびます。', 'Asa okite, shawā o abimasu.', 'Le matin, je me lève et je prends une douche.'],
    ],
    quiz: [
      ['La forme て de のむ (boire) :', ['のんで', 'のみて', 'のって', 'のむて'], 0],
      ['La forme て de いく (aller) :', ['いって', 'いいて', 'いきて', 'いくて'], 0],
    ],
  },
  {
    level: 'N4', title: 'La forme en ない', summary: 'Le négatif familier, et « ne faites pas… ».',
    body: `
      <p>La forme en <b class="jp">ない</b> est le négatif « neutre » (entre amis, ou dans une phrase plus longue).</p>
      <ul>
        <li>Groupe 2 : <span class="jp">たべる → たべない</span></li>
        <li>Groupe 1 : son en <b>u</b> → son en <b>a</b> + ない : <span class="jp">かく → かかない</span>. Attention : <span class="jp">う → わ</span> (<span class="jp">かう → かわない</span>).</li>
        <li>Irréguliers : <span class="jp">する → しない</span>, <span class="jp">くる → こない</span>, <span class="jp">ある → ない</span>.</li>
      </ul>
      <p><b class="jp">～ないでください</b> = « ne faites pas…, s’il vous plaît ».</p>`,
    ex: [
      ['ここで たばこを すわないでください。', 'Koko de tabako o suwanaide kudasai.', 'Ne fumez pas ici, s’il vous plaît.'],
      ['きょうは がっこうに いかない。', 'Kyō wa gakkō ni ikanai.', 'Je ne vais pas à l’école aujourd’hui.'],
      ['しんぱいしないでください。', 'Shinpai shinaide kudasai.', 'Ne vous inquiétez pas.'],
    ],
    quiz: [
      ['La forme ない de かう (acheter) :', ['かわない', 'かあない', 'かいない', 'かうない'], 0],
      ['La forme ない de くる (venir) :', ['こない', 'くない', 'きない', 'くらない'], 0],
    ],
  },
  {
    level: 'N4', title: 'La forme en た et l’expérience', summary: 'Le passé familier et « avoir déjà fait ».',
    body: `
      <p>La forme en <b class="jp">た</b> se forme exactement comme la forme て, avec た à la place de て : <span class="jp">たべて → たべた</span>, <span class="jp">のんで → のんだ</span>.</p>
      <p><b class="jp">～たことが あります</b> = « avoir déjà fait (au moins une fois) ».</p>`,
    ex: [
      ['にほんに いったことが あります。', 'Nihon ni itta koto ga arimasu.', 'Je suis déjà allé(e) au Japon.'],
      ['すしを たべたことが ありますか。', 'Sushi o tabeta koto ga arimasu ka.', 'As-tu déjà mangé des sushis ?'],
      ['きのう えいがを みた。', 'Kinō eiga o mita.', 'Hier, j’ai vu un film.'],
    ],
    quiz: [
      ['« J’ai déjà vu le mont Fuji » :', ['ふじさんを みたことが あります', 'ふじさんを みることが あります', 'ふじさんを みてことが あります', 'ふじさんを みたが あります'], 0],
      ['Le passé familier de かく (écrire) :', ['かいた', 'かった', 'かきた', 'かくた'], 0],
    ],
  },
  {
    level: 'N4', title: 'Pouvoir : la forme potentielle', summary: 'Dire ce qu’on sait ou peut faire.',
    body: `
      <ul>
        <li>Groupe 2 : <span class="jp">たべる → たべられる</span></li>
        <li>Groupe 1 : son en <b>u</b> → son en <b>e</b> + る : <span class="jp">よむ → よめる</span>, <span class="jp">はなす → はなせる</span></li>
        <li>Irréguliers : <span class="jp">する → できる</span>, <span class="jp">くる → こられる</span></li>
      </ul>
      <p class="tip">L’objet prend souvent <span class="jp">が</span> : <span class="jp">にほんごが はなせます</span>.</p>`,
    ex: [
      ['ひらがなが よめます。', 'Hiragana ga yomemasu.', 'Je sais lire les hiragana.'],
      ['すこし にほんごが はなせます。', 'Sukoshi nihongo ga hanasemasu.', 'Je parle un peu japonais.'],
      ['あしたは こられません。', 'Ashita wa koraremasen.', 'Je ne pourrai pas venir demain.'],
    ],
    quiz: [
      ['La forme potentielle de よむ (lire) :', ['よめる', 'よまれる', 'よむれる', 'よみれる'], 0],
      ['« Pouvoir faire » (する) se dit :', ['できる', 'しられる', 'すれる', 'させる'], 0],
    ],
  },
  {
    level: 'N4', title: 'Donner et recevoir', summary: 'あげる・くれる・もらう : qui donne à qui ?',
    body: `
      <ul>
        <li><b class="jp">あげる</b> : donner vers l’extérieur (moi → quelqu’un, ou un tiers → un tiers).</li>
        <li><b class="jp">くれる</b> : quelqu’un donne <b>à moi</b> (ou à mon cercle proche).</li>
        <li><b class="jp">もらう</b> : recevoir ; celui qui donne est marqué par <span class="jp">に</span> ou <span class="jp">から</span>.</li>
      </ul>`,
    ex: [
      ['ともだちに プレゼントを あげました。', 'Tomodachi ni purezento o agemashita.', 'J’ai offert un cadeau à un ami.'],
      ['ははが セーターを くれました。', 'Haha ga sētā o kuremashita.', 'Ma mère m’a donné un pull.'],
      ['せんせいに ほんを もらいました。', 'Sensei ni hon o moraimashita.', 'J’ai reçu un livre du professeur.'],
    ],
    quiz: [
      ['« Mon ami m’a donné un livre » :', ['ともだちが ほんを くれました', 'ともだちが ほんを あげました', 'ともだちが ほんを もらいました', 'ともだちが ほんを ください'], 0],
      ['Le verbe « recevoir » est :', ['もらう', 'あげる', 'くれる', 'わたす'], 0],
    ],
  },
  {
    level: 'N4', title: 'Comparer : より・いちばん', summary: 'Plus que, le plus.',
    body: `
      <ul>
        <li><b class="jp">A は B より ＋ adjectif</b> = A est plus … que B.</li>
        <li><b class="jp">A の ほうが ＋ adjectif</b> = A est plus … (sous-entendu : que l’autre).</li>
        <li><b class="jp">～の なかで ～が いちばん ＋ adjectif</b> = parmi…, c’est … le plus.</li>
      </ul>`,
    ex: [
      ['とうきょうは おおさかより おおきいです。', 'Tōkyō wa Ōsaka yori ōkii desu.', 'Tokyo est plus grande qu’Osaka.'],
      ['でんしゃの ほうが はやいです。', 'Densha no hō ga hayai desu.', 'Le train est plus rapide.'],
      ['くだものの なかで りんごが いちばん すきです。', 'Kudamono no naka de ringo ga ichiban suki desu.', 'Parmi les fruits, c’est la pomme que je préfère.'],
    ],
    quiz: [
      ['« Le thé est moins cher que le café » :', ['おちゃは コーヒーより やすいです', 'コーヒーは おちゃより やすいです', 'おちゃより コーヒーは やすいです', 'おちゃは コーヒーの やすいです'], 0],
      ['いちばん signifie ici :', ['le plus', 'un peu', 'aussi', 'moins'], 0],
    ],
  },
  {
    level: 'N4', title: 'La condition : ～たら・～ば', summary: 'Si…, quand…',
    body: `
      <ul>
        <li><b class="jp">～たら</b> : forme た + ら. « Si / une fois que ». La plus polyvalente.</li>
        <li><b class="jp">～ば</b> : groupe 1 son en <b>e</b> + ば (<span class="jp">いく → いけば</span>), groupe 2 <span class="jp">たべれば</span>, adjectifs en い : <span class="jp">たかい → たかければ</span>.</li>
      </ul>`,
    ex: [
      ['あめが ふったら、いえに います。', 'Ame ga futtara, ie ni imasu.', 'S’il pleut, je reste à la maison.'],
      ['うちに かえったら、でんわします。', 'Uchi ni kaettara, denwa shimasu.', 'Quand je serai rentré(e), je t’appelle.'],
      ['やすければ、かいます。', 'Yasukereba, kaimasu.', 'Si c’est bon marché, je l’achète.'],
    ],
    quiz: [
      ['« S’il fait beau, sortons » :', ['はれたら、でかけましょう', 'はれて、でかけましょう', 'はれるたら、でかけましょう', 'はれたり、でかけましょう'], 0],
      ['La forme en ば de いく :', ['いけば', 'いかば', 'いくば', 'いきば'], 0],
    ],
  },
  {
    level: 'N4', title: 'Intention et conseil', summary: '～つもり・～ほうがいい',
    body: `
      <ul>
        <li><b class="jp">forme du dictionnaire ＋ つもりです</b> = avoir l’intention de.</li>
        <li><b class="jp">forme た ＋ ほうが いい</b> = il vaudrait mieux (conseil).</li>
        <li><b class="jp">forme ない ＋ ほうが いい</b> = il vaudrait mieux ne pas.</li>
      </ul>`,
    ex: [
      ['らいねん にほんへ いく つもりです。', 'Rainen Nihon e iku tsumori desu.', 'J’ai l’intention d’aller au Japon l’an prochain.'],
      ['はやく ねた ほうが いいですよ。', 'Hayaku neta hō ga ii desu yo.', 'Tu ferais mieux de te coucher tôt.'],
      ['むりを しない ほうが いいです。', 'Muri o shinai hō ga ii desu.', 'Il vaut mieux ne pas forcer.'],
    ],
    quiz: [
      ['« J’ai l’intention d’étudier » :', ['べんきょうする つもりです', 'べんきょうした つもりです', 'べんきょうして つもりです', 'べんきょうの つもりです'], 0],
      ['« Tu devrais aller à l’hôpital » :', ['びょういんに いった ほうが いい', 'びょういんに いく つもりだ', 'びょういんに いかない ほうが いい', 'びょういんに いったら いい'], 0],
    ],
  },

  /* ===== N3 ===== */
  {
    level: 'N3', title: '～ようにする・～ようになる', summary: 'Faire en sorte de / finir par.',
    body: `
      <ul>
        <li><b class="jp">～ように する</b> : faire en sorte de, s’efforcer de (habitude).</li>
        <li><b class="jp">～ように なる</b> : en arriver à, devenir capable de (changement progressif).</li>
      </ul>`,
    ex: [
      ['まいにち やさいを たべるように しています。', 'Mainichi yasai o taberu yō ni shite imasu.', 'Je fais en sorte de manger des légumes tous les jours.'],
      ['にほんごが はなせるように なりました。', 'Nihongo ga hanaseru yō ni narimashita.', 'Je suis devenu(e) capable de parler japonais.'],
      ['ちこくしないように してください。', 'Chikoku shinai yō ni shite kudasai.', 'Faites en sorte de ne pas être en retard.'],
    ],
    quiz: [
      ['« Je suis devenu capable de lire les kanji » :', ['かんじが よめるように なりました', 'かんじが よめるように しました', 'かんじが よめるに なりました', 'かんじが よめて なりました'], 0],
      ['« Faire en sorte de… » se dit :', ['～ように する', '～ように なる', '～ことに なる', '～そうに する'], 0],
    ],
  },
  {
    level: 'N3', title: 'Le passif : ～られる', summary: 'Subir une action (souvent désagréable).',
    body: `
      <ul>
        <li>Groupe 1 : son en <b>u</b> → son en <b>a</b> + れる : <span class="jp">ふむ → ふまれる</span></li>
        <li>Groupe 2 : <span class="jp">ほめる → ほめられる</span></li>
        <li>Irréguliers : <span class="jp">する → される</span>, <span class="jp">くる → こられる</span></li>
      </ul>
      <p>L’auteur de l’action est marqué par <b class="jp">に</b>. Le japonais utilise souvent le passif pour exprimer une gêne subie.</p>`,
    ex: [
      ['せんせいに ほめられました。', 'Sensei ni homeraremashita.', 'J’ai été félicité(e) par le professeur.'],
      ['でんしゃで あしを ふまれました。', 'Densha de ashi o fumaremashita.', 'On m’a marché sur le pied dans le train.'],
      ['あめに ふられました。', 'Ame ni furaremashita.', 'Je me suis fait surprendre par la pluie.'],
    ],
    quiz: [
      ['Le passif de しかる (gronder) :', ['しかられる', 'しかれる', 'しからせる', 'しかりれる'], 0],
      ['Dans une phrase passive, l’auteur de l’action est marqué par :', ['に', 'を', 'が', 'で'], 0],
    ],
  },
  {
    level: 'N3', title: 'Le causatif : ～させる', summary: 'Faire faire, laisser faire.',
    body: `
      <ul>
        <li>Groupe 1 : son en <b>u</b> → son en <b>a</b> + せる : <span class="jp">いく → いかせる</span></li>
        <li>Groupe 2 : <span class="jp">たべる → たべさせる</span></li>
        <li>Irréguliers : <span class="jp">する → させる</span>, <span class="jp">くる → こさせる</span></li>
      </ul>
      <p class="tip"><span class="jp">～させてください</span> = « permettez-moi de… » : très utile au travail.</p>`,
    ex: [
      ['ははは わたしに やさいを たべさせました。', 'Haha wa watashi ni yasai o tabesasemashita.', 'Ma mère m’a fait manger des légumes.'],
      ['すこし かんがえさせてください。', 'Sukoshi kangaesasete kudasai.', 'Laissez-moi réfléchir un peu.'],
      ['こどもを こうえんで あそばせます。', 'Kodomo o kōen de asobasemasu.', 'Je laisse les enfants jouer au parc.'],
    ],
    quiz: [
      ['Le causatif de いく :', ['いかせる', 'いかれる', 'いけさせる', 'いかさせる'], 0],
      ['« Permettez-moi de parler » :', ['はなさせてください', 'はなされてください', 'はなせてください', 'はなしてさせてください'], 0],
    ],
  },
  {
    level: 'N3', title: '～そうだ : apparence et ouï-dire', summary: 'Deux sens selon la forme qui précède.',
    body: `
      <ul>
        <li><b>Apparence</b> (« avoir l’air ») : radical + そう. <span class="jp">おいしい → おいしそう</span>, <span class="jp">ふります → ふりそう</span>. Exception : <span class="jp">いい → よさそう</span>.</li>
        <li><b>Ouï-dire</b> (« il paraît que ») : forme neutre complète + そうだ. <span class="jp">ふる そうだ</span>, <span class="jp">たかい そうだ</span>.</li>
      </ul>`,
    ex: [
      ['この ケーキは おいしそうですね。', 'Kono kēki wa oishisō desu ne.', 'Ce gâteau a l’air délicieux.'],
      ['あめが ふりそうです。', 'Ame ga furisō desu.', 'On dirait qu’il va pleuvoir.'],
      ['てんきよほうに よると、あしたは ゆきが ふる そうです。', 'Tenki yohō ni yoru to, ashita wa yuki ga furu sō desu.', 'D’après la météo, il paraît qu’il neigera demain.'],
    ],
    quiz: [
      ['« Ça a l’air cher » :', ['たかそうです', 'たかいそうです', 'たかいようです', 'たかくそうです'], 0],
      ['« J’ai entendu dire qu’il est malade » :', ['びょうきだ そうです', 'びょうきそうです', 'びょうきの そうです', 'びょうきに そうです'], 0],
    ],
  },
  {
    level: 'N3', title: '～ようだ・～みたいだ・～らしい', summary: 'Il semble que, apparemment, typique de.',
    body: `
      <ul>
        <li><b class="jp">～ようだ</b> : il semble (déduction à partir d’indices). Version familière : <b class="jp">～みたいだ</b>.</li>
        <li><b class="jp">～らしい</b> : apparemment (information entendue) ; après un nom, « digne de, typique de ».</li>
      </ul>`,
    ex: [
      ['だれも いない ようです。', 'Dare mo inai yō desu.', 'On dirait qu’il n’y a personne.'],
      ['かれは つかれている みたいだ。', 'Kare wa tsukarete iru mitai da.', 'Il a l’air fatigué.'],
      ['あの みせは にんきが ある らしい。', 'Ano mise wa ninki ga aru rashii.', 'Apparemment, ce magasin est populaire.'],
      ['きょうは はるらしい ひですね。', 'Kyō wa haru rashii hi desu ne.', 'C’est une vraie journée de printemps.'],
    ],
    quiz: [
      ['La version familière de ～ようだ est :', ['～みたいだ', '～らしい', '～そうだ', '～はずだ'], 0],
      ['« Typique d’un étudiant » :', ['がくせいらしい', 'がくせいそう', 'がくせいように', 'がくせいのらしい'], 0],
    ],
  },
  {
    level: 'N3', title: 'Le but : ～ために・～ように', summary: 'Pour, afin de.',
    body: `
      <ul>
        <li><b class="jp">～ために</b> : but volontaire, avec un verbe d’action que l’on contrôle. Après un nom : <span class="jp">N の ために</span>.</li>
        <li><b class="jp">～ように</b> : but avec un verbe qu’on ne contrôle pas (potentiel, négatif, état).</li>
      </ul>`,
    ex: [
      ['にほんで はたらく ために、にほんごを べんきょうしています。', 'Nihon de hataraku tame ni, nihongo o benkyō shite imasu.', 'J’étudie le japonais pour travailler au Japon.'],
      ['よく みえるように、まえに すわります。', 'Yoku mieru yō ni, mae ni suwarimasu.', 'Je m’assois devant pour bien voir.'],
      ['けんこうの ために、まいにち あるいています。', 'Kenkō no tame ni, mainichi aruite imasu.', 'Je marche tous les jours pour ma santé.'],
    ],
    quiz: [
      ['« Pour bien entendre » (きこえる, verbe non contrôlé) :', ['きこえるように', 'きこえるために', 'きこえるの ために', 'きこえたように'], 0],
      ['« Pour la santé » :', ['けんこうの ために', 'けんこうために', 'けんこうように', 'けんこうな ために'], 0],
    ],
  },
  {
    level: 'N3', title: '～ば～ほど・～ながら', summary: 'Plus…, plus… / tout en…',
    body: `
      <ul>
        <li><b class="jp">～ば ～ほど</b> : plus…, plus… (le même verbe ou adjectif est répété).</li>
        <li><b class="jp">radical ＋ ながら</b> : tout en faisant (deux actions simultanées, même sujet).</li>
      </ul>`,
    ex: [
      ['れんしゅうすれば するほど、じょうずに なります。', 'Renshū sureba suru hodo, jōzu ni narimasu.', 'Plus on s’entraîne, plus on progresse.'],
      ['おんがくを ききながら べんきょうします。', 'Ongaku o kikinagara benkyō shimasu.', 'J’étudie en écoutant de la musique.'],
      ['かんがえれば かんがえるほど わからなく なる。', 'Kangaereba kangaeru hodo wakaranaku naru.', 'Plus j’y pense, moins je comprends.'],
    ],
    quiz: [
      ['« En marchant » :', ['あるきながら', 'あるくながら', 'あるいてながら', 'あるかながら'], 0],
      ['« Plus c’est…, plus… » se dit :', ['～ば ～ほど', '～ながら', '～ために', '～ばかり'], 0],
    ],
  },
  {
    level: 'N3', title: '～たばかり・～ところ', summary: 'Venir de, être sur le point de.',
    body: `
      <ul>
        <li><b class="jp">forme た ＋ ばかり</b> : venir (tout juste) de.</li>
        <li><b class="jp">forme du dictionnaire ＋ ところ</b> : être sur le point de.</li>
        <li><b class="jp">～ている ＋ ところ</b> : être justement en train de.</li>
        <li><b class="jp">forme た ＋ ところ</b> : venir à l’instant de.</li>
      </ul>`,
    ex: [
      ['にほんに きた ばかりです。', 'Nihon ni kita bakari desu.', 'Je viens d’arriver au Japon.'],
      ['いま でかける ところです。', 'Ima dekakeru tokoro desu.', 'Je suis sur le point de sortir.'],
      ['いま しゅくだいを している ところです。', 'Ima shukudai o shite iru tokoro desu.', 'Je suis justement en train de faire mes devoirs.'],
    ],
    quiz: [
      ['« Je viens de manger » :', ['たべた ばかりです', 'たべる ばかりです', 'たべて ばかりです', 'たべ ばかりです'], 0],
      ['« Je suis sur le point de partir » :', ['でかける ところです', 'でかけた ところです', 'でかけた ばかりです', 'でかけて ところです'], 0],
    ],
  },

  /* ===== N2 ===== */
  {
    level: 'N2', title: '～わけだ・～わけではない・～わけにはいかない', summary: 'Logique, nuance et impossibilité morale.',
    body: `
      <ul>
        <li><b class="jp">～わけだ</b> : c’est pour ça que, c’est logique que.</li>
        <li><b class="jp">～わけではない</b> : ce n’est pas que…, ça ne veut pas dire que…</li>
        <li><b class="jp">～わけには いかない</b> : ne pas pouvoir se permettre de (raison morale ou sociale).</li>
      </ul>`,
    ex: [
      ['さんねん すんでいたから、にほんごが じょうずな わけだ。', 'San-nen sunde ita kara, nihongo ga jōzu na wake da.', 'Il a vécu là-bas trois ans : pas étonnant qu’il parle bien japonais.'],
      ['きらいな わけでは ありません。', 'Kirai na wake de wa arimasen.', 'Ce n’est pas que je n’aime pas.'],
      ['あした しけんだから、あそぶ わけには いかない。', 'Ashita shiken da kara, asobu wake ni wa ikanai.', 'J’ai un examen demain, je ne peux pas me permettre de m’amuser.'],
    ],
    quiz: [
      ['« Ce n’est pas que je ne veux pas y aller » :', ['いきたくない わけではない', 'いきたくない わけだ', 'いきたくない わけには いかない', 'いきたくない わけがある'], 0],
      ['« Ne pas pouvoir se permettre de… » :', ['～わけには いかない', '～わけではない', '～わけだ', '～わけがない'], 0],
    ],
  },
  {
    level: 'N2', title: '～について・～に対して・～によって', summary: 'Au sujet de, envers, selon.',
    body: `
      <ul>
        <li><b class="jp">～について</b> : au sujet de, concernant.</li>
        <li><b class="jp">～に対して</b> : envers, à l’égard de ; ou par contraste.</li>
        <li><b class="jp">～によって</b> : selon, en fonction de ; par (l’auteur d’une œuvre, une cause).</li>
      </ul>`,
    ex: [
      ['にほんの ぶんかに ついて しらべています。', 'Nihon no bunka ni tsuite shirabete imasu.', 'Je fais des recherches sur la culture japonaise.'],
      ['せんせいは がくせいに たいして きびしい。', 'Sensei wa gakusei ni taishite kibishii.', 'Le professeur est sévère envers les élèves.'],
      ['ひとに よって かんがえかたが ちがう。', 'Hito ni yotte kangaekata ga chigau.', 'La façon de penser diffère selon les personnes.'],
    ],
    quiz: [
      ['« Cela dépend des personnes » :', ['ひとに よって ちがう', 'ひとに ついて ちがう', 'ひとに たいして ちがう', 'ひとに とって ちがう'], 0],
      ['« Au sujet de » se dit :', ['～について', '～によって', '～に対して', '～にとって'], 0],
    ],
  },
  {
    level: 'N2', title: '～ものだ・～ものの', summary: 'Ce qui se fait, souvenirs, et « bien que ».',
    body: `
      <ul>
        <li><b class="jp">～ものだ</b> : c’est ainsi, c’est ce qu’on doit faire (vérité générale, morale).</li>
        <li><b class="jp">forme た ＋ ものだ</b> : « j’avais l’habitude de… » (souvenir nostalgique).</li>
        <li><b class="jp">～ものの</b> : bien que, certes… mais.</li>
      </ul>`,
    ex: [
      ['こどもの ころ、よく この かわで あそんだ ものだ。', 'Kodomo no koro, yoku kono kawa de asonda mono da.', 'Enfant, je jouais souvent dans cette rivière.'],
      ['ひとの はなしは さいごまで きく ものだ。', 'Hito no hanashi wa saigo made kiku mono da.', 'On doit écouter les gens jusqu’au bout.'],
      ['くすりを のんだ ものの、なかなか なおらない。', 'Kusuri o nonda mono no, nakanaka naoranai.', 'Bien que j’aie pris des médicaments, je n’arrive pas à guérir.'],
    ],
    quiz: [
      ['« Bien que j’aie acheté le livre, je ne l’ai pas encore lu » :', ['ほんを かった ものの、まだ よんでいない', 'ほんを かった ものだから、まだ よんでいない', 'ほんを かった ものなら、まだ よんでいない', 'ほんを かった もので、まだ よんでいない'], 0],
      ['～たものだ exprime :', ['une habitude passée (souvenir)', 'un ordre', 'une supposition', 'une cause'], 0],
    ],
  },
  {
    level: 'N2', title: '～うえに・～ばかりか・～だけでなく', summary: 'Non seulement…, mais aussi…',
    body: `
      <p>Trois façons d’ajouter un élément qui va dans le même sens :</p>
      <ul>
        <li><b class="jp">～うえに</b> : en plus de (souvent deux qualités ou deux défauts).</li>
        <li><b class="jp">～ばかりか</b> : non seulement… (et même plus surprenant).</li>
        <li><b class="jp">～だけでなく</b> : pas seulement… (le plus neutre).</li>
      </ul>`,
    ex: [
      ['この みせは やすい うえに、おいしい。', 'Kono mise wa yasui ue ni, oishii.', 'Ce restaurant est non seulement bon marché, mais aussi délicieux.'],
      ['かれは えいご ばかりか、フランスごも はなせる。', 'Kare wa eigo bakari ka, furansugo mo hanaseru.', 'Non seulement il parle anglais, mais aussi français.'],
      ['がくせい だけでなく、せんせいも さんかした。', 'Gakusei dake de naku, sensei mo sanka shita.', 'Pas seulement les élèves : les professeurs aussi ont participé.'],
    ],
    quiz: [
      ['うえに signifie ici :', ['en plus de', 'au-dessus de', 'à cause de', 'malgré'], 0],
      ['« Non seulement il pleut, mais en plus il fait froid » :', ['あめが ふっている うえに、さむい', 'あめが ふっている うちに、さむい', 'あめが ふっている ために、さむい', 'あめが ふっている くせに、さむい'], 0],
    ],
  },
  {
    level: 'N2', title: '～うちに・～最中に', summary: 'Tant que, avant que, en plein milieu de.',
    body: `
      <ul>
        <li><b class="jp">～うちに</b> : pendant que (et avant que la situation change).</li>
        <li><b class="jp">～ない うちに</b> : avant que… ne.</li>
        <li><b class="jp">～の 最中（さいちゅう）に</b> : en plein milieu de (souvent une interruption).</li>
      </ul>`,
    ex: [
      ['わかい うちに、いろいろな ことに ちょうせんしたい。', 'Wakai uchi ni, iroiro na koto ni chōsen shitai.', 'Je veux tenter plein de choses tant que je suis jeune.'],
      ['あめが ふらない うちに かえりましょう。', 'Ame ga furanai uchi ni kaerimashō.', 'Rentrons avant qu’il ne pleuve.'],
      ['かいぎの さいちゅうに でんわが なった。', 'Kaigi no saichū ni denwa ga natta.', 'Le téléphone a sonné en pleine réunion.'],
    ],
    quiz: [
      ['« Mange avant que ça refroidisse » :', ['さめない うちに たべて', 'さめる うちに たべて', 'さめた うちに たべて', 'さめない さいちゅうに たべて'], 0],
      ['最中に signifie :', ['en plein milieu de', 'avant que', 'après que', 'à la place de'], 0],
    ],
  },
  {
    level: 'N2', title: '～おかげで・～せいで', summary: 'Grâce à / à cause de.',
    body: `
      <ul>
        <li><b class="jp">～おかげで</b> : grâce à (résultat positif, avec gratitude).</li>
        <li><b class="jp">～せいで</b> : à cause de (résultat négatif, on rejette la faute).</li>
      </ul>`,
    ex: [
      ['せんせいの おかげで、ごうかくしました。', 'Sensei no okage de, gōkaku shimashita.', 'Grâce au professeur, j’ai réussi.'],
      ['あめの せいで、しあいが ちゅうしに なった。', 'Ame no sei de, shiai ga chūshi ni natta.', 'À cause de la pluie, le match a été annulé.'],
      ['ねぶそくの せいで、あたまが いたい。', 'Nebusoku no sei de, atama ga itai.', 'J’ai mal à la tête à cause du manque de sommeil.'],
    ],
    quiz: [
      ['« Grâce à toi, c’était amusant » :', ['あなたの おかげで、たのしかった', 'あなたの せいで、たのしかった', 'あなたの くせに、たのしかった', 'あなたの ばかりで、たのしかった'], 0],
      ['« À cause du bruit, je n’ai pas pu dormir » :', ['うるさかった せいで、ねむれなかった', 'うるさかった おかげで、ねむれなかった', 'うるさかった うえに、ねむれなかった', 'うるさかった うちに、ねむれなかった'], 0],
    ],
  },
  {
    level: 'N2', title: '～ことにする・～ことになる', summary: 'Je décide / il a été décidé.',
    body: `
      <ul>
        <li><b class="jp">～ことに する</b> : décider soi-même de.</li>
        <li><b class="jp">～ことに なる</b> : il a été décidé (par d’autres ou par les circonstances).</li>
        <li><b class="jp">～ことに なっている</b> : c’est la règle, c’est prévu.</li>
      </ul>`,
    ex: [
      ['らいげつから ダイエットする ことに しました。', 'Raigetsu kara daietto suru koto ni shimashita.', 'J’ai décidé de faire un régime à partir du mois prochain.'],
      ['らいねん おおさかに てんきんする ことに なりました。', 'Rainen Ōsaka ni tenkin suru koto ni narimashita.', 'Il a été décidé que je serais muté(e) à Osaka l’an prochain.'],
      ['ここでは くつを ぬぐ ことに なっています。', 'Koko de wa kutsu o nugu koto ni natte imasu.', 'Ici, la règle est d’enlever ses chaussures.'],
    ],
    quiz: [
      ['Une décision personnelle s’exprime avec :', ['～ことに する', '～ことに なる', '～ことが ある', '～ことが できる'], 0],
      ['« J’ai décidé d’arrêter de fumer » :', ['たばこを やめる ことに しました', 'たばこを やめる ことに なりました', 'たばこを やめる ことが ありました', 'たばこを やめる ように なりました'], 0],
    ],
  },
  {
    level: 'N2', title: '～かわりに・～にかわって', summary: 'Au lieu de, à la place de, en échange.',
    body: `
      <ul>
        <li><b class="jp">～かわりに</b> : au lieu de ; ou en échange de.</li>
        <li><b class="jp">～に かわって</b> : à la place de (quelqu’un), en le remplaçant.</li>
      </ul>`,
    ex: [
      ['ごはんの かわりに パンを たべた。', 'Gohan no kawari ni pan o tabeta.', 'J’ai mangé du pain au lieu du riz.'],
      ['しゃちょうに かわって、わたしが あいさつします。', 'Shachō ni kawatte, watashi ga aisatsu shimasu.', 'Je vais faire le discours à la place du président.'],
      ['えいごを おしえる かわりに、にほんごを おしえてもらう。', 'Eigo o oshieru kawari ni, nihongo o oshiete morau.', 'En échange de cours d’anglais, on m’apprend le japonais.'],
    ],
    quiz: [
      ['« À la place du professeur » :', ['せんせいに かわって', 'せんせいの かわって', 'せんせいに かわりに', 'せんせいを かわって'], 0],
      ['かわりに peut signifier :', ['au lieu de / en échange', 'en même temps', 'après', 'à cause de'], 0],
    ],
  },

  /* ===== N1 ===== */
  {
    level: 'N1', title: '～をもって', summary: 'Au moyen de / à compter de (très formel).',
    body: `
      <ul>
        <li><b class="jp">N を もって</b> : au moyen de, par (méthode, moyen) — langue écrite et officielle.</li>
        <li><b class="jp">Date を もって</b> : à compter de, à la date de (fin ou limite).</li>
      </ul>`,
    ex: [
      ['ほんじつを もって、えいぎょうを しゅうりょう いたします。', 'Honjitsu o motte, eigyō o shūryō itashimasu.', 'Nous cessons nos activités à compter de ce jour.'],
      ['けっかは しょめんを もって おしらせします。', 'Kekka wa shomen o motte oshirase shimasu.', 'Nous vous informerons des résultats par écrit.'],
    ],
    quiz: [
      ['Dans 本日をもって, をもって indique :', ['une limite dans le temps (formel)', 'un lieu', 'une cause', 'un souhait'], 0],
      ['« Par écrit » (formel) :', ['しょめんを もって', 'しょめんに もって', 'しょめんで もって', 'しょめんの もって'], 0],
    ],
  },
  {
    level: 'N1', title: '～ならでは', summary: 'Propre à, que seul X peut offrir.',
    body: `<p><b class="jp">N ならではの N</b> : quelque chose qui n’existe que grâce à N, qui lui est propre. Souvent utilisé dans la publicité et le tourisme.</p>`,
    ex: [
      ['これは きょうと ならではの けしきです。', 'Kore wa Kyōto naradewa no keshiki desu.', 'C’est un paysage que seul Kyoto peut offrir.'],
      ['てづくり ならではの あたたかさが ある。', 'Tezukuri naradewa no atatakasa ga aru.', 'Il y a une chaleur propre au fait main.'],
    ],
    quiz: [
      ['ならでは signifie :', ['propre à, que seul X offre', 'sauf', 'malgré', 'à cause de'], 0],
      ['« Une saveur propre à ce restaurant » :', ['この みせ ならではの あじ', 'この みせ ならでの あじ', 'この みせ ならでは あじ', 'この みせの ならでは あじ'], 0],
    ],
  },
  {
    level: 'N1', title: '～をよそに', summary: 'Sans tenir compte de, en ignorant.',
    body: `<p><b class="jp">N を よそに</b> : en faisant fi de N (inquiétude, opposition, attentes des autres).</p>`,
    ex: [
      ['おやの しんぱいを よそに、かれは ひとりで たびに でた。', 'Oya no shinpai o yoso ni, kare wa hitori de tabi ni deta.', 'Sans se soucier de l’inquiétude de ses parents, il est parti seul en voyage.'],
      ['じゅうみんの はんたいを よそに、こうじが はじまった。', 'Jūmin no hantai o yoso ni, kōji ga hajimatta.', 'Les travaux ont commencé malgré l’opposition des habitants.'],
    ],
    quiz: [
      ['をよそに signifie :', ['sans tenir compte de', 'grâce à', 'à la place de', 'conformément à'], 0],
      ['しんぱい＿よそに : quelle particule ?', ['を', 'に', 'が', 'で'], 0],
    ],
  },
  {
    level: 'N1', title: '～ずにはいられない', summary: 'Ne pas pouvoir s’empêcher de.',
    body: `
      <p><b class="jp">forme ない sans ない ＋ ずには いられない</b> : ne pas pouvoir s’empêcher de.</p>
      <p>Attention : <span class="jp">する → せずに</span>.</p>
      <p><b class="jp">～ずには おかない</b> : ne pas manquer de provoquer (une émotion, une réaction).</p>`,
    ex: [
      ['その はなしを きいて、わらわずには いられなかった。', 'Sono hanashi o kiite, warawazu ni wa irarenakatta.', 'En entendant cette histoire, je n’ai pas pu m’empêcher de rire.'],
      ['かれの ことばは ひとを かんどうさせずには おかない。', 'Kare no kotoba wa hito o kandō sasezu ni wa okanai.', 'Ses paroles ne manquent jamais d’émouvoir.'],
    ],
    quiz: [
      ['« Ne pas pouvoir s’empêcher de pleurer » (なく) :', ['なかずには いられない', 'なかないには いられない', 'なきずには いられない', 'なくずには いられない'], 0],
      ['La forme ず de する est :', ['せず', 'しず', 'さず', 'すず'], 0],
    ],
  },
  {
    level: 'N1', title: '～が早いか・～や否や', summary: 'À peine… que…',
    body: `<p><b class="jp">forme du dictionnaire ＋ が はやいか</b> / <b class="jp">＋ や いなや</b> : à peine l’action A a-t-elle eu lieu que B s’est produit. Ton littéraire, au passé.</p>`,
    ex: [
      ['ベルが なるが はやいか、がくせいたちは きょうしつを とびだした。', 'Beru ga naru ga hayai ka, gakuseitachi wa kyōshitsu o tobidashita.', 'À peine la sonnerie avait-elle retenti que les élèves se sont rués hors de la classe.'],
      ['かれは いえに つくや いなや、ねて しまった。', 'Kare wa ie ni tsuku ya ina ya, nete shimatta.', 'À peine arrivé chez lui, il s’est endormi.'],
    ],
    quiz: [
      ['や否や signifie :', ['à peine… que', 'que ce soit… ou', 'sauf si', 'tant que'], 0],
      ['« À peine assis, il a commencé à manger » :', ['すわるが はやいか、たべはじめた', 'すわったが はやいか、たべはじめた', 'すわるか はやいか、たべはじめた', 'すわるが はやく、たべはじめた'], 0],
    ],
  },
  {
    level: 'N1', title: '～ともなると', summary: 'Quand on atteint un certain stade.',
    body: `<p><b class="jp">N ともなると / ともなれば</b> : quand on en arrive à N (statut, âge, période particulière), alors forcément…</p>`,
    ex: [
      ['だいがくせい ともなると、じぶんで かんがえる べきだ。', 'Daigakusei tomo naru to, jibun de kangaeru beki da.', 'Quand on est étudiant à l’université, on doit réfléchir par soi-même.'],
      ['しょうがつ ともなれば、どこも こんでいる。', 'Shōgatsu tomo nareba, doko mo konde iru.', 'Quand arrive le Nouvel An, tout est bondé.'],
    ],
    quiz: [
      ['ともなると exprime :', ['quand on atteint un certain stade', 'même si', 'à cause de', 'sans que'], 0],
      ['« Quand on devient président (d’entreprise)… » :', ['しゃちょう ともなると', 'しゃちょうに ともなると', 'しゃちょう ともなって', 'しゃちょう ともすると'], 0],
    ],
  },
  {
    level: 'N1', title: '～にもまして', summary: 'Plus encore que.',
    body: `<p><b class="jp">N に も まして</b> : encore plus que N. <span class="jp">なにに も まして</span> = plus que tout.</p>`,
    ex: [
      ['ことしの なつは きょねんにも まして あつい。', 'Kotoshi no natsu wa kyonen ni mo mashite atsui.', 'Cet été est encore plus chaud que l’an dernier.'],
      ['なにに も まして けんこうが だいじだ。', 'Nani ni mo mashite kenkō ga daiji da.', 'Plus que tout, la santé est importante.'],
    ],
    quiz: [
      ['にもまして signifie :', ['plus encore que', 'autant que', 'contrairement à', 'à part'], 0],
      ['« Plus que tout » :', ['なにに も まして', 'なにも まして', 'なにを もまして', 'なにに よって'], 0],
    ],
  },
  {
    level: 'N1', title: '～とはいえ・～といえども', summary: 'Bien que, certes… mais.',
    body: `
      <ul>
        <li><b class="jp">～とは いえ</b> : bien que, certes… (on admet un fait, puis on nuance).</li>
        <li><b class="jp">～と いえども</b> : même (si c’est)… — très formel.</li>
      </ul>`,
    ex: [
      ['はるとは いえ、まだ さむい ひが つづいている。', 'Haru to wa ie, mada samui hi ga tsuzuite iru.', 'Bien que ce soit le printemps, les jours froids continuent.'],
      ['こども といえども、ルールは まもらなければ ならない。', 'Kodomo to iedomo, rūru wa mamoranakereba naranai.', 'Même un enfant doit respecter les règles.'],
    ],
    quiz: [
      ['とはいえ signifie :', ['bien que, certes', 'c’est pourquoi', 'à condition que', 'dès que'], 0],
      ['« Même un expert peut se tromper » :', ['せんもんか といえども まちがえる', 'せんもんか といって まちがえる', 'せんもんか というと まちがえる', 'せんもんか ゆえに まちがえる'], 0],
    ],
  },
];

/* ---------- Contenu supplémentaire ---------- */
JLPT_VOCAB.push(
  { id: 'n4-lieux', level: 'N4', title: 'Lieux & objets', icon: '所', words: [
    ['会社員', 'かいしゃいん', 'kaishain', 'employé(e) de bureau'],
    ['店員', 'てんいん', 'ten’in', 'vendeur, vendeuse'],
    ['医者', 'いしゃ', 'isha', 'médecin'],
    ['警察', 'けいさつ', 'keisatsu', 'police'],
    ['郵便局', 'ゆうびんきょく', 'yūbinkyoku', 'bureau de poste'],
    ['図書館', 'としょかん', 'toshokan', 'bibliothèque'],
    ['美術館', 'びじゅつかん', 'bijutsukan', 'musée d’art'],
    ['神社', 'じんじゃ', 'jinja', 'sanctuaire shinto'],
    ['お寺', 'おてら', 'otera', 'temple bouddhiste'],
    ['近所', 'きんじょ', 'kinjo', 'voisinage, quartier'],
    ['建物', 'たてもの', 'tatemono', 'bâtiment'],
    ['番号', 'ばんごう', 'bangō', 'numéro'],
    ['住所', 'じゅうしょ', 'jūsho', 'adresse'],
    ['荷物', 'にもつ', 'nimotsu', 'bagage, colis'],
    ['財布', 'さいふ', 'saifu', 'portefeuille'],
    ['切符', 'きっぷ', 'kippu', 'billet, ticket'],
  ]},
  { id: 'n4-verbes2', level: 'N4', title: 'Verbes du quotidien', icon: '使', words: [
    ['着く', 'つく', 'tsuku', 'arriver'],
    ['乗る', 'のる', 'noru', 'monter (dans un véhicule)'],
    ['降りる', 'おりる', 'oriru', 'descendre (d’un véhicule)'],
    ['乗り換える', 'のりかえる', 'norikaeru', 'changer (de train)'],
    ['探す', 'さがす', 'sagasu', 'chercher'],
    ['見つける', 'みつける', 'mitsukeru', 'trouver'],
    ['使う', 'つかう', 'tsukau', 'utiliser'],
    ['払う', 'はらう', 'harau', 'payer'],
    ['借りる', 'かりる', 'kariru', 'emprunter'],
    ['貸す', 'かす', 'kasu', 'prêter'],
    ['返す', 'かえす', 'kaesu', 'rendre'],
    ['泊まる', 'とまる', 'tomaru', 'loger (à l’hôtel)'],
    ['壊れる', 'こわれる', 'kowareru', 'se casser'],
    ['直す', 'なおす', 'naosu', 'réparer, corriger'],
    ['喜ぶ', 'よろこぶ', 'yorokobu', 'se réjouir'],
  ]},
  { id: 'n3-vie', level: 'N3', title: 'Vie & émotions', icon: '心', words: [
    ['気持ち', 'きもち', 'kimochi', 'sentiment, humeur'],
    ['自信', 'じしん', 'jishin', 'confiance en soi'],
    ['不安', 'ふあん', 'fuan', 'inquiétude, anxiété'],
    ['感動', 'かんどう', 'kandō', 'émotion (être ému)'],
    ['緊張', 'きんちょう', 'kinchō', 'nervosité, tension'],
    ['将来', 'しょうらい', 'shōrai', 'avenir'],
    ['習慣', 'しゅうかん', 'shūkan', 'habitude'],
    ['性格', 'せいかく', 'seikaku', 'caractère, personnalité'],
    ['表情', 'ひょうじょう', 'hyōjō', 'expression du visage'],
    ['努力', 'どりょく', 'doryoku', 'effort'],
    ['成功', 'せいこう', 'seikō', 'réussite'],
    ['失敗', 'しっぱい', 'shippai', 'échec'],
    ['文化', 'ぶんか', 'bunka', 'culture'],
    ['生活', 'せいかつ', 'seikatsu', 'vie quotidienne'],
    ['必要', 'ひつよう', 'hitsuyō', 'nécessaire'],
  ]},
  { id: 'n3-verbes2', level: 'N3', title: 'Verbes & mots utiles', icon: '使', words: [
    ['期待', 'きたい', 'kitai', 'attente, espoir'],
    ['届く', 'とどく', 'todoku', 'parvenir, être livré'],
    ['似合う', 'にあう', 'niau', 'aller bien (à quelqu’un)'],
    ['驚く', 'おどろく', 'odoroku', 'être surpris'],
    ['迷う', 'まよう', 'mayou', 'hésiter ; se perdre'],
    ['諦める', 'あきらめる', 'akirameru', 'renoncer, abandonner'],
    ['想像', 'そうぞう', 'sōzō', 'imagination'],
    ['確認', 'かくにん', 'kakunin', 'vérification'],
    ['申し込む', 'もうしこむ', 'mōshikomu', 's’inscrire, postuler'],
    ['片付ける', 'かたづける', 'katazukeru', 'ranger'],
    ['汚れる', 'よごれる', 'yogoreru', 'se salir'],
    ['逃げる', 'にげる', 'nigeru', 's’enfuir'],
    ['途中', 'とちゅう', 'tochū', 'en chemin, en cours de route'],
    ['例えば', 'たとえば', 'tatoeba', 'par exemple'],
    ['十分', 'じゅうぶん', 'jūbun', 'suffisant, assez'],
  ]},
  { id: 'n2-economie', level: 'N2', title: 'Économie & société', icon: '経', words: [
    ['需要', 'じゅよう', 'juyō', 'demande (économique)'],
    ['供給', 'きょうきゅう', 'kyōkyū', 'offre, approvisionnement'],
    ['景気', 'けいき', 'keiki', 'conjoncture économique'],
    ['輸出', 'ゆしゅつ', 'yushutsu', 'exportation'],
    ['輸入', 'ゆにゅう', 'yunyū', 'importation'],
    ['契約', 'けいやく', 'keiyaku', 'contrat'],
    ['交渉', 'こうしょう', 'kōshō', 'négociation'],
    ['予算', 'よさん', 'yosan', 'budget'],
    ['赤字', 'あかじ', 'akaji', 'déficit'],
    ['利益', 'りえき', 'rieki', 'bénéfice, profit'],
    ['競争', 'きょうそう', 'kyōsō', 'concurrence, compétition'],
    ['選挙', 'せんきょ', 'senkyo', 'élection'],
    ['権利', 'けんり', 'kenri', 'droit (que l’on a)'],
    ['義務', 'ぎむ', 'gimu', 'devoir, obligation'],
    ['少子化', 'しょうしか', 'shōshika', 'baisse de la natalité'],
  ]},
  { id: 'n2-verbes2', level: 'N2', title: 'Verbes & adverbes', icon: '述', words: [
    ['維持', 'いじ', 'iji', 'maintien'],
    ['改善', 'かいぜん', 'kaizen', 'amélioration'],
    ['検討', 'けんとう', 'kentō', 'examen, étude (d’une question)'],
    ['実施', 'じっし', 'jisshi', 'mise en œuvre'],
    ['承知', 'しょうち', 'shōchi', 'le fait de savoir, d’accepter'],
    ['抱える', 'かかえる', 'kakaeru', 'porter dans ses bras ; avoir (des soucis)'],
    ['訴える', 'うったえる', 'uttaeru', 'porter plainte ; faire appel à'],
    ['備える', 'そなえる', 'sonaeru', 'se préparer à, prévoir'],
    ['恐れる', 'おそれる', 'osoreru', 'craindre'],
    ['扱う', 'あつかう', 'atsukau', 'traiter, manier'],
    ['優れる', 'すぐれる', 'sugureru', 'exceller'],
    ['唯一', 'ゆいいつ', 'yuiitsu', 'unique, seul'],
    ['一斉に', 'いっせいに', 'issei ni', 'tous en même temps'],
    ['徐々に', 'じょじょに', 'jojo ni', 'peu à peu'],
    ['案外', 'あんがい', 'angai', 'étonnamment, contre toute attente'],
  ]},
  { id: 'n1-debats', level: 'N1', title: 'Débats & idées', icon: '論', words: [
    ['是正', 'ぜせい', 'zesei', 'correction (d’une inégalité)'],
    ['均衡', 'きんこう', 'kinkō', 'équilibre'],
    ['弊害', 'へいがい', 'heigai', 'effet néfaste'],
    ['寛容', 'かんよう', 'kan’yō', 'tolérance'],
    ['偏見', 'へんけん', 'henken', 'préjugé'],
    ['世論', 'よろん', 'yoron', 'opinion publique'],
    ['概念', 'がいねん', 'gainen', 'concept'],
    ['見解', 'けんかい', 'kenkai', 'point de vue, avis'],
    ['趣旨', 'しゅし', 'shushi', 'objet, intention (d’un texte)'],
    ['頻繁', 'ひんぱん', 'hinpan', 'fréquent'],
    ['一律', 'いちりつ', 'ichiritsu', 'uniforme, sans distinction'],
    ['画期的', 'かっきてき', 'kakkiteki', 'révolutionnaire, novateur'],
    ['斬新', 'ざんしん', 'zanshin', 'original, inédit'],
    ['根本', 'こんぽん', 'konpon', 'fondement, racine'],
    ['慎重', 'しんちょう', 'shinchō', 'prudent, circonspect'],
  ]},
  { id: 'n1-adverbes', level: 'N1', title: 'Verbes & adverbes soutenus', icon: '筆', words: [
    ['図る', 'はかる', 'hakaru', 'chercher à, viser'],
    ['講じる', 'こうじる', 'kōjiru', 'prendre (des mesures)'],
    ['踏まえる', 'ふまえる', 'fumaeru', 'se fonder sur, tenir compte de'],
    ['見なす', 'みなす', 'minasu', 'considérer comme'],
    ['免れる', 'まぬかれる', 'manukareru', 'échapper à'],
    ['拒む', 'こばむ', 'kobamu', 'refuser'],
    ['慎む', 'つつしむ', 'tsutsushimu', 's’abstenir de, faire attention à'],
    ['顧みる', 'かえりみる', 'kaerimiru', 'regarder en arrière, prendre en considération'],
    ['極めて', 'きわめて', 'kiwamete', 'extrêmement'],
    ['敢えて', 'あえて', 'aete', 'délibérément, oser'],
    ['辛うじて', 'かろうじて', 'karōjite', 'de justesse'],
    ['一概に', 'いちがいに', 'ichigai ni', 'de façon générale (avec négation : on ne peut pas généraliser)'],
    ['専ら', 'もっぱら', 'moppara', 'exclusivement, surtout'],
    ['自ずと', 'おのずと', 'onozuto', 'naturellement, de soi-même'],
  ]},
);
JLPT_KANJI.N4.push(
  ['銀', 'ギン', '—', 'argent (métal)', [['銀行', 'ぎんこう', 'banque']]],
  ['館', 'カン', 'やかた', 'grand bâtiment', [['図書館', 'としょかん', 'bibliothèque']]],
  ['図', 'ズ・ト', 'はか(る)', 'plan, dessin', [['地図', 'ちず', 'carte']]],
  ['乗', 'ジョウ', 'の(る)', 'monter (véhicule)', [['乗る', 'のる', 'monter']]],
  ['降', 'コウ', 'お(りる)・ふ(る)', 'descendre ; tomber (pluie)', [['降りる', 'おりる', 'descendre']]],
  ['借', 'シャク', 'か(りる)', 'emprunter', [['借りる', 'かりる', 'emprunter']]],
  ['貸', 'タイ', 'か(す)', 'prêter', [['貸す', 'かす', 'prêter']]],
  ['使', 'シ', 'つか(う)', 'utiliser', [['使う', 'つかう', 'utiliser']]],
  ['特', 'トク', '—', 'spécial', [['特に', 'とくに', 'particulièrement']]],
  ['急', 'キュウ', 'いそ(ぐ)', 'urgent, se dépêcher', [['急ぐ', 'いそぐ', 'se dépêcher']]],
  ['悪', 'アク', 'わる(い)', 'mauvais', [['悪い', 'わるい', 'mauvais']]],
  ['重', 'ジュウ', 'おも(い)', 'lourd', [['重い', 'おもい', 'lourd']]],
  ['軽', 'ケイ', 'かる(い)', 'léger', [['軽い', 'かるい', 'léger']]],
  ['便', 'ベン・ビン', 'たよ(り)', 'commodité, courrier', [['便利', 'べんり', 'pratique']]],
  ['利', 'リ', 'き(く)', 'avantage, profit', [['利用', 'りよう', 'utilisation']]],
);
JLPT_KANJI.N3.push(
  ['期', 'キ', '—', 'période, attente', [['期待', 'きたい', 'attente, espoir']]],
  ['感', 'カン', '—', 'sentiment', [['感動', 'かんどう', 'émotion']]],
  ['努', 'ド', 'つと(める)', 's’efforcer', [['努力', 'どりょく', 'effort']]],
  ['成', 'セイ', 'な(る)', 'devenir, réaliser', [['成功', 'せいこう', 'réussite']]],
  ['功', 'コウ', '—', 'mérite, exploit', [['成功', 'せいこう', 'réussite']]],
  ['失', 'シツ', 'うしな(う)', 'perdre', [['失礼', 'しつれい', 'impolitesse']]],
  ['敗', 'ハイ', 'やぶ(れる)', 'défaite', [['失敗', 'しっぱい', 'échec']]],
  ['必', 'ヒツ', 'かなら(ず)', 'nécessairement', [['必要', 'ひつよう', 'nécessaire']]],
  ['要', 'ヨウ', 'い(る)', 'essentiel, besoin', [['重要', 'じゅうよう', 'important']]],
  ['性', 'セイ・ショウ', '—', 'nature, caractère', [['性格', 'せいかく', 'caractère']]],
  ['格', 'カク', '—', 'statut, règle', [['合格', 'ごうかく', 'réussite (à un examen)']]],
  ['化', 'カ・ケ', 'ば(ける)', 'changer, -isation', [['文化', 'ぶんか', 'culture']]],
);
JLPT_KANJI.N2.push(
  ['需', 'ジュ', '—', 'demande, besoin', [['需要', 'じゅよう', 'demande']]],
  ['給', 'キュウ', '—', 'fournir, salaire', [['給料', 'きゅうりょう', 'salaire']]],
  ['輸', 'ユ', '—', 'transporter', [['輸出', 'ゆしゅつ', 'exportation']]],
  ['契', 'ケイ', 'ちぎ(る)', 'pacte', [['契約', 'けいやく', 'contrat']]],
  ['約', 'ヤク', '—', 'promesse, environ', [['約束', 'やくそく', 'promesse']]],
  ['競', 'キョウ', 'きそ(う)', 'rivaliser', [['競争', 'きょうそう', 'concurrence']]],
  ['権', 'ケン', '—', 'droit, pouvoir', [['権利', 'けんり', 'droit']]],
  ['維', 'イ', '—', 'maintenir, fibre', [['維持', 'いじ', 'maintien']]],
);
JLPT_KANJI.N1.push(
  ['是', 'ゼ', '—', 'juste, ceci', [['是正', 'ぜせい', 'correction']]],
  ['均', 'キン', '—', 'égal, uniforme', [['均衡', 'きんこう', 'équilibre']]],
  ['衡', 'コウ', '—', 'balance, équilibre', [['均衡', 'きんこう', 'équilibre']]],
  ['弊', 'ヘイ', '—', 'abus, néfaste', [['弊害', 'へいがい', 'effet néfaste']]],
  ['寛', 'カン', '—', 'tolérant, généreux', [['寛容', 'かんよう', 'tolérance']]],
  ['偏', 'ヘン', 'かたよ(る)', 'partial, pencher', [['偏見', 'へんけん', 'préjugé']]],
  ['斬', 'ザン', 'き(る)', 'trancher', [['斬新', 'ざんしん', 'novateur']]],
  ['慎', 'シン', 'つつし(む)', 'prudence, retenue', [['慎重', 'しんちょう', 'prudent']]],
);

/* ---------- Fusion avec le contenu N5 existant ---------- */
VOCAB_CATEGORIES.forEach((c) => { if (!c.level) c.level = 'N5'; });
JLPT_VOCAB.forEach((c) => VOCAB_CATEGORIES.push(c));
KANJI.forEach((k) => { if (!k.level) k.level = 'N5'; });
Object.entries(JLPT_KANJI).forEach(([level, list]) => list.forEach(([k, on, kun, fr, ex]) => KANJI.push({ k, on, kun, fr, ex, level })));
LESSONS.forEach((l) => { if (!l.level) l.level = 'N5'; });
JLPT_LESSONS.forEach((l) => LESSONS.push(l));
