'use strict';

/* =========================================================
   Écoute (聴解) — dialogues lus par la synthèse vocale.
   lines : [locuteur, japonais, français]  (M = homme, F = femme)
   jq : la question posée en japonais (comme au vrai JLPT)
   ========================================================= */
const LISTENING = [
  /* ----- N5 ----- */
  { id: 'l5-1', level: 'N5', title: 'Au café',
    jq: 'おとこの ひとは なにを たのみましたか。', q: 'Qu’a commandé l’homme ?',
    opts: ['Deux cafés et un gâteau', 'Un café et deux gâteaux', 'Deux cafés seulement', 'Un thé et un gâteau'], a: 0,
    lines: [
      ['F', 'いらっしゃいませ。なにに しますか。', 'Bienvenue. Que désirez-vous ?'],
      ['M', 'コーヒーを ふたつと、ケーキを ひとつ ください。', 'Deux cafés et un gâteau, s’il vous plaît.'],
      ['F', 'はい。コーヒー ふたつと ケーキ ひとつですね。', 'Très bien. Deux cafés et un gâteau.'],
    ] },
  { id: 'l5-2', level: 'N5', title: 'Le rendez-vous',
    jq: 'ふたりは なんじに あいますか。', q: 'À quelle heure vont-ils se retrouver ?',
    opts: ['11 h', '10 h', '1 h', '7 h'], a: 0,
    lines: [
      ['M', 'あしたは なんじに あいましょうか。', 'À quelle heure on se voit demain ?'],
      ['F', 'じゅうじは どうですか。', 'Que dirais-tu de 10 h ?'],
      ['M', 'すみません、じゅうじは ちょっと…。じゅういちじは どうですか。', 'Désolé, 10 h, c’est un peu difficile… Et 11 h ?'],
      ['F', 'いいですよ。じゃ、じゅういちじに えきで。', 'D’accord. Alors à 11 h à la gare.'],
    ] },
  { id: 'l5-3', level: 'N5', title: 'Le week-end',
    jq: 'おとこの ひとは どようびに なにを しましたか。', q: 'Qu’a fait l’homme samedi ?',
    opts: ['Il a vu un film avec des amis', 'Il s’est reposé chez lui', 'Il a travaillé', 'Il est allé à la mer'], a: 0,
    lines: [
      ['F', 'しゅうまつは なにを しましたか。', 'Qu’as-tu fait ce week-end ?'],
      ['M', 'どようびは ともだちと えいがを みました。', 'Samedi, j’ai vu un film avec des amis.'],
      ['M', 'にちようびは うちで やすみました。', 'Dimanche, je me suis reposé à la maison.'],
    ] },
  { id: 'l5-4', level: 'N5', title: 'Au magasin',
    jq: 'かばんは いくらですか。', q: 'Combien coûte le sac ?',
    opts: ['3 500 yens', '3 000 yens', '5 300 yens', '350 yens'], a: 0,
    lines: [
      ['M', 'すみません、この かばんは いくらですか。', 'Excusez-moi, combien coûte ce sac ?'],
      ['F', 'さんぜんごひゃくえんです。', '3 500 yens.'],
      ['M', 'じゃ、これを ください。', 'Alors je le prends.'],
    ] },
  { id: 'l5-5', level: 'N5', title: 'Demander son chemin',
    jq: 'ぎんこうは どこですか。', q: 'Où est la banque ?',
    opts: ['À côté de la poste', 'Devant la gare', 'Derrière l’école', 'Dans le supermarché'], a: 0,
    lines: [
      ['F', 'すみません、ぎんこうは どこですか。', 'Excusez-moi, où est la banque ?'],
      ['M', 'あの ゆうびんきょくの となりです。', 'Juste à côté de la poste, là-bas.'],
      ['F', 'ありがとう ございます。', 'Merci beaucoup.'],
    ] },
  { id: 'l5-6', level: 'N5', title: 'La famille',
    jq: 'おんなの ひとの かぞくは なんにんですか。', q: 'Combien de personnes compte la famille de la femme ?',
    opts: ['4', '3', '5', '2'], a: 0,
    lines: [
      ['M', 'ごかぞくは なんにんですか。', 'Vous êtes combien dans votre famille ?'],
      ['F', 'よにんです。ちちと ははと あにと わたしです。', 'Quatre : mon père, ma mère, mon grand frère et moi.'],
    ] },

  /* ----- N4 ----- */
  { id: 'l4-1', level: 'N4', title: 'Le retard',
    jq: 'おとこの ひとは どうして おくれましたか。', q: 'Pourquoi l’homme est-il en retard ?',
    opts: ['Le train s’est arrêté', 'Il s’est levé tard', 'Il avait oublié', 'Il était malade'], a: 0,
    lines: [
      ['F', 'どうして おくれたんですか。', 'Pourquoi es-tu en retard ?'],
      ['M', 'でんしゃが とまって しまったんです。すみません。', 'Le train s’est arrêté. Désolé.'],
      ['F', 'そうですか。じゃ、はじめましょう。', 'Ah bon. Bon, commençons.'],
    ] },
  { id: 'l4-2', level: 'N4', title: 'La randonnée',
    jq: 'おとこの ひとは あした なにを もって いきますか。', q: 'Que doit apporter l’homme demain ?',
    opts: ['Un bento et de l’eau', 'Un parapluie et de l’eau', 'Seulement un bento', 'Un bento et un parapluie'], a: 0,
    lines: [
      ['M', 'あしたの ハイキング、なにを もって いけば いいですか。', 'Pour la randonnée de demain, qu’est-ce que je dois apporter ?'],
      ['F', 'おべんとうと みずを もって きて ください。', 'Apporte un bento et de l’eau.'],
      ['F', 'かさは いりません。あしたは はれる そうですから。', 'Pas besoin de parapluie : il paraît qu’il fera beau.'],
    ] },
  { id: 'l4-3', level: 'N4', title: 'Chez le médecin',
    jq: 'おとこの ひとは どこが わるいですか。', q: 'Qu’est-ce qui ne va pas chez l’homme ?',
    opts: ['Il a mal à la gorge et de la fièvre', 'Il a mal au ventre', 'Il a mal à la tête', 'Il a mal aux dents'], a: 0,
    lines: [
      ['F', 'きょうは どう しましたか。', 'Qu’est-ce qui vous amène aujourd’hui ?'],
      ['M', 'きのうから のどが いたくて、ねつも あります。', 'J’ai mal à la gorge depuis hier, et j’ai de la fièvre.'],
      ['F', 'じゃ、くすりを だしますから、きょうは はやく ねて ください。', 'Je vous donne un médicament. Couchez-vous tôt ce soir.'],
    ] },
  { id: 'l4-4', level: 'N4', title: 'Un cadeau',
    jq: 'おとこの ひとは おかあさんに なにを あげますか。', q: 'Que va-t-il offrir à sa mère ?',
    opts: ['Des fleurs', 'Un gâteau', 'Un livre', 'Un sac'], a: 0,
    lines: [
      ['M', 'ははの たんじょうびに なにを あげたら いいと おもう？', 'À ton avis, qu’est-ce que je pourrais offrir à ma mère pour son anniversaire ?'],
      ['F', 'はなは どう？ おかあさん、はなが すきでしょう。', 'Des fleurs ? Ta mère aime les fleurs, non ?'],
      ['M', 'そうだね。そう しよう。', 'C’est vrai. Je vais faire ça.'],
    ] },
  { id: 'l4-5', level: 'N4', title: 'L’invitation',
    jq: 'おとこの ひとは パーティーに いきますか。', q: 'L’homme va-t-il à la fête ?',
    opts: ['Non, il travaille ce jour-là', 'Oui', 'Oui, mais en retard', 'Non, il est malade'], a: 0,
    lines: [
      ['F', 'こんどの パーティー、こられますか。', 'Tu pourras venir à la prochaine fête ?'],
      ['M', 'いきたいんですが、その ひは しごとが あるので、いけません。', 'J’aimerais bien, mais je travaille ce jour-là, donc je ne peux pas.'],
    ] },

  /* ----- N3 ----- */
  { id: 'l3-1', level: 'N3', title: 'Le déménagement',
    jq: 'おんなの ひとは どうして ひっこしましたか。', q: 'Pourquoi la femme a-t-elle déménagé ?',
    opts: ['L’ancien logement était loin de la gare et cher', 'L’ancien logement était trop petit', 'Il y avait trop de bruit', 'Pour son travail'], a: 0,
    lines: [
      ['M', 'さいきん ひっこしたんだって？', 'Il paraît que tu as déménagé ?'],
      ['F', 'うん。まえの へやは えきから とおかったし、やちんも たかかったから。', 'Oui. L’ancien appart était loin de la gare, et le loyer était cher.'],
      ['M', 'あたらしい ところは どう？', 'Et le nouveau, il est comment ?'],
      ['F', 'ちょっと せまいけど、えきに ちかくて べんり。', 'Un peu petit, mais près de la gare, c’est pratique.'],
    ] },
  { id: 'l3-2', level: 'N3', title: 'Réunion déplacée',
    jq: 'かいぎは いつに なりましたか。', q: 'Quand la réunion a-t-elle été déplacée ?',
    opts: ['Après-demain à 15 h', 'Demain à 15 h', 'Après-demain matin', 'Demain, même heure'], a: 0,
    lines: [
      ['F', 'あしたの かいぎですが、ぶちょうが しゅっちょうに なったので、あさってに へんこうに なりました。', 'Pour la réunion de demain : le directeur part en déplacement, elle est donc reportée à après-demain.'],
      ['M', 'わかりました。じかんは おなじですか。', 'Entendu. À la même heure ?'],
      ['F', 'いいえ、ごご さんじからです。', 'Non, à partir de 15 h.'],
    ] },
  { id: 'l3-3', level: 'N3', title: 'Apprendre le japonais',
    jq: 'おんなの ひとは まいにち なにを して いますか。', q: 'Que fait la femme chaque jour ?',
    opts: ['Elle regarde des séries sans sous-titres', 'Elle lit le journal', 'Elle va en cours', 'Elle tient un journal intime'], a: 0,
    lines: [
      ['M', 'にほんごの べんきょう、どうやって いますか。', 'Comment tu fais pour étudier le japonais ?'],
      ['F', 'まいにち ドラマを みるように して います。', 'Je fais en sorte de regarder des séries tous les jours.'],
      ['F', 'じまく なしで みると、ききとりの れんしゅうに なりますよ。', 'Sans sous-titres, c’est un bon entraînement à l’écoute.'],
    ] },
  { id: 'l3-4', level: 'N3', title: 'Objet perdu',
    jq: 'おんなの ひとは なにを さがして いますか。', q: 'Que cherche la femme ?',
    opts: ['Un petit portefeuille noir en cuir', 'Un sac noir', 'Un téléphone', 'Des clés'], a: 0,
    lines: [
      ['F', 'すみません、きのう ここで さいふを おとした みたいなんですが。', 'Excusez-moi, je crois que j’ai perdu mon portefeuille ici hier.'],
      ['M', 'どんな さいふですか。', 'Quel genre de portefeuille ?'],
      ['F', 'くろくて、ちいさい かわの さいふです。', 'Un petit portefeuille noir, en cuir.'],
      ['M', 'ああ、とどいて いますよ。こちらですか。', 'Ah, on nous l’a rapporté. C’est celui-ci ?'],
    ] },

  /* ----- N2 ----- */
  { id: 'l2-1', level: 'N2', title: 'Une commande en retard',
    jq: 'ほんは いつ とどきますか。', q: 'Quand le livre arrivera-t-il ?',
    opts: ['Demain', 'Aujourd’hui', 'Dans une semaine', 'Jamais : la commande est annulée'], a: 0,
    lines: [
      ['M', 'きのう ちゅうもんした ほんが まだ とどいて いないんですが。', 'Le livre que j’ai commandé hier n’est toujours pas arrivé.'],
      ['F', 'もうしわけ ございません。おしらべ しますので、ちゅうもん ばんごうを おしえて いただけますか。', 'Toutes nos excuses. Pourriez-vous me donner votre numéro de commande pour que je vérifie ?'],
      ['M', 'はい、さんよんななです。', 'Oui, c’est le 347.'],
      ['F', 'ありがとう ございます。はっそうが おくれて おりまして、あした とどく よていです。', 'Merci. L’expédition a pris du retard : la livraison est prévue pour demain.'],
    ] },
  { id: 'l2-2', level: 'N2', title: 'Le télétravail',
    jq: 'おんなの ひとは リモートワークの なにが よくないと いって いますか。', q: 'Quel inconvénient du télétravail la femme mentionne-t-elle ?',
    opts: ['Elle a moins d’occasions de parler aux gens', 'Le temps de trajet', 'Le salaire', 'Il y a trop de réunions'], a: 0,
    lines: [
      ['F', 'リモートワークに なってから、つうきんの じかんが なくなったのは いいんだけど、ひとと はなす きかいが へって さびしいんだよね。', 'Depuis le télétravail, c’est bien de ne plus avoir de trajets, mais je parle moins aux gens et je me sens seule.'],
      ['M', 'そうだね。しゅうに いちど ぐらいは かいしゃに いっても いいかもね。', 'C’est vrai. Ce serait peut-être bien d’aller au bureau une fois par semaine.'],
    ] },
  { id: 'l2-3', level: 'N2', title: 'Le nouvel aspirateur',
    jq: 'この そうじきの よくない ところは なんですか。', q: 'Quel est le défaut de cet aspirateur ?',
    opts: ['Il est un peu lourd', 'Il est bruyant', 'Il consomme beaucoup', 'Il aspire mal'], a: 0,
    lines: [
      ['M', 'こちらの そうじきは、まえの モデルに くらべて おとが しずかな うえに、でんきだいも やすく なって おります。', 'Comparé à l’ancien modèle, cet aspirateur est plus silencieux et consomme moins d’électricité.'],
      ['F', 'でも、ちょっと おもいですね。', 'Mais il est un peu lourd.'],
      ['M', 'そうですね。その かわり、すいこむ ちからは いちばん つよいです。', 'C’est vrai. En revanche, c’est lui qui aspire le plus fort.'],
    ] },

  /* ----- N1 ----- */
  { id: 'l1-1', level: 'N1', title: 'Annonce de conférence',
    jq: 'なにが かわりましたか。', q: 'Qu’est-ce qui a changé ?',
    opts: ['L’horaire de la conférence', 'Le lieu', 'Le conférencier', 'Le prix d’entrée'], a: 0,
    lines: [
      ['M', 'ほんじつの こうえんは、こうしの つごうに より、ごご にじから さんじに へんこう させて いただきます。', 'En raison des contraintes du conférencier, la conférence d’aujourd’hui passe de 14 h à 15 h.'],
      ['M', 'なお、かいじょうに へんこうは ございませんので、ごりょうしょう ください。', 'Le lieu, lui, reste inchangé. Merci de votre compréhension.'],
    ] },
  { id: 'l1-2', level: 'N1', title: 'L’IA au travail',
    jq: 'おんなの ひとは なにを しんぱいして いますか。', q: 'Que craint la femme ?',
    opts: ['Que les employés perdent leur capacité à réfléchir', 'Que l’IA coûte trop cher', 'Que l’IA soit trop lente', 'Que des employés soient licenciés'], a: 0,
    lines: [
      ['F', 'エーアイの どうにゅうで ぎょうむが こうりつか されたのは たしかですが、それに たよりすぎると、しゃいんが じぶんで かんがえる ちからが そこなわれかねないと おもうんです。', 'L’IA a certes rendu le travail plus efficace, mais si on s’y fie trop, les employés risquent de perdre leur capacité à réfléchir par eux-mêmes.'],
      ['M', 'なるほど。つまり、つかいかた しだいだと いう ことですね。', 'Je vois. En somme, tout dépend de la façon de l’utiliser.'],
    ] },
  { id: 'l1-3', level: 'N1', title: 'Une vocation',
    jq: 'おんなの ひとが この しごとを はじめた きっかけは なんですか。', q: 'Qu’est-ce qui a poussé la femme à choisir ce métier ?',
    opts: ['Du bénévolat dans une zone sinistrée', 'Le conseil d’un professeur', 'Un livre', 'Une offre d’emploi'], a: 0,
    lines: [
      ['M', 'この しごとを はじめた きっかけは なんですか。', 'Qu’est-ce qui vous a amenée à faire ce métier ?'],
      ['F', 'がくせいの ころ、ボランティアで ひさいちを おとずれたのが きっかけでした。', 'Quand j’étais étudiante, je suis allée comme bénévole dans une zone sinistrée.'],
      ['F', 'ふっこうに たずさわる ひとたちの すがたを みて、じぶんも なにか こうけん したいと おもったんです。', 'En voyant les gens qui participaient à la reconstruction, j’ai voulu moi aussi apporter ma contribution.'],
    ] },
];

