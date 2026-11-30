/* =========================================================
   Clips : petites scènes animées et doublées (compréhension orale), en feed vertical.
   Une réplique : [personnage, mots, traduction, expression?, effets?]
     mots : séparés par des espaces ; 漢字{かな} = lecture ; [traduction du mot] juste après
     effets : { fx: ['rain', …], sfx: 'ニャー' }
   cast : [personnage, x, expression, accessoire?, pose?]  (voir manga.js)
   Un personnage absent de cast parle hors champ (au téléphone…).
   ========================================================= */
const CLIPS = [
  /* ---------------- N5 ---------------- */
  { id: 'c5-1', roles: { staff: 'La serveuse' }, level: 'N5', title: 'Commander au café', tag: '#café', bg: 'cafe',
    cast: [['staff', 85, 'happy'], ['ken', 215, 'n', 'wallet']],
    lines: [
      ['staff', 'いらっしゃいませ[bienvenue] ！', 'Bienvenue !', 'happy'],
      ['ken', 'コーヒー[café] を[(objet)] ください[donnez-moi, s’il vous plaît] 。', 'Un café, s’il vous plaît.'],
      ['staff', 'ホット[chaud] ですか[est-ce ?] 、 アイス[glacé] ですか[est-ce ?] ？', 'Chaud ou glacé ?'],
      ['ken', 'アイス[glacé] で[(choix)] お願{ねが}いします[s’il vous plaît] 。', 'Glacé, s’il vous plaît.'],
      ['staff', 'はい[oui] 。 三百円{さんびゃくえん}[300 yens] です[c’est] 。', 'Très bien. Ça fait 300 yens.', 'happy'],
    ],
    q: ['Que commande Ken ?', ['Un café glacé', 'Un café chaud', 'Un thé glacé', 'Un jus d’orange'], 0] },

  { id: 'c5-2', level: 'N5', title: 'Se présenter', tag: '#rencontre', bg: 'classroom',
    cast: [['yuki', 95, 'happy', null, 'wave'], ['ken', 215, 'n']],
    lines: [
      ['yuki', 'はじめまして[enchantée] 。 ゆき[Yuki] です[je suis] 。', 'Enchantée. Je suis Yuki.', 'happy'],
      ['ken', 'はじめまして[enchanté] 。 ケン[Ken] です[je suis] 。 アメリカ[Amérique] から[depuis] 来{き}ました[je suis venu] 。', 'Enchanté. Je suis Ken. Je viens des États-Unis.'],
      ['yuki', 'わあ[waouh] 、 日本語{にほんご}[japonais] 、 上手{じょうず}[doué] ですね[n’est-ce pas] ！', 'Waouh, tu parles bien japonais !', 'surprised'],
      ['ken', 'いいえ[non] 、 まだまだ[pas encore] です[(poli)] 。', 'Non, j’ai encore beaucoup à apprendre.', 'blush'],
    ],
    q: ['D’où vient Ken ?', ['Des États-Unis', 'Du Japon', 'De France', 'D’Angleterre'], 0] },

  { id: 'c5-3', level: 'N5', title: 'Le chat devant la télé', tag: '#chat', bg: 'room',
    cast: [['yuki', 100, 'n'], ['tama', 222, 'happy']],
    lines: [
      ['yuki', 'タマ[Tama] 、 なに[quoi] を[(objet)] してる[tu fais] の[(question)] ？', 'Tama, qu’est-ce que tu fais ?'],
      ['tama', 'ニャー[miaou] 。', 'Miaou.', null, { sfx: 'ニャー' }],
      ['yuki', 'あ[ah] 、 テレビ[télé] を[(objet)] 見{み}てる[tu regardes] の[(question)] ？', 'Ah, tu regardes la télé ?', 'surprised'],
      ['tama', 'ニャー[miaou] ！', 'Miaou !', 'happy', { sfx: 'ニャー！' }],
      ['yuki', 'ねこ[chat] も[aussi] テレビ[télé] が[(sujet)] 好{す}き[aimer] なんだね[alors, hein] 。', 'Alors les chats aussi aiment la télé !', 'happy'],
    ],
    q: ['Que fait Tama ?', ['Il regarde la télé', 'Il dort', 'Il mange', 'Il joue dehors'], 0] },

  { id: 'c5-4', roles: { staff: 'L’agente de gare' }, level: 'N5', title: 'À la gare', tag: '#train', bg: 'station',
    cast: [['ken', 90, 'n'], ['staff', 215, 'n']],
    lines: [
      ['ken', 'すみません[excusez-moi] 。 東京駅{とうきょうえき}[gare de Tokyo] は[(thème)] 何番線{なんばんせん}[quel quai] ですか[est-ce ?] ？', 'Excusez-moi. Pour la gare de Tokyo, c’est quel quai ?'],
      ['staff', '三番線{さんばんせん}[quai n° 3] です[c’est] 。', 'C’est le quai 3.'],
      ['ken', '次{つぎ}[prochain] の[(de)] 電車{でんしゃ}[train] は[(thème)] 何時{なんじ}[quelle heure] ですか[est-ce ?] ？', 'Le prochain train est à quelle heure ?'],
      ['staff', '十時{じゅうじ}[10 heures] 五分{ごふん}[5 minutes] です[c’est] 。', 'À 10 h 05.'],
      ['ken', 'ありがとうございます[merci beaucoup] ！', 'Merci beaucoup !', 'happy'],
    ],
    q: ['À quelle heure part le prochain train ?', ['10 h 05', '10 h 15', '3 h', '9 h 55'], 0] },

  { id: 'c5-5', roles: { staff: 'La vendeuse' }, level: 'N5', title: 'Un T-shirt trop cher', tag: '#shopping', bg: 'shop',
    cast: [['yuki', 90, 'n'], ['staff', 215, 'happy']],
    lines: [
      ['yuki', 'この[ce …-ci] Tシャツ[T-shirt] 、 いくら[combien] ですか[est-ce ?] ？', 'Ce T-shirt, il coûte combien ?'],
      ['staff', '二千円{にせんえん}[2 000 yens] です[c’est] 。', '2 000 yens.', 'happy'],
      ['yuki', 'ちょっと[un peu] 高{たか}い[cher] ですね[n’est-ce pas] 。', 'C’est un peu cher…', 'sweat'],
      ['staff', 'じゃあ[alors] 、 こちら[celui-ci] は[(thème)] どうですか[qu’en pensez-vous ?] ？ 千円{せんえん}[1 000 yens] です[c’est] 。', 'Alors, que pensez-vous de celui-ci ? Il fait 1 000 yens.'],
      ['yuki', 'いいですね[c’est bien] ！ これ[ceci] を[(objet)] ください[donnez-moi] 。', 'Super ! Je prends celui-là.', 'happy'],
    ],
    q: ['Combien coûte le T-shirt que Yuki achète ?', ['1 000 yens', '2 000 yens', '3 000 yens', '500 yens'], 0] },

  { id: 'c5-6', level: 'N5', title: 'Il pleut !', tag: '#météo', bg: 'park',
    cast: [['ken', 95, 'happy'], ['yuki', 215, 'n']],
    lines: [
      ['ken', '今日{きょう}[aujourd’hui] は[(thème)] いい[bon] 天気{てんき}[temps] ですね[n’est-ce pas] 。', 'Il fait beau aujourd’hui, hein.', 'happy'],
      ['yuki', 'そうですね[c’est vrai] 。 あ[ah] 、 でも[mais] … 雨{あめ}[pluie] ！', 'C’est vrai. Ah, mais… il pleut !', 'surprised', { fx: ['rain'], sfx: 'ザーッ' }],
      ['ken', 'かさ[parapluie] 、 ある[tu as] ？', 'Tu as un parapluie ?'],
      ['yuki', 'ない[je n’en ai pas] … 。', 'Non…', 'sad'],
      ['ken', 'じゃあ[alors] 、 いっしょに[ensemble] 帰{かえ}ろう[rentrons] 。', 'Alors, rentrons ensemble.', 'happy'],
    ],
    q: ['Quel temps fait-il à la fin ?', ['Il pleut', 'Il fait beau', 'Il neige', 'Il y a du vent'], 0] },

  { id: 'c5-7', level: 'N5', title: 'Le dîner', tag: '#maison', bg: 'room',
    cast: [['mama', 90, 'happy', 'food'], ['yuki', 215, 'n']],
    lines: [
      ['mama', 'ごはん[repas] です[c’est] よ[!] 。', 'À table !', 'happy'],
      ['yuki', 'わあ[waouh] 、 カレー[curry] ！ いただきます[bon appétit] ！', 'Waouh, du curry ! Bon appétit !', 'happy'],
      ['mama', 'おいしい[bon] ？', 'C’est bon ?'],
      ['yuki', 'うん[oui] 、 とても[très] おいしい[bon] ！ おかわり[encore une assiette] ！', 'Oui, super bon ! Je peux en reprendre ?', 'happy', { fx: ['sparkle'] }],
    ],
    q: ['Qu’est-ce que Yuki mange ?', ['Du curry', 'Des sushis', 'Des ramen', 'Du pain'], 0] },

  { id: 'c5-8', level: 'N5', title: 'Le film du week-end', tag: '#weekend', bg: 'street',
    cast: [['ken', 90, 'n'], ['yuki', 215, 'n']],
    lines: [
      ['ken', '週末{しゅうまつ}[week-end] 、 何{なに}[quoi] を[(objet)] しましたか[as-tu fait ?] ？', 'Qu’est-ce que tu as fait ce week-end ?'],
      ['yuki', '友{とも}だち[ami(e)] と[avec] 映画{えいが}[film] を[(objet)] 見{み}ました[j’ai regardé] 。', 'J’ai vu un film avec une amie.', 'happy'],
      ['ken', 'いいですね[c’est bien] 。 どんな[quel genre de] 映画{えいが}[film] ？', 'Sympa. Quel genre de film ?'],
      ['yuki', 'こわい[effrayant] 映画{えいが}[film] です[c’est] 。 とても[très] こわかった[c’était effrayant] です[(poli)] ！', 'Un film d’horreur. J’ai eu très peur !', 'sweat', { fx: ['gloom'] }],
    ],
    q: ['Avec qui Yuki a-t-elle vu un film ?', ['Avec une amie', 'Avec sa mère', 'Seule', 'Avec Ken'], 0] },

  { id: 'c5-9', level: 'N5', title: 'Les devoirs oubliés', tag: '#école', bg: 'classroom',
    cast: [['sensei', 95, 'n'], ['ken', 215, 'n']],
    lines: [
      ['sensei', 'みなさん[tout le monde] 、 しゅくだい[devoirs] は[(thème)] ？', 'Tout le monde, vos devoirs ?'],
      ['ken', 'あっ[oh !] ！ 家{いえ}[maison] に[à] わすれました[j’ai oublié] 。', 'Oh ! Je les ai oubliés à la maison.', 'surprised', { fx: ['shock'] }],
      ['sensei', 'また[encore] ですか[est-ce ?] ？', 'Encore ?', 'angry'],
      ['ken', 'すみません[pardon] … 。 明日{あした}[demain] 持{も}ってきます[je l’apporterai] 。', 'Pardon… Je les apporte demain.', 'sweat'],
    ],
    q: ['Où sont les devoirs de Ken ?', ['À la maison', 'Dans son sac', 'Chez Yuki', 'À la gare'], 0] },

  { id: 'c5-10', level: 'N5', title: 'Rendez-vous raté', tag: '#téléphone', bg: 'street',
    cast: [['yuki', 150, 'n', 'phone']],
    lines: [
      ['ken', 'もしもし[allô] 、 ゆきちゃん[Yuki] ？ 今{いま}[maintenant] どこ[où] ？', 'Allô, Yuki ? Tu es où ?'],
      ['yuki', '駅{えき}[gare] の[(de)] 前{まえ}[devant] です[c’est] 。', 'Je suis devant la gare.'],
      ['ken', 'ぼく[moi] も[aussi] 駅{えき}[gare] に[à] いる[je suis] よ[!] 。 北口{きたぐち}[sortie nord] ？', 'Moi aussi, je suis à la gare. Sortie nord ?'],
      ['yuki', 'えっ[hein ?] 、 わたし[moi] は[(thème)] 南口{みなみぐち}[sortie sud] ！', 'Hein ? Moi je suis à la sortie sud !', 'surprised', { sfx: 'えっ！' }],
    ],
    q: ['Pourquoi ne se trouvent-ils pas ?', ['Ils attendent à deux sorties différentes', 'Ken est resté chez lui', 'Yuki est en retard', 'Le train est arrêté'], 0] },

  /* ---------------- N4 ---------------- */
  { id: 'c4-1', level: 'N4', title: 'Malade un jour d’examen', tag: '#santé', bg: 'room',
    cast: [['ken', 95, 'sad'], ['mama', 215, 'n']],
    lines: [
      ['mama', 'どうしたの[qu’est-ce qui se passe ?] ？ 顔色{かおいろ}[teint] が[(sujet)] 悪{わる}い[mauvais] よ[!] 。', 'Qu’est-ce qui ne va pas ? Tu as mauvaise mine.'],
      ['ken', '頭{あたま}[tête] が[(sujet)] 痛{いた}くて[avoir mal, et] … 熱{ねつ}[fièvre] も[aussi] ある[il y a] みたい[on dirait] 。', 'J’ai mal à la tête… et on dirait que j’ai de la fièvre.', 'sad'],
      ['mama', '今日{きょう}[aujourd’hui] は[(thème)] 学校{がっこう}[école] を[(objet)] 休{やす}んだ[manquer, se reposer] ほうがいい[il vaut mieux] よ[!] 。', 'Tu ferais mieux de ne pas aller à l’école aujourd’hui.'],
      ['ken', 'でも[mais] 、 テスト[examen] が[(sujet)] ある[il y a] んだ[c’est que] 。', 'Mais j’ai un examen.', 'sweat'],
      ['mama', 'だめ[non, pas question] ！ 寝{ね}なさい[va dormir] 。', 'Pas question ! Au lit.', 'angry', { fx: ['focus'] }],
    ],
    q: ['Pourquoi Ken ne veut-il pas rester à la maison ?', ['Il a un examen', 'Il veut voir Yuki', 'Il s’ennuie', 'Il n’a pas de fièvre'], 0] },

  { id: 'c4-2', level: 'N4', title: 'Les feux d’artifice', tag: '#sortie', bg: 'street',
    cast: [['ken', 90, 'n'], ['yuki', 215, 'n']],
    lines: [
      ['ken', '土曜日{どようび}[samedi] 、 ひま[libre] ？ 花火大会{はなびたいかい}[festival de feux d’artifice] に[à] 行{い}かない[on n’irait pas ?] ？', 'Tu es libre samedi ? On va au festival de feux d’artifice ?'],
      ['yuki', '行{い}きたい[je veux y aller] ！ でも[mais] 、 夕方{ゆうがた}[fin d’après-midi] まで[jusqu’à] バイト[petit boulot] なんだ[c’est que] 。', 'Je veux bien ! Mais je travaille jusqu’en fin d’après-midi.', 'happy'],
      ['ken', 'じゃあ[alors] 、 七時{しちじ}[7 heures] に[à] 駅{えき}[gare] で[à] 会{あ}おう[retrouvons-nous] か[?] 。', 'Alors, on se retrouve à 7 h à la gare ?'],
      ['yuki', 'うん[oui] 、 浴衣{ゆかた}[yukata] を[(objet)] 着{き}て[en portant] 行{い}く[j’irai] ね[!] 。', 'Oui ! J’y vais en yukata.', 'happy', { fx: ['sparkle'] }],
    ],
    q: ['Que fait Yuki samedi avant le festival ?', ['Elle travaille', 'Elle dort', 'Elle étudie', 'Elle fait les courses'], 0] },

  { id: 'c4-3', roles: { staff: 'L’agente de gare' }, level: 'N4', title: 'Le portefeuille oublié', tag: '#objettrouvé', bg: 'station',
    cast: [['yuki', 90, 'sweat'], ['staff', 215, 'n']],
    lines: [
      ['yuki', 'すみません[excusez-moi] 、 電車{でんしゃ}[train] の[(de)] 中{なか}[intérieur] に[dans] さいふ[portefeuille] を[(objet)] 忘{わす}れてしまいました[j’ai oublié (hélas)] 。', 'Excusez-moi, j’ai oublié mon portefeuille dans le train.', 'sweat'],
      ['staff', 'どんな[quel genre de] さいふ[portefeuille] ですか[est-ce ?] ？', 'Comment est-il ?'],
      ['yuki', '赤{あか}くて[rouge et] 、 小{ちい}さい[petit] さいふ[portefeuille] です[c’est] 。 ねこ[chat] の[(de)] 絵{え}[dessin] が[(sujet)] あります[il y a] 。', 'Il est rouge et petit. Il y a un chat dessiné dessus.'],
      ['staff', '少々{しょうしょう}[un instant] お待{ま}ちください[veuillez patienter] 。 … これ[ceci] ですか[est-ce ?] ？', 'Un instant, s’il vous plaît… C’est celui-ci ?'],
      ['yuki', 'それ[ça] です[c’est] ！ よかった[ouf, tant mieux] ！', 'C’est lui ! Ouf !', 'happy', { fx: ['sparkle'] }],
    ],
    q: ['Comment est le portefeuille ?', ['Rouge, petit, avec un chat dessiné', 'Noir et grand', 'Rouge avec une fleur', 'Bleu et petit'], 0] },

  { id: 'c4-4', level: 'N4', title: 'Encore en retard', tag: '#école', bg: 'classroom',
    cast: [['sensei', 95, 'angry'], ['ken', 215, 'sweat']],
    lines: [
      ['sensei', 'ケンさん[Ken] 、 また[encore] 遅刻{ちこく}[retard] ですか[est-ce ?] ？', 'Ken, encore en retard ?', 'angry'],
      ['ken', 'すみません[pardon] 。 電車{でんしゃ}[train] が[(sujet)] 止{と}まっていた[était arrêté] んです[c’est que] 。', 'Pardon. Le train était arrêté.', 'sweat'],
      ['sensei', '本当{ほんとう}[vrai] ですか[est-ce ?] ？', 'C’est vrai ?'],
      ['ken', '本当{ほんとう}[vrai] です[c’est] ！ 証明書{しょうめいしょ}[attestation] も[aussi] もらいました[j’ai reçu] 。', 'C’est vrai ! J’ai même une attestation.', 'n', { sfx: 'ほら！' }],
      ['sensei', 'そうですか[ah bon] 。 じゃあ[alors] 、 席{せき}[place] に[à] 着{つ}いてください[asseyez-vous] 。', 'Bon. Alors va t’asseoir.', 'n'],
    ],
    q: ['Pourquoi Ken était-il en retard ?', ['Le train était arrêté', 'Il s’est réveillé trop tard', 'Il a oublié son sac', 'Il était malade'], 0] },

  { id: 'c4-5', level: 'N4', title: 'Joyeux anniversaire', tag: '#cadeau', bg: 'room',
    cast: [['ken', 90, 'happy', 'bouquet'], ['yuki', 215, 'n']],
    lines: [
      ['ken', 'ゆき[Yuki] 、 誕生日{たんじょうび}[anniversaire] おめでとう[félicitations] ！', 'Yuki, joyeux anniversaire !', 'happy'],
      ['yuki', 'わあ[waouh] 、 きれいな[joli] 花{はな}[fleur] ！ 覚{おぼ}えていてくれた[tu t’en es souvenu (pour moi)] の[(question)] ？', 'Waouh, quelles belles fleurs ! Tu t’en es souvenu ?', 'surprised'],
      ['ken', 'もちろん[bien sûr] 。 それから[et puis] 、 ケーキ[gâteau] も[aussi] 予約{よやく}した[j’ai réservé] よ[!] 。', 'Bien sûr. Et j’ai aussi réservé un gâteau.', 'happy'],
      ['yuki', 'ありがとう[merci] ！ 本当{ほんとう}に[vraiment] うれしい[je suis heureuse] ！', 'Merci ! Ça me fait vraiment plaisir !', 'blush', { fx: ['flowers'] }],
    ],
    q: ['Qu’a fait Ken en plus des fleurs ?', ['Il a réservé un gâteau', 'Il a adopté un chat', 'Il a cuisiné un repas', 'Il a écrit une lettre'], 0] },

  { id: 'c4-6', roles: { staff: 'La passante' }, level: 'N4', title: 'Demander son chemin', tag: '#direction', bg: 'street',
    cast: [['staff', 90, 'n'], ['ken', 215, 'n']],
    lines: [
      ['ken', 'すみません[excusez-moi] 、 郵便局{ゆうびんきょく}[bureau de poste] は[(thème)] どこ[où] ですか[est-ce ?] ？', 'Excusez-moi, où est la poste ?'],
      ['staff', 'この[ce …-ci] 道{みち}[rue] を[(le long de)] まっすぐ[tout droit] 行{い}って[allez et] 、 二{ふた}つ目{め}[deuxième] の[(de)] 信号{しんごう}[feu] を[(objet)] 右{みぎ}[droite] に[à] 曲{ま}がってください[tournez] 。', 'Allez tout droit dans cette rue, puis tournez à droite au deuxième feu.'],
      ['ken', '二{ふた}つ目{め}[deuxième] の[(de)] 信号{しんごう}[feu] を[(objet)] 右{みぎ}[droite] ですね[c’est bien ça ?] ？', 'Au deuxième feu à droite, c’est ça ?'],
      ['staff', 'はい[oui] 。 銀行{ぎんこう}[banque] の[(de)] となり[à côté] です[c’est] 。', 'Oui. C’est à côté de la banque.', 'happy'],
    ],
    q: ['Où se trouve la poste ?', ['À droite au 2e feu, à côté de la banque', 'À gauche au 1er feu', 'Devant la gare', 'En face de l’école'], 0] },

  /* ---------------- N3 ---------------- */
  { id: 'c3-1', roles: { staff: 'La gérante' }, level: 'N3', title: 'Les horaires du petit boulot', tag: '#travail', bg: 'cafe',
    cast: [['staff', 90, 'n'], ['ken', 215, 'n']],
    lines: [
      ['staff', '来週{らいしゅう}[semaine prochaine] から[à partir de] 、 夜{よる}[soir] の[(de)] シフト[créneau de travail] に[dans] 入{はい}れる[pourrais-tu entrer] ？', 'À partir de la semaine prochaine, tu pourrais faire les soirs ?'],
      ['ken', 'うーん[hmm] 、 夜{よる}[soir] は[(thème)] 授業{じゅぎょう}[cours] が[(sujet)] ある[il y a] ので[comme] 、 ちょっと[c’est un peu (difficile)] … 。', 'Hmm, le soir j’ai cours, donc c’est un peu compliqué…', 'think'],
      ['staff', 'そっか[je vois] 。 じゃあ[alors] 、 週末{しゅうまつ}[week-end] だけ[seulement] でも[même] いい[ça va] よ[!] 。', 'Je vois. Alors juste le week-end, ça ira aussi.'],
      ['ken', '週末{しゅうまつ}[week-end] なら[si c’est] 大丈夫{だいじょうぶ}[pas de problème] です[c’est] 。', 'Le week-end, pas de problème.', 'happy'],
    ],
    q: ['Pourquoi Ken ne peut-il pas travailler le soir ?', ['Il a des cours', 'Il garde un chat', 'Il est malade', 'Il habite trop loin'], 0] },

  { id: 'c3-2', level: 'N3', title: 'Vivre seule', tag: '#famille', bg: 'room',
    cast: [['yuki', 90, 'n'], ['mama', 215, 'n']],
    lines: [
      ['yuki', 'お母{かあ}さん[maman] 、 実{じつ}は[à vrai dire] 、 一人暮{ひとりぐ}らし[vivre seul(e)] を[(objet)] しようと思{おも}ってる[je pense le faire] んだ[c’est que] 。', 'Maman, à vrai dire, je pense vivre seule.'],
      ['mama', 'えっ[hein ?] 、 急{きゅう}に[tout à coup] どうして[pourquoi] ？', 'Hein ? Pourquoi, tout d’un coup ?', 'surprised'],
      ['yuki', '大学{だいがく}[université] まで[jusqu’à] 二時間{にじかん}[deux heures] も[(autant que)] かかる[ça prend] から[parce que] 。', 'Parce qu’il me faut deux heures pour aller à la fac.'],
      ['mama', 'そうねえ[c’est vrai…] … 。 さびしくなる[ça va me manquer] けど[mais] 、 応援{おうえん}する[je te soutiens] わ[(doux)] 。', 'C’est vrai… Tu vas me manquer, mais je te soutiens.', 'happy', { fx: ['flowers'] }],
    ],
    q: ['Pourquoi Yuki veut-elle vivre seule ?', ['L’université est à deux heures de chez elle', 'Elle s’est disputée avec sa mère', 'Elle a trouvé un travail', 'Elle veut adopter un chat'], 0] },

  { id: 'c3-3', level: 'N3', title: 'La rumeur', tag: '#potins', bg: 'classroom',
    cast: [['yuki', 90, 'happy'], ['ken', 215, 'n']],
    lines: [
      ['yuki', 'ねえ[dis] 、 聞{き}いた[tu as entendu ?] ？ 田中先生{たなかせんせい}[professeur Tanaka] 、 来月{らいげつ}[le mois prochain] 結婚{けっこん}する[se marier] らしい[il paraît] よ[!] 。', 'Dis, tu sais quoi ? Il paraît que M. Tanaka se marie le mois prochain !', 'happy'],
      ['ken', 'うそ[sans blague] ！ 誰{だれ}[qui] から[de la part de] 聞{き}いた[as-tu entendu] の[(question)] ？', 'Sans blague ! Qui t’a dit ça ?', 'surprised', { sfx: 'えーっ！' }],
      ['yuki', 'となり[voisin(e)] の[(de)] クラス[classe] の[(de)] 子{こ}[fille, enfant] が[(sujet)] 言{い}ってた[disait] 。', 'Une fille de la classe d’à côté.'],
      ['ken', 'でも[mais] 、 うわさ[rumeur] だから[comme c’est] 、 本当{ほんとう}か[si c’est vrai] どうか[ou non] わからない[on ne sait pas] よ[!] 。', 'Mais c’est une rumeur : on ne sait pas si c’est vrai.', 'think'],
    ],
    q: ['D’où vient l’information ?', ['D’une élève d’une autre classe', 'Du professeur lui-même', 'D’un journal', 'De la mère de Yuki'], 0] },

  { id: 'c3-4', roles: { staff: 'La serveuse' }, level: 'N3', title: 'Erreur de commande', tag: '#restaurant', bg: 'cafe',
    cast: [['ken', 90, 'sweat', 'food'], ['staff', 215, 'n']],
    lines: [
      ['ken', 'すみません[excusez-moi] 。 注文{ちゅうもん}した[j’ai commandé] の[ce que] と[avec, par rapport à] 違{ちが}う[différent] 料理{りょうり}[plat] が[(sujet)] 来{き}た[est arrivé] んですが[mais…] 。', 'Excusez-moi, ce n’est pas le plat que j’ai commandé…', 'sweat'],
      ['staff', '大変{たいへん}[vraiment] 申{もう}し訳{わけ}ございません[je suis désolé (très poli)] ！ すぐに[tout de suite] お取{と}り替{か}えします[je vous le change] 。', 'Toutes mes excuses ! Je vous le change tout de suite.', 'sweat', { fx: ['shock'] }],
      ['ken', 'あ[ah] 、 でも[mais] 、 これ[ceci] も[aussi] おいしそう[a l’air bon] なので[comme] 、 このままで[tel quel] いいです[ça ira] 。', 'Ah, mais celui-ci a l’air bon aussi, je le garde.', 'happy'],
      ['staff', 'よろしいんですか[vous êtes sûr ?] ？ では[alors] 、 デザート[dessert] を[(objet)] サービスします[je vous offre] ね[!] 。', 'Vous êtes sûr ? Alors je vous offre le dessert.', 'happy', { fx: ['sparkle'] }],
    ],
    q: ['Que décide Ken ?', ['Il garde le plat qu’on lui a servi', 'Il part sans payer', 'Il commande autre chose', 'Il se met en colère'], 0] },

  /* ---------------- N2 ---------------- */
  { id: 'c2-1', roles: { sensei: 'Le chef de service' }, level: 'N2', title: 'Le dossier en retard', tag: '#bureau', bg: 'classroom',
    cast: [['sensei', 95, 'n'], ['ken', 215, 'n']],
    lines: [
      ['sensei', '例{れい}の[en question] 資料{しりょう}[document] 、 もう[déjà] できた[c’est prêt ?] ？', 'Le document dont on a parlé, il est prêt ?'],
      ['ken', '申{もう}し訳{わけ}ありません[je suis désolé] 。 まだ[encore] 半分{はんぶん}[moitié] ほど[environ] しか[seulement] 終{お}わっていなくて[n’est terminé, et…] … 。', 'Je suis désolé. Je n’en ai fait qu’à peu près la moitié…', 'sweat'],
      ['sensei', '会議{かいぎ}[réunion] は[(thème)] 明日{あした}[demain] の[(de)] 朝{あさ}[matin] だから[puisque c’est] 、 今日中{きょうじゅう}に[d’ici la fin de la journée] 頼{たの}む[je compte sur toi] よ[!] 。', 'La réunion est demain matin, alors je compte sur toi pour finir aujourd’hui.', 'angry'],
      ['ken', 'かしこまりました[entendu (très poli)] 。 終{お}わり次第{しだい}[dès que c’est fini] 、 メール[mail] で[par] お送{おく}りします[je vous l’envoie] 。', 'Entendu. Je vous l’envoie par mail dès que c’est fini.'],
    ],
    q: ['Quand Ken doit-il terminer le document ?', ['Aujourd’hui même', 'Demain matin', 'La semaine prochaine', 'Pendant la réunion'], 0] },

  { id: 'c2-2', level: 'N2', title: 'Trop de smartphone', tag: '#débat', bg: 'cafe',
    cast: [['yuki', 90, 'think', 'phone'], ['ken', 215, 'n', 'cup']],
    lines: [
      ['yuki', '最近{さいきん}[ces derniers temps] 、 スマホ[smartphone] ばかり[ne faire que] 見{み}ている[regarder] 気{き}がする[j’ai l’impression] 。', 'Ces temps-ci, j’ai l’impression de ne faire que regarder mon téléphone.', 'think'],
      ['ken', 'わかる[je comprends] 。 便利{べんり}な[pratique] 反面{はんめん}[mais en revanche] 、 時間{じかん}[temps] を[(objet)] 無駄{むだ}にしがち[on a tendance à gaspiller] だよね[hein] 。', 'Je comprends. C’est pratique, mais on a tendance à perdre son temps.'],
      ['yuki', 'だから[c’est pourquoi] 、 寝{ね}る[dormir] 前{まえ}[avant] は[(thème)] 使{つか}わない[ne pas utiliser] ことにした[j’ai décidé de] の[(explication)] 。', 'Du coup, j’ai décidé de ne plus l’utiliser avant de dormir.', 'happy'],
      ['ken', 'いい[bon] 考{かんが}え[idée] だね[c’est, hein] 。 ぼく[moi] も[aussi] 見習{みなら}おう[suivons l’exemple] かな[peut-être] 。', 'Bonne idée. Je vais peut-être faire pareil.', 'happy'],
    ],
    q: ['Qu’a décidé Yuki ?', ['Ne plus utiliser son téléphone avant de dormir', 'Acheter un nouveau téléphone', 'Supprimer ses réseaux sociaux', 'Se lever plus tôt'], 0] },

  /* ---------------- N1 ---------------- */
  { id: 'c1-1', roles: { staff: 'La présentatrice' }, level: 'N1', title: 'Flash info : séisme', tag: '#actualités', bg: 'night',
    cast: [['staff', 150, 'n']],
    lines: [
      ['staff', '本日{ほんじつ}[aujourd’hui (soutenu)] 未明{みめい}[avant l’aube] 、 関東地方{かんとうちほう}[région du Kantō] で[dans] 震度{しんど}[intensité sismique] 四{よん}[4] の[(de)] 地震{じしん}[séisme] が[(sujet)] 観測{かんそく}されました[a été enregistré] 。', 'Aujourd’hui, avant l’aube, un séisme d’intensité 4 a été enregistré dans la région du Kantō.'],
      ['staff', 'この[ce] 地震{じしん}[séisme] による[causé par] 津波{つなみ}[tsunami] の[(de)] 心配{しんぱい}[risque, inquiétude] は[(thème)] ありません[il n’y a pas] 。', 'Ce séisme ne présente aucun risque de tsunami.'],
      ['staff', 'ただし[toutefois] 、 今後{こんご}[désormais] 一週間程度{いっしゅうかんていど}[environ une semaine] は[(thème)] 、 同程度{どうていど}[même ampleur] の[(de)] 揺{ゆ}れ[secousse] に[à] 注意{ちゅうい}してください[faites attention] 。', 'Toutefois, restez attentifs à des secousses d’ampleur similaire pendant environ une semaine.', 'n', { fx: ['dim'] }],
    ],
    q: ['Que conseille la présentatrice ?', ['Rester vigilant face à des secousses similaires pendant une semaine', 'Évacuer à cause d’un tsunami', 'Ne plus prendre le train', 'Rien : tout est terminé'], 0] },

  { id: 'c1-2', level: 'N1', title: 'L’effort et la réussite', tag: '#réflexion', bg: 'park',
    cast: [['sensei', 95, 'think'], ['yuki', 215, 'n']],
    lines: [
      ['yuki', '先生{せんせい}[professeur] 、 努力{どりょく}[effort] すれば[si on fait] 必{かなら}ず[forcément] 報{むく}われる[être récompensé] んでしょうか[est-ce que… ?] ？', 'Professeur, est-ce que l’effort est toujours récompensé ?'],
      ['sensei', '必{かなら}ずしも[pas forcément] そうとは限{かぎ}らない[ce n’est pas toujours le cas] 。', 'Pas nécessairement.', 'think'],
      ['sensei', 'だが[cependant] 、 努力{どりょく}[effort] なくして[sans] 成功{せいこう}[réussite] は[(thème)] あり得{え}ない[est impossible] 。', 'Mais sans effort, aucune réussite n’est possible.'],
      ['yuki', 'つまり[autrement dit] 、 結果{けっか}[résultat] に[(à)] かかわらず[indépendamment de] 、 続{つづ}ける[continuer] こと[le fait de] 自体{じたい}[en soi] に[dans] 意味{いみ}[sens] が[(sujet)] ある[il y a] 、 という[c’est-à-dire] ことですね[c’est ça ?] ？', 'Autrement dit, quel que soit le résultat, persévérer a du sens en soi, c’est ça ?', 'happy', { fx: ['sparkle'] }],
    ],
    q: ['Que pense le professeur ?', ['Sans effort pas de réussite, mais l’effort ne garantit rien', 'L’effort est toujours récompensé', 'La chance compte plus que l’effort', 'Il vaut mieux abandonner'], 0] },
];
CLIPS.forEach((c) => { c.lines.forEach((l) => { l.toks = clipTokens(l[1]); }); });

/* 'お願{ねが}いします[s’il vous plaît]' → [{ s: 'お願{ねが}いします', g: 's’il vous plaît' }, …] */
function clipTokens(str) {
  const out = [];
  const re = /([^\s[]+)(?:\[([^\]]*)\])?/g;
  let m;
  while ((m = re.exec(str))) out.push({ s: m[1], g: m[2] || '' });
  return out;
}