/* =========================================================
   Lecture (読解) — 漢字{かな} = lecture affichée au-dessus du kanji
   ========================================================= */
const READING = [
  /* ----- N5 ----- */
  { id: 'r5-1', level: 'N5', title: 'L’anniversaire',
    text: 'きょうは 母{はは}の たんじょうびです。わたしは 学校{がっこう}の あとで、ケーキを 買{か}いに 行{い}きます。兄{あに}は 花{はな}を 買{か}います。夜{よる}、家族{かぞく}で ばんごはんを 食{た}べます。',
    tr: 'Aujourd’hui, c’est l’anniversaire de ma mère. Après l’école, je vais acheter un gâteau. Mon grand frère achète des fleurs. Ce soir, nous dînons en famille.',
    qs: [
      ['Que va acheter l’auteur ?', ['Un gâteau', 'Des fleurs', 'Un livre', 'Le dîner'], 0],
      ['Que se passe-t-il aujourd’hui ?', ['C’est l’anniversaire de la mère', 'C’est l’anniversaire du frère', 'C’est le Nouvel An', 'La famille part en voyage'], 0],
    ] },
  { id: 'r5-2', level: 'N5', title: 'La bibliothèque',
    text: 'としょかんの おしらせ：としょかんは 月曜日{げつようび}が 休{やす}みです。火曜日{かようび}から 金曜日{きんようび}は 午前{ごぜん}九時{くじ}から 午後{ごご}七時{しちじ}まで、土曜日{どようび}と 日曜日{にちようび}は 午後{ごご}五時{ごじ}までです。',
    tr: 'Avis de la bibliothèque : la bibliothèque est fermée le lundi. Du mardi au vendredi, elle est ouverte de 9 h à 19 h ; le samedi et le dimanche, jusqu’à 17 h.',
    qs: [
      ['Quel jour la bibliothèque est-elle fermée ?', ['Le lundi', 'Le dimanche', 'Le samedi', 'Le mercredi'], 0],
      ['Jusqu’à quelle heure est-elle ouverte le samedi ?', ['17 h', '19 h', '9 h', '21 h'], 0],
    ] },
  { id: 'r5-3', level: 'N5', title: 'Se présenter',
    text: 'はじめまして。わたしは マリーです。フランス人{じん}です。いま、東京{とうきょう}の 大学{だいがく}で 日本語{にほんご}を べんきょうして います。しゅみは りょうりです。日本{にほん}の りょうりが 大好{だいす}きです。どうぞ よろしく おねがいします。',
    tr: 'Enchantée. Je m’appelle Marie. Je suis française. En ce moment, j’étudie le japonais dans une université à Tokyo. Mon passe-temps, c’est la cuisine. J’adore la cuisine japonaise. Ravie de vous rencontrer.',
    qs: [
      ['Où Marie étudie-t-elle ?', ['Dans une université à Tokyo', 'En France', 'Dans un restaurant', 'Dans un lycée à Osaka'], 0],
      ['Quel est son passe-temps ?', ['La cuisine', 'La lecture', 'Le sport', 'La musique'], 0],
    ] },
  { id: 'r5-4', level: 'N5', title: 'Une belle journée',
    text: 'きのうは 雨{あめ}でしたから、どこも 行{い}きませんでした。でも、きょうは いい 天気{てんき}です。友達{ともだち}と 山{やま}へ 行{い}きます。山{やま}の 上{うえ}で おべんとうを 食{た}べます。',
    tr: 'Hier, il pleuvait, donc je ne suis allé nulle part. Mais aujourd’hui, il fait beau. Je vais à la montagne avec un ami. Nous mangerons notre bento au sommet.',
    qs: [
      ['Pourquoi l’auteur n’est-il pas sorti hier ?', ['Il pleuvait', 'Il était malade', 'Il travaillait', 'Il faisait trop chaud'], 0],
      ['Où va-t-il aujourd’hui ?', ['À la montagne avec un ami', 'À la mer', 'Au cinéma', 'Nulle part'], 0],
    ] },

  /* ----- N4 ----- */
  { id: 'r4-1', level: 'N4', title: 'Une invitation',
    text: '田中{たなか}さんへ　来週{らいしゅう}の 土曜日{どようび}に うちで パーティーを します。よかったら 来{き}て ください。六時{ろくじ}から 始{はじ}めます。飲{の}み物{もの}は うちに たくさん あるので、何{なに}も 持{も}って 来{こ}なくても いいです。来{こ}られるか どうか、水曜日{すいようび}までに 返事{へんじ}を ください。　キム',
    tr: 'À M./Mme Tanaka. Samedi prochain, je fais une fête chez moi. Viens si tu veux. On commence à 18 h. J’ai plein de boissons à la maison, donc tu n’as rien besoin d’apporter. Réponds-moi d’ici mercredi pour me dire si tu peux venir. Kim',
    qs: [
      ['Que doit apporter Tanaka ?', ['Rien', 'Des boissons', 'Un plat', 'Un cadeau'], 0],
      ['Avant quand doit-il répondre ?', ['Mercredi', 'Samedi', 'Lundi', 'Aujourd’hui'], 0],
    ] },
  { id: 'r4-2', level: 'N4', title: 'Les poubelles',
    text: 'ごみの 出{だ}し方{かた}について：燃{も}える ごみは 月曜日{げつようび}と 木曜日{もくようび}の 朝{あさ}八時{はちじ}までに 出{だ}して ください。びんや かんは 金曜日{きんようび}です。夜{よる}に ごみを 出{だ}さないで ください。',
    tr: 'À propos des poubelles : sortez les déchets combustibles le lundi et le jeudi avant 8 h du matin. Les bouteilles et canettes, c’est le vendredi. Ne sortez pas les poubelles le soir.',
    qs: [
      ['Quand faut-il sortir les déchets combustibles ?', ['Lundi et jeudi avant 8 h', 'Tous les vendredis', 'Le soir', 'Le dimanche'], 0],
      ['Qu’est-ce qui est interdit ?', ['Sortir les poubelles le soir', 'Trier les déchets', 'Sortir les bouteilles le vendredi', 'Sortir les poubelles le matin'], 0],
    ] },
  { id: 'r4-3', level: 'N4', title: 'Voyage à Kyoto',
    text: '先週{せんしゅう}、初{はじ}めて 一人{ひとり}で 京都{きょうと}へ 旅行{りょこう}に 行{い}きました。古{ふる}い お寺{てら}を たくさん 見{み}ました。道{みち}が わからなくて 困{こま}って いた とき、おばあさんが 親切{しんせつ}に 教{おし}えて くれました。また 行{い}きたいです。',
    tr: 'La semaine dernière, je suis allé seul à Kyoto pour la première fois. J’ai vu beaucoup de vieux temples. Quand j’étais perdu et embêté, une vieille dame m’a gentiment indiqué le chemin. J’aimerais y retourner.',
    qs: [
      ['Avec qui l’auteur est-il parti ?', ['Seul', 'Avec sa famille', 'Avec un ami', 'Avec sa classe'], 0],
      ['Qui l’a aidé ?', ['Une vieille dame', 'Un policier', 'Un ami', 'Personne'], 0],
    ] },

  /* ----- N3 ----- */
  { id: 'r3-1', level: 'N3', title: 'Les konbini',
    text: '日本{にほん}の コンビニは 二十四時間{にじゅうよじかん} 開{あ}いて いる だけでなく、荷物{にもつ}を 送{おく}ったり、電気代{でんきだい}を 払{はら}ったり する ことも できる。しかし 最近{さいきん}は 働{はたら}く 人{ひと}が 足{た}りない ため、夜{よる}は 閉{し}める 店{みせ}も 増{ふ}えて きた。',
    tr: 'Les konbini japonais ne sont pas seulement ouverts 24 h/24 : on peut aussi y envoyer des colis ou payer sa facture d’électricité. Mais récemment, faute de personnel, de plus en plus de magasins ferment la nuit.',
    qs: [
      ['Que peut-on faire dans un konbini selon le texte ?', ['Envoyer des colis et payer l’électricité', 'Ouvrir un compte en banque', 'Consulter un médecin', 'Louer une voiture'], 0],
      ['Pourquoi certains konbini ferment-ils la nuit ?', ['Par manque de personnel', 'Par manque de clients', 'À cause d’une loi', 'À cause du bruit'], 0],
    ] },
  { id: 'r3-2', level: 'N3', title: 'Papier ou écran ?',
    text: '最近{さいきん}、スマホで 本{ほん}を 読{よ}む 人{ひと}が 増{ふ}えて いる。いつでも どこでも 読{よ}めるのは 便利{べんり}だ。しかし、わたしは 紙{かみ}の 本{ほん}の ほうが 好{す}きだ。ページを めくる 感覚{かんかく}や 紙{かみ}の においが、読書{どくしょ}を 特別{とくべつ}な 時間{じかん}に して くれるからだ。',
    tr: 'De plus en plus de gens lisent des livres sur leur smartphone. Pouvoir lire n’importe quand et n’importe où, c’est pratique. Mais moi, je préfère les livres papier, car la sensation de tourner les pages et l’odeur du papier font de la lecture un moment à part.',
    qs: [
      ['Que préfère l’auteur ?', ['Les livres papier', 'Les livres sur smartphone', 'Les livres audio', 'Il ne lit pas'], 0],
      ['Pourquoi ?', ['La sensation des pages et l’odeur du papier', 'C’est moins cher', 'C’est plus pratique', 'Ses amis le font'], 0],
    ] },

  /* ----- N2 ----- */
  { id: 'r2-1', level: 'N2', title: 'Le dépeuplement des campagnes',
    text: '少子高齢化{しょうしこうれいか}が 進{すす}む 中{なか}、地方{ちほう}では 若者{わかもの}が 都市{とし}へ 流出{りゅうしゅつ}し、人口{じんこう}が 減{へ}り 続{つづ}けて いる。こうした 傾向{けいこう}に 対{たい}して、移住者{いじゅうしゃ}に 住宅{じゅうたく}を 安{やす}く 提供{ていきょう}する 自治体{じちたい}も 現{あらわ}れて いる。ただし、仕事{しごと}が なければ 定住{ていじゅう}には つながらない という 指摘{してき}も ある。',
    tr: 'Alors que la baisse de la natalité et le vieillissement progressent, les jeunes quittent les régions pour les villes et la population ne cesse de diminuer. Face à cette tendance, certaines collectivités proposent des logements bon marché aux nouveaux arrivants. Certains font toutefois remarquer que, sans emploi, les gens ne s’installent pas durablement.',
    qs: [
      ['Quelle mesure prennent certaines collectivités ?', ['Proposer des logements bon marché aux nouveaux arrivants', 'Construire des universités', 'Augmenter les impôts', 'Empêcher les jeunes de partir'], 0],
      ['Quelle critique est mentionnée ?', ['Sans emploi, les gens ne restent pas', 'Les logements sont trop chers', 'Les jeunes n’aiment pas la campagne', 'Le climat est trop rude'], 0],
    ] },
  { id: 'r2-2', level: 'N2', title: 'Un courriel de service',
    text: '平素{へいそ}より 格別{かくべつ}の お引{ひ}き立{た}てを 賜{たまわ}り、誠{まこと}に ありがとう ございます。誠{まこと}に 勝手{かって}ながら、システム メンテナンスの ため、十二月{じゅうにがつ}五日{いつか} 午前{ごぜん}二時{にじ}から 五時{ごじ}まで、サービスを 一時{いちじ} 停止{ていし}させて いただきます。ご不便{ふべん}を おかけしますが、ご理解{りかい}の ほど よろしく お願{ねが}い 申{もう}し上{あ}げます。',
    tr: 'Nous vous remercions sincèrement de votre fidélité. Pour cause de maintenance du système, nous suspendrons temporairement le service le 5 décembre, de 2 h à 5 h du matin. Nous vous prions de nous excuser pour la gêne occasionnée et vous remercions de votre compréhension.',
    qs: [
      ['Pourquoi le service s’interrompt-il ?', ['Pour une maintenance du système', 'Pour les vacances', 'À cause d’une faillite', 'Pour un déménagement'], 0],
      ['Pendant combien de temps ?', ['De 2 h à 5 h du matin le 5 décembre', 'Toute la journée du 5 décembre', 'Du 2 au 5 décembre', 'Une semaine'], 0],
    ] },

  /* ----- N1 ----- */
  { id: 'r1-1', level: 'N1', title: 'L’éloge du détour',
    text: '「効率{こうりつ}」が 何{なに}より 重視{じゅうし}される 現代{げんだい}において、回{まわ}り道{みち}は 無駄{むだ}と 見{み}なされがちだ。だが、一見{いっけん} 無駄{むだ}に 思{おも}える 経験{けいけん}こそが、後{のち}に 思{おも}いがけない 発想{はっそう}を 生{う}む 土壌{どじょう}と なる ことも 少{すく}なく ない。最短{さいたん}距離{きょり}ばかりを 求{もと}める 姿勢{しせい}は、かえって 創造性{そうぞうせい}を 損{そこ}なう 恐{おそ}れが ある。',
    tr: 'À notre époque où l’« efficacité » prime sur tout, les détours sont souvent considérés comme inutiles. Pourtant, ce sont fréquemment les expériences qui semblent inutiles au premier abord qui deviennent le terreau d’idées inattendues. Ne chercher que le chemin le plus court risque au contraire de nuire à la créativité.',
    qs: [
      ['Quelle est l’idée principale du texte ?', ['Les détours apparemment inutiles peuvent nourrir la créativité', 'Il faut toujours privilégier l’efficacité', 'La créativité est innée', 'Les détours sont une perte de temps'], 0],
      ['Que risque-t-on en cherchant toujours le chemin le plus court ?', ['Nuire à sa créativité', 'Perdre de l’argent', 'S’épuiser', 'Arriver en retard'], 0],
    ] },
  { id: 'r1-2', level: 'N1', title: 'Une nouvelle réglementation',
    text: '新{あら}たな 規制{きせい}の 導入{どうにゅう}を めぐっては、業界{ぎょうかい}から 懸念{けねん}の 声{こえ}が 相次{あいつ}いで いる。消費者{しょうひしゃ} 保護{ほご}という 目的{もくてき} 自体{じたい}に 異論{いろん}は ない ものの、中小{ちゅうしょう}企業{きぎょう}に とっては 対応{たいおう}に かかる 費用{ひよう}が 重{おも}い 負担{ふたん}と なりかねない。政府{せいふ}には、実態{じったい}を 把握{はあく}した うえで、段階的{だんかいてき}な 導入{どうにゅう}を 検討{けんとう}する ことが 求{もと}められる。',
    tr: 'L’introduction d’une nouvelle réglementation suscite de nombreuses inquiétudes dans le secteur. Personne ne conteste l’objectif de protection des consommateurs, mais le coût de la mise en conformité risque de peser lourdement sur les PME. Le gouvernement devrait évaluer la situation réelle avant d’envisager une introduction progressive.',
    qs: [
      ['Qu’est-ce qui inquiète le secteur ?', ['Le coût de mise en conformité pour les PME', 'La protection des consommateurs', 'La baisse des exportations', 'Le manque de main-d’œuvre'], 0],
      ['Que demande l’auteur au gouvernement ?', ['Une introduction progressive après avoir évalué la situation', 'L’abandon de la réglementation', 'Des subventions immédiates', 'Une réglementation plus stricte'], 0],
    ] },
];

/* =========================================================
   Particules — [phrase avec ＿, réponse, traduction, réponses aussi correctes à exclure]
   ========================================================= */
const PARTICLE_POOL = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'や'];
const PARTICLES = [
  ['わたし＿ がくせいです。', 'は', 'Je suis étudiant(e).', ['が', 'も']],
  ['みず＿ のみます。', 'を', 'Je bois de l’eau.', []],
  ['がっこう＿ いきます。', 'に', 'Je vais à l’école.', ['へ']],
  ['としょかん＿ べんきょうします。', 'で', 'J’étudie à la bibliothèque.', []],
  ['ともだち＿ えいがを みました。', 'と', 'J’ai vu un film avec un ami.', []],
  ['これは わたし＿ ほんです。', 'の', 'C’est mon livre.', []],
  ['うち＿ えきまで あるきます。', 'から', 'Je marche de la maison jusqu’à la gare.', []],
  ['えき＿ ちかくに コンビニが あります。', 'の', 'Il y a un konbini près de la gare.', []],
  ['つくえの うえに ほん＿ あります。', 'が', 'Il y a un livre sur le bureau.', ['も']],
  ['バス＿ かいしゃに いきます。', 'で', 'Je vais au travail en bus.', []],
  ['しちじ＿ おきます。', 'に', 'Je me lève à 7 h.', []],
  ['ペン＿ かいて ください。', 'で', 'Écrivez au stylo, s’il vous plaît.', []],
  ['とうきょう＿ すんで います。', 'に', 'J’habite à Tokyo.', []],
  ['こうえん＿ さんぽします。', 'を', 'Je me promène dans le parc.', ['で']],
  ['でんしゃ＿ のります。', 'に', 'Je monte dans le train.', []],
  ['やまださん＿ プレゼントを もらいました。', 'に', 'J’ai reçu un cadeau de M./Mme Yamada.', ['から']],
  ['あめ＿ ふって います。', 'が', 'Il pleut.', []],
  ['くだものの なか＿ りんごが いちばん すきです。', 'で', 'Parmi les fruits, c’est la pomme que je préfère.', []],
  ['ははに でんわ＿ かけました。', 'を', 'J’ai téléphoné à ma mère.', []],
  ['わたし＿ あには いしゃです。', 'の', 'Mon grand frère est médecin.', []],
  ['いもうとは せ＿ たかいです。', 'が', 'Ma petite sœur est grande.', []],
  ['こども＿ こうえんで あそんで います。', 'が', 'Des enfants jouent au parc.', ['も', 'は']],
  ['わたし＿ コーヒーが すきです。', 'は', 'Moi, j’aime le café.', ['も']],
  ['くじ＿ ごじまで はたらきます。', 'から', 'Je travaille de 9 h à 17 h.', []],
  ['えき＿ あるいて いきます。', 'まで', 'Je vais à pied jusqu’à la gare.', ['に', 'へ', 'から']],
  ['へや＿ そうじを しました。', 'の', 'J’ai fait le ménage de la chambre.', []],
  ['にほんご＿ はなせますか。', 'が', 'Parlez-vous japonais ?', ['は', 'も']],
  ['だれ＿ きましたか。', 'が', 'Qui est venu ?', []],
];

/* =========================================================
   Conjugaison — [kana, kanji, sens, groupe] (u = godan, ru = ichidan, irr = irrégulier)
   ========================================================= */
const VERBS = [
  ['たべる', '食べる', 'manger', 'ru'], ['みる', '見る', 'voir', 'ru'], ['ねる', '寝る', 'dormir', 'ru'],
  ['おきる', '起きる', 'se lever', 'ru'], ['おしえる', '教える', 'enseigner', 'ru'], ['でかける', '出かける', 'sortir', 'ru'],
  ['きる', '着る', 'porter (un vêtement)', 'ru'], ['わすれる', '忘れる', 'oublier', 'ru'], ['あける', '開ける', 'ouvrir', 'ru'],
  ['のむ', '飲む', 'boire', 'u'], ['よむ', '読む', 'lire', 'u'], ['かく', '書く', 'écrire', 'u'], ['きく', '聞く', 'écouter', 'u'],
  ['いく', '行く', 'aller', 'u'], ['はなす', '話す', 'parler', 'u'], ['まつ', '待つ', 'attendre', 'u'], ['かう', '買う', 'acheter', 'u'],
  ['あう', '会う', 'rencontrer', 'u'], ['あそぶ', '遊ぶ', 'jouer', 'u'], ['しぬ', '死ぬ', 'mourir', 'u'], ['かえる', '帰る', 'rentrer', 'u'],
  ['はいる', '入る', 'entrer', 'u'], ['はしる', '走る', 'courir', 'u'], ['つくる', '作る', 'fabriquer, cuisiner', 'u'],
  ['およぐ', '泳ぐ', 'nager', 'u'], ['わかる', '分かる', 'comprendre', 'u'], ['もつ', '持つ', 'tenir, avoir', 'u'], ['すわる', '座る', 's’asseoir', 'u'],
  ['する', 'する', 'faire', 'irr'], ['くる', '来る', 'venir', 'irr'], ['べんきょうする', '勉強する', 'étudier', 'irr'],
];
const CONJ_FORMS = [
  { id: 'masu', label: 'Poli présent (～ます)', level: 'N5' },
  { id: 'masen', label: 'Poli négatif (～ません)', level: 'N5' },
  { id: 'mashita', label: 'Poli passé (～ました)', level: 'N5' },
  { id: 'te', label: 'Forme en て', level: 'N5' },
  { id: 'nai', label: 'Négatif neutre (～ない)', level: 'N4' },
  { id: 'ta', label: 'Passé neutre (～た)', level: 'N4' },
  { id: 'nakatta', label: 'Passé négatif (～なかった)', level: 'N4' },
  { id: 'pot', label: 'Potentiel (pouvoir)', level: 'N4' },
  { id: 'ba', label: 'Conditionnel (～ば)', level: 'N4' },
  { id: 'vol', label: 'Volitif (～よう / ～おう)', level: 'N4' },
  { id: 'pass', label: 'Passif (～られる)', level: 'N3' },
  { id: 'caus', label: 'Causatif (～させる)', level: 'N3' },
];
