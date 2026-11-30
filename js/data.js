'use strict';

/* ---------- Kana ---------- */
const KANA_GROUPS = [
  { id: 'a', section: 'base', chars: [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']] },
  { id: 'k', section: 'base', chars: [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']] },
  { id: 's', section: 'base', chars: [['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']] },
  { id: 't', section: 'base', chars: [['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']] },
  { id: 'n', section: 'base', chars: [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']] },
  { id: 'h', section: 'base', chars: [['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']] },
  { id: 'm', section: 'base', chars: [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']] },
  { id: 'y', section: 'base', chars: [['や','ya'],null,['ゆ','yu'],null,['よ','yo']] },
  { id: 'r', section: 'base', chars: [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']] },
  { id: 'w', section: 'base', chars: [['わ','wa'],null,null,null,['を','wo']] },
  { id: 'nn', section: 'base', chars: [['ん','n'],null,null,null,null] },

  { id: 'g', section: 'dakuten', chars: [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']] },
  { id: 'z', section: 'dakuten', chars: [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']] },
  { id: 'd', section: 'dakuten', chars: [['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']] },
  { id: 'b', section: 'dakuten', chars: [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']] },
  { id: 'p', section: 'dakuten', chars: [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']] },

  { id: 'ky', section: 'yoon', chars: [['きゃ','kya'],['きゅ','kyu'],['きょ','kyo']] },
  { id: 'sh', section: 'yoon', chars: [['しゃ','sha'],['しゅ','shu'],['しょ','sho']] },
  { id: 'ch', section: 'yoon', chars: [['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho']] },
  { id: 'ny', section: 'yoon', chars: [['にゃ','nya'],['にゅ','nyu'],['にょ','nyo']] },
  { id: 'hy', section: 'yoon', chars: [['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo']] },
  { id: 'my', section: 'yoon', chars: [['みゃ','mya'],['みゅ','myu'],['みょ','myo']] },
  { id: 'ry', section: 'yoon', chars: [['りゃ','rya'],['りゅ','ryu'],['りょ','ryo']] },
  { id: 'gy', section: 'yoon', chars: [['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo']] },
  { id: 'j',  section: 'yoon', chars: [['じゃ','ja'],['じゅ','ju'],['じょ','jo']] },
  { id: 'by', section: 'yoon', chars: [['びゃ','bya'],['びゅ','byu'],['びょ','byo']] },
  { id: 'py', section: 'yoon', chars: [['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo']] },
];

const KANA_SECTIONS = [
  { id: 'base', title: 'Base (gojūon)', desc: 'Les 46 sons fondamentaux. Commence ici.' },
  { id: 'dakuten', title: 'Dakuten & handakuten', desc: 'Les petits traits ゛ et le rond ゜ changent la consonne : か ka → が ga, は ha → ば ba / ぱ pa.' },
  { id: 'yoon', title: 'Combinaisons (yōon)', desc: 'Une syllabe en « i » + un petit ゃ ゅ ょ : き + ゃ = きゃ kya.' },
];

/* Romanisations alternatives acceptées dans les quiz */
const ROMAJI_ALT = {
  shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi', 'di'], zu: ['du'], wo: ['o'], n: ['nn'],
  sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'],
  ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'],
};

/* ---------- Vocabulaire ---------- */
const VOCAB_CATEGORIES = [
  { id: 'base', title: 'Salutations', icon: '挨', words: [
    ['こんにちは', 'こんにちは', 'konnichiwa', 'bonjour'],
    ['おはようございます', 'おはようございます', 'ohayō gozaimasu', 'bonjour (le matin)'],
    ['こんばんは', 'こんばんは', 'konbanwa', 'bonsoir'],
    ['ありがとう', 'ありがとう', 'arigatō', 'merci'],
    ['すみません', 'すみません', 'sumimasen', 'excusez-moi / pardon'],
    ['はい', 'はい', 'hai', 'oui'],
    ['いいえ', 'いいえ', 'iie', 'non'],
    ['さようなら', 'さようなら', 'sayōnara', 'au revoir'],
    ['おやすみなさい', 'おやすみなさい', 'oyasuminasai', 'bonne nuit'],
    ['いただきます', 'いただきます', 'itadakimasu', 'bon appétit (avant de manger)'],
  ]},
  { id: 'nombres', title: 'Nombres', icon: '数', words: [
    ['一', 'いち', 'ichi', 'un'],
    ['二', 'に', 'ni', 'deux'],
    ['三', 'さん', 'san', 'trois'],
    ['四', 'よん', 'yon', 'quatre'],
    ['五', 'ご', 'go', 'cinq'],
    ['六', 'ろく', 'roku', 'six'],
    ['七', 'なな', 'nana', 'sept'],
    ['八', 'はち', 'hachi', 'huit'],
    ['九', 'きゅう', 'kyū', 'neuf'],
    ['十', 'じゅう', 'jū', 'dix'],
    ['百', 'ひゃく', 'hyaku', 'cent'],
    ['千', 'せん', 'sen', 'mille'],
  ]},
  { id: 'famille', title: 'Personnes', icon: '人', words: [
    ['私', 'わたし', 'watashi', 'je / moi'],
    ['家族', 'かぞく', 'kazoku', 'famille'],
    ['父', 'ちち', 'chichi', '(mon) père'],
    ['母', 'はは', 'haha', '(ma) mère'],
    ['兄', 'あに', 'ani', '(mon) grand frère'],
    ['姉', 'あね', 'ane', '(ma) grande sœur'],
    ['弟', 'おとうと', 'otōto', '(mon) petit frère'],
    ['妹', 'いもうと', 'imōto', '(ma) petite sœur'],
    ['友達', 'ともだち', 'tomodachi', 'ami(e)'],
    ['子供', 'こども', 'kodomo', 'enfant'],
    ['先生', 'せんせい', 'sensei', 'professeur'],
    ['学生', 'がくせい', 'gakusei', 'étudiant(e)'],
  ]},
  { id: 'nourriture', title: 'Nourriture', icon: '食', words: [
    ['水', 'みず', 'mizu', 'eau'],
    ['お茶', 'おちゃ', 'ocha', 'thé'],
    ['ご飯', 'ごはん', 'gohan', 'riz cuit / repas'],
    ['魚', 'さかな', 'sakana', 'poisson'],
    ['肉', 'にく', 'niku', 'viande'],
    ['野菜', 'やさい', 'yasai', 'légumes'],
    ['卵', 'たまご', 'tamago', 'œuf'],
    ['パン', 'パン', 'pan', 'pain'],
    ['果物', 'くだもの', 'kudamono', 'fruit'],
    ['寿司', 'すし', 'sushi', 'sushi'],
    ['コーヒー', 'コーヒー', 'kōhī', 'café'],
    ['お酒', 'おさけ', 'osake', 'alcool / saké'],
  ]},
  { id: 'temps', title: 'Le temps', icon: '時', words: [
    ['今日', 'きょう', 'kyō', "aujourd'hui"],
    ['明日', 'あした', 'ashita', 'demain'],
    ['昨日', 'きのう', 'kinō', 'hier'],
    ['今', 'いま', 'ima', 'maintenant'],
    ['朝', 'あさ', 'asa', 'matin'],
    ['昼', 'ひる', 'hiru', 'midi / journée'],
    ['夜', 'よる', 'yoru', 'soir / nuit'],
    ['毎日', 'まいにち', 'mainichi', 'tous les jours'],
    ['時間', 'じかん', 'jikan', 'temps (durée)'],
    ['週末', 'しゅうまつ', 'shūmatsu', 'week-end'],
  ]},
  { id: 'lieux', title: 'Lieux', icon: '所', words: [
    ['駅', 'えき', 'eki', 'gare'],
    ['学校', 'がっこう', 'gakkō', 'école'],
    ['家', 'いえ', 'ie', 'maison'],
    ['店', 'みせ', 'mise', 'magasin'],
    ['病院', 'びょういん', 'byōin', 'hôpital'],
    ['トイレ', 'トイレ', 'toire', 'toilettes'],
    ['日本', 'にほん', 'nihon', 'Japon'],
    ['会社', 'かいしゃ', 'kaisha', 'entreprise'],
    ['銀行', 'ぎんこう', 'ginkō', 'banque'],
    ['ホテル', 'ホテル', 'hoteru', 'hôtel'],
    ['コンビニ', 'コンビニ', 'konbini', 'supérette (ouverte 24h/24)'],
  ]},
  { id: 'verbes', title: 'Verbes', icon: '動', words: [
    ['食べる', 'たべる', 'taberu', 'manger'],
    ['飲む', 'のむ', 'nomu', 'boire'],
    ['行く', 'いく', 'iku', 'aller'],
    ['来る', 'くる', 'kuru', 'venir'],
    ['見る', 'みる', 'miru', 'voir / regarder'],
    ['する', 'する', 'suru', 'faire'],
    ['話す', 'はなす', 'hanasu', 'parler'],
    ['分かる', 'わかる', 'wakaru', 'comprendre'],
    ['買う', 'かう', 'kau', 'acheter'],
    ['読む', 'よむ', 'yomu', 'lire'],
    ['書く', 'かく', 'kaku', 'écrire'],
    ['寝る', 'ねる', 'neru', 'dormir / se coucher'],
  ]},
  { id: 'adjectifs', title: 'Adjectifs', icon: '形', words: [
    ['大きい', 'おおきい', 'ōkii', 'grand'],
    ['小さい', 'ちいさい', 'chiisai', 'petit'],
    ['高い', 'たかい', 'takai', 'cher / haut'],
    ['安い', 'やすい', 'yasui', 'bon marché'],
    ['新しい', 'あたらしい', 'atarashii', 'nouveau'],
    ['古い', 'ふるい', 'furui', 'vieux (objet)'],
    ['美味しい', 'おいしい', 'oishii', 'délicieux'],
    ['暑い', 'あつい', 'atsui', 'chaud (météo)'],
    ['寒い', 'さむい', 'samui', 'froid (météo)'],
    ['好き', 'すき', 'suki', 'aimé, que l\'on aime'],
    ['綺麗', 'きれい', 'kirei', 'beau / propre'],
    ['静か', 'しずか', 'shizuka', 'calme'],
  ]},
  { id: 'couleurs', title: 'Couleurs', icon: '色', words: [
    ['赤', 'あか', 'aka', 'rouge'],
    ['青', 'あお', 'ao', 'bleu'],
    ['白', 'しろ', 'shiro', 'blanc'],
    ['黒', 'くろ', 'kuro', 'noir'],
    ['黄色', 'きいろ', 'kiiro', 'jaune'],
    ['緑', 'みどり', 'midori', 'vert'],
  ]},
];

/* ---------- Kanji (JLPT N5) ---------- */
const KANJI = [
  { k: '日', on: 'ニチ・ジツ', kun: 'ひ・か', fr: 'jour, soleil', ex: [['日本', 'にほん', 'Japon'], ['毎日', 'まいにち', 'tous les jours']] },
  { k: '月', on: 'ゲツ・ガツ', kun: 'つき', fr: 'lune, mois', ex: [['月曜日', 'げつようび', 'lundi'], ['一月', 'いちがつ', 'janvier']] },
  { k: '火', on: 'カ', kun: 'ひ', fr: 'feu', ex: [['火曜日', 'かようび', 'mardi']] },
  { k: '水', on: 'スイ', kun: 'みず', fr: 'eau', ex: [['水', 'みず', 'eau'], ['水曜日', 'すいようび', 'mercredi']] },
  { k: '木', on: 'モク・ボク', kun: 'き', fr: 'arbre, bois', ex: [['木', 'き', 'arbre'], ['木曜日', 'もくようび', 'jeudi']] },
  { k: '金', on: 'キン', kun: 'かね', fr: 'or, argent', ex: [['お金', 'おかね', 'argent'], ['金曜日', 'きんようび', 'vendredi']] },
  { k: '土', on: 'ド', kun: 'つち', fr: 'terre', ex: [['土曜日', 'どようび', 'samedi']] },
  { k: '人', on: 'ジン・ニン', kun: 'ひと', fr: 'personne', ex: [['日本人', 'にほんじん', 'Japonais(e)'], ['三人', 'さんにん', 'trois personnes']] },
  { k: '山', on: 'サン', kun: 'やま', fr: 'montagne', ex: [['富士山', 'ふじさん', 'mont Fuji']] },
  { k: '川', on: 'セン', kun: 'かわ', fr: 'rivière', ex: [['川', 'かわ', 'rivière']] },
  { k: '口', on: 'コウ', kun: 'くち', fr: 'bouche', ex: [['出口', 'でぐち', 'sortie'], ['入口', 'いりぐち', 'entrée']] },
  { k: '目', on: 'モク', kun: 'め', fr: 'œil', ex: [['目', 'め', 'œil']] },
  { k: '手', on: 'シュ', kun: 'て', fr: 'main', ex: [['手', 'て', 'main'], ['上手', 'じょうず', 'doué']] },
  { k: '大', on: 'ダイ・タイ', kun: 'おお(きい)', fr: 'grand', ex: [['大きい', 'おおきい', 'grand'], ['大学', 'だいがく', 'université']] },
  { k: '小', on: 'ショウ', kun: 'ちい(さい)', fr: 'petit', ex: [['小さい', 'ちいさい', 'petit']] },
  { k: '中', on: 'チュウ', kun: 'なか', fr: 'milieu, intérieur', ex: [['中国', 'ちゅうごく', 'Chine'], ['中', 'なか', "l'intérieur"]] },
  { k: '上', on: 'ジョウ', kun: 'うえ', fr: 'dessus, haut', ex: [['上', 'うえ', 'au-dessus']] },
  { k: '下', on: 'カ・ゲ', kun: 'した', fr: 'dessous, bas', ex: [['下', 'した', 'en dessous'], ['地下鉄', 'ちかてつ', 'métro']] },
  { k: '本', on: 'ホン', kun: 'もと', fr: 'livre, origine', ex: [['本', 'ほん', 'livre'], ['日本', 'にほん', 'Japon']] },
  { k: '学', on: 'ガク', kun: 'まな(ぶ)', fr: 'étudier', ex: [['学生', 'がくせい', 'étudiant'], ['学校', 'がっこう', 'école']] },
  { k: '生', on: 'セイ', kun: 'い(きる)', fr: 'vie, naître', ex: [['先生', 'せんせい', 'professeur']] },
  { k: '先', on: 'セン', kun: 'さき', fr: 'avant, précédent', ex: [['先週', 'せんしゅう', 'la semaine dernière']] },
  { k: '年', on: 'ネン', kun: 'とし', fr: 'année', ex: [['今年', 'ことし', 'cette année'], ['毎年', 'まいとし', 'chaque année']] },
  { k: '時', on: 'ジ', kun: 'とき', fr: 'temps, heure', ex: [['時間', 'じかん', 'temps'], ['三時', 'さんじ', '3 heures']] },
  { k: '何', on: 'カ', kun: 'なに・なん', fr: 'quoi', ex: [['何', 'なに', 'quoi'], ['何時', 'なんじ', 'quelle heure']] },
  { k: '円', on: 'エン', kun: 'まる(い)', fr: 'yen, cercle', ex: [['百円', 'ひゃくえん', '100 yens']] },
  { k: '男', on: 'ダン', kun: 'おとこ', fr: 'homme', ex: [['男の人', 'おとこのひと', 'un homme']] },
  { k: '女', on: 'ジョ', kun: 'おんな', fr: 'femme', ex: [['女の人', 'おんなのひと', 'une femme']] },
  { k: '子', on: 'シ', kun: 'こ', fr: 'enfant', ex: [['子供', 'こども', 'enfant']] },
  { k: '食', on: 'ショク', kun: 'た(べる)', fr: 'manger', ex: [['食べる', 'たべる', 'manger'], ['食事', 'しょくじ', 'repas']] },
  { k: '飲', on: 'イン', kun: 'の(む)', fr: 'boire', ex: [['飲む', 'のむ', 'boire'], ['飲み物', 'のみもの', 'boisson']] },
  { k: '行', on: 'コウ', kun: 'い(く)', fr: 'aller', ex: [['行く', 'いく', 'aller'], ['銀行', 'ぎんこう', 'banque']] },
  { k: '見', on: 'ケン', kun: 'み(る)', fr: 'voir', ex: [['見る', 'みる', 'voir']] },
  { k: '話', on: 'ワ', kun: 'はな(す)', fr: 'parler', ex: [['話す', 'はなす', 'parler'], ['電話', 'でんわ', 'téléphone']] },
  { k: '読', on: 'ドク', kun: 'よ(む)', fr: 'lire', ex: [['読む', 'よむ', 'lire']] },
  { k: '書', on: 'ショ', kun: 'か(く)', fr: 'écrire', ex: [['書く', 'かく', 'écrire'], ['辞書', 'じしょ', 'dictionnaire']] },
  { k: '名', on: 'メイ', kun: 'な', fr: 'nom', ex: [['名前', 'なまえ', 'nom']] },
  { k: '天', on: 'テン', kun: 'あめ', fr: 'ciel', ex: [['天気', 'てんき', 'météo']] },
  { k: '気', on: 'キ', kun: '—', fr: 'esprit, énergie', ex: [['元気', 'げんき', 'en forme'], ['天気', 'てんき', 'météo']] },
  { k: '雨', on: 'ウ', kun: 'あめ', fr: 'pluie', ex: [['雨', 'あめ', 'pluie']] },
  { k: '国', on: 'コク', kun: 'くに', fr: 'pays', ex: [['外国', 'がいこく', "pays étranger"]] },
  { k: '東', on: 'トウ', kun: 'ひがし', fr: 'est', ex: [['東京', 'とうきょう', 'Tokyo']] },
  { k: '西', on: 'セイ・サイ', kun: 'にし', fr: 'ouest', ex: [['西口', 'にしぐち', 'sortie ouest']] },
  { k: '南', on: 'ナン', kun: 'みなみ', fr: 'sud', ex: [['南', 'みなみ', 'sud']] },
  { k: '北', on: 'ホク', kun: 'きた', fr: 'nord', ex: [['北海道', 'ほっかいどう', 'Hokkaidō']] },
  { k: '白', on: 'ハク', kun: 'しろ', fr: 'blanc', ex: [['白い', 'しろい', 'blanc']] },
  { k: '万', on: 'マン', kun: '—', fr: 'dix mille', ex: [['一万円', 'いちまんえん', '10 000 yens']] },
  { k: '千', on: 'セン', kun: 'ち', fr: 'mille', ex: [['三千', 'さんぜん', '3 000']] },
];

/* ---------- Grammaire ---------- */
/* ex : [japonais, romaji, français] — quiz : [question, [options], index de la bonne réponse] */
const LESSONS = [
  {
    title: 'Se présenter : A は B です',
    summary: 'La phrase de base : « A est B ».',
    body: `
      <p>La structure la plus utile du japonais : <b class="jp">A は B です</b> = « A est B ».</p>
      <ul>
        <li><b class="jp">は</b> s'écrit <i>ha</i> mais se prononce <b>wa</b> quand c'est une particule. Il marque le <b>thème</b> : « en ce qui concerne A… ».</li>
        <li><b class="jp">です</b> rend la phrase polie. Le « u » final est presque muet : « dèss ».</li>
        <li>Négation : <b class="jp">B じゃありません</b> (ou <span class="jp">ではありません</span>, plus soutenu).</li>
      </ul>
      <p class="tip">Le japonais omet souvent le sujet quand il est évident : <span class="jp">がくせいです。</span> suffit pour dire « Je suis étudiant ».</p>`,
    ex: [
      ['わたしは がくせいです。', 'Watashi wa gakusei desu.', 'Je suis étudiant(e).'],
      ['わたしは フランスじんです。', 'Watashi wa furansujin desu.', 'Je suis français(e).'],
      ['たなかさんは せんせいです。', 'Tanaka-san wa sensei desu.', 'M./Mme Tanaka est professeur.'],
      ['わたしは にほんじんじゃありません。', 'Watashi wa nihonjin ja arimasen.', 'Je ne suis pas japonais(e).'],
    ],
    quiz: [
      ['Comment se prononce la particule は dans わたしは ?', ['wa', 'ha', 'ba', 'o'], 0],
      ['« Je suis étudiant » se dit :', ['わたしは がくせいです', 'わたしを がくせいです', 'わたしの がくせいです', 'わたしは がくせいか'], 0],
      ['La forme négative de です est :', ['じゃありません', 'ですか', 'でした', 'ません'], 0],
    ],
  },
  {
    title: 'Poser une question : か',
    summary: 'Ajoute か à la fin et c\'est une question.',
    body: `
      <p>Pour poser une question, on ajoute simplement <b class="jp">か</b> à la fin de la phrase. Pas besoin d'inverser les mots, ni même de point d'interrogation.</p>
      <ul>
        <li><b class="jp">なん / なに</b> = quoi</li>
        <li><b class="jp">だれ</b> = qui · <b class="jp">どこ</b> = où · <b class="jp">いつ</b> = quand</li>
        <li>Réponses : <span class="jp">はい、そうです</span> (oui, c'est ça) / <span class="jp">いいえ、ちがいます</span> (non, ce n'est pas ça).</li>
      </ul>`,
    ex: [
      ['がくせいですか。', 'Gakusei desu ka.', 'Êtes-vous étudiant(e) ?'],
      ['はい、そうです。', 'Hai, sō desu.', 'Oui, c\'est ça.'],
      ['これは なんですか。', 'Kore wa nan desu ka.', 'Qu\'est-ce que c\'est ?'],
      ['おなまえは なんですか。', 'O-namae wa nan desu ka.', 'Comment vous appelez-vous ?'],
    ],
    quiz: [
      ['Pour transformer une phrase en question, on ajoute à la fin :', ['か', 'ね', 'よ', 'を'], 0],
      ['なん signifie :', ['quoi', 'qui', 'où', 'quand'], 0],
      ['« いいえ、ちがいます » veut dire :', ['Non, ce n\'est pas ça', 'Oui, c\'est ça', 'Je ne sais pas', 'Merci beaucoup'], 0],
    ],
  },
  {
    title: 'Ceci, cela : これ・それ・あれ',
    summary: 'Montrer des choses selon la distance.',
    body: `
      <p>Le japonais distingue trois distances :</p>
      <table class="mini-table">
        <tr><th></th><th>Près de moi</th><th>Près de toi</th><th>Loin des deux</th><th>Question</th></tr>
        <tr><td>chose</td><td class="jp">これ</td><td class="jp">それ</td><td class="jp">あれ</td><td class="jp">どれ</td></tr>
        <tr><td>+ nom</td><td class="jp">この</td><td class="jp">その</td><td class="jp">あの</td><td class="jp">どの</td></tr>
        <tr><td>lieu</td><td class="jp">ここ</td><td class="jp">そこ</td><td class="jp">あそこ</td><td class="jp">どこ</td></tr>
      </table>
      <p class="tip">Devant un nom, on utilise toujours la forme en <b>-の</b> : <span class="jp">このほん</span> (ce livre), jamais <span class="jp">これほん</span>.</p>`,
    ex: [
      ['これは ほんです。', 'Kore wa hon desu.', 'Ceci est un livre.'],
      ['それは なんですか。', 'Sore wa nan desu ka.', 'Qu\'est-ce que c\'est (près de toi) ?'],
      ['あの ひとは だれですか。', 'Ano hito wa dare desu ka.', 'Qui est cette personne là-bas ?'],
      ['トイレは どこですか。', 'Toire wa doko desu ka.', 'Où sont les toilettes ?'],
    ],
    quiz: [
      ['Pour un objet loin de toi ET de ton interlocuteur :', ['あれ', 'これ', 'それ', 'どれ'], 0],
      ['« Où » se dit :', ['どこ', 'どれ', 'だれ', 'なに'], 0],
      ['« Ce livre » (près de moi) :', ['このほん', 'これほん', 'これのほん', 'ここほん'], 0],
    ],
  },
  {
    title: 'La possession : の',
    summary: 'A の B = « le B de A ».',
    body: `
      <p><b class="jp">A の B</b> = « B de A ». Attention, l'ordre est <b>inverse</b> du français : le possesseur vient d'abord.</p>
      <ul>
        <li><span class="jp">わたしの ほん</span> = mon livre (le livre de moi)</li>
        <li><span class="jp">にほんごの せんせい</span> = professeur de japonais</li>
        <li><span class="jp">だれの</span> = à qui ?</li>
      </ul>`,
    ex: [
      ['わたしの なまえは ルカです。', 'Watashi no namae wa Ruka desu.', 'Mon nom est Luca.'],
      ['これは だれの かばんですか。', 'Kore wa dare no kaban desu ka.', 'À qui est ce sac ?'],
      ['にほんごの ほんです。', 'Nihongo no hon desu.', 'C\'est un livre de japonais.'],
    ],
    quiz: [
      ['« Mon livre » :', ['わたしの ほん', 'ほんの わたし', 'わたしは ほん', 'わたしを ほん'], 0],
      ['だれの signifie :', ['à qui / de qui', 'qui est-ce', 'où', 'pourquoi'], 0],
      ['« Le professeur de japonais » :', ['にほんごの せんせい', 'せんせいの にほんご', 'にほんごは せんせい', 'せんせい にほんご'], 0],
    ],
  },
  {
    title: 'Les verbes en ～ます',
    summary: 'Présent, passé, négatif — en version polie.',
    body: `
      <p>La forme polie des verbes se termine par <b class="jp">ます</b>. Le verbe se place <b>toujours à la fin</b> de la phrase.</p>
      <table class="mini-table">
        <tr><th></th><th>Affirmatif</th><th>Négatif</th></tr>
        <tr><td>Présent / futur</td><td class="jp">たべます</td><td class="jp">たべません</td></tr>
        <tr><td>Passé</td><td class="jp">たべました</td><td class="jp">たべませんでした</td></tr>
      </table>
      <p class="tip">Il n'y a pas de futur à part : <span class="jp">いきます</span> veut dire « je vais » ou « j'irai » selon le contexte.</p>`,
    ex: [
      ['まいにち にほんごを べんきょうします。', 'Mainichi nihongo o benkyō shimasu.', 'J\'étudie le japonais tous les jours.'],
      ['あした とうきょうに いきます。', 'Ashita Tōkyō ni ikimasu.', 'Demain, je vais à Tokyo.'],
      ['きのう すしを たべました。', 'Kinō sushi o tabemashita.', 'Hier, j\'ai mangé des sushis.'],
      ['おさけを のみません。', 'O-sake o nomimasen.', 'Je ne bois pas d\'alcool.'],
    ],
    quiz: [
      ['Le passé de たべます :', ['たべました', 'たべません', 'たべませんでした', 'たべるます'], 0],
      ['Le négatif de いきます :', ['いきません', 'いきました', 'いかないます', 'いきじゃない'], 0],
      ['Où se place le verbe dans la phrase ?', ['À la fin', 'Au début', 'Après le sujet', 'Peu importe'], 0],
    ],
  },
  {
    title: 'Les particules を・に・で',
    summary: 'Qui fait quoi, où, et comment.',
    body: `
      <p>Les particules se placent <b>après</b> le mot qu'elles marquent :</p>
      <ul>
        <li><b class="jp">を</b> (prononcé <b>o</b>) : le complément d'objet — ce qu'on mange, boit, regarde…</li>
        <li><b class="jp">に</b> : la destination, ou un moment précis (heure, jour).</li>
        <li><b class="jp">で</b> : le lieu où se passe l'action, ou le moyen utilisé.</li>
      </ul>`,
    ex: [
      ['みずを のみます。', 'Mizu o nomimasu.', 'Je bois de l\'eau.'],
      ['がっこうに いきます。', 'Gakkō ni ikimasu.', 'Je vais à l\'école.'],
      ['しちじに おきます。', 'Shichi-ji ni okimasu.', 'Je me lève à 7 heures.'],
      ['レストランで たべます。', 'Resutoran de tabemasu.', 'Je mange au restaurant.'],
      ['でんしゃで いきます。', 'Densha de ikimasu.', 'J\'y vais en train.'],
    ],
    quiz: [
      ['パン ＿ たべます (je mange du pain)', ['を', 'に', 'で', 'は'], 0],
      ['えき ＿ いきます (je vais à la gare)', ['に', 'を', 'で', 'の'], 0],
      ['うち ＿ べんきょうします (j\'étudie à la maison)', ['で', 'を', 'に', 'か'], 0],
    ],
  },
  {
    title: 'Les adjectifs en い et en な',
    summary: 'Deux familles, deux façons de les conjuguer.',
    body: `
      <p><b>Adjectifs en い</b> (<span class="jp">たかい, おいしい, さむい</span>…) : ils se conjuguent eux-mêmes.</p>
      <ul>
        <li>Négatif : <span class="jp">たかい → たかくない</span></li>
        <li>Passé : <span class="jp">たかい → たかかった</span></li>
        <li>Exception : <span class="jp">いい</span> (bien) → <span class="jp">よくない</span></li>
      </ul>
      <p><b>Adjectifs en な</b> (<span class="jp">きれい, しずか, すき</span>…) : ils se comportent comme des noms.</p>
      <ul>
        <li>Négatif : <span class="jp">きれい → きれいじゃない</span></li>
        <li>Devant un nom, on ajoute な : <span class="jp">きれいな へや</span> (une jolie chambre)</li>
      </ul>
      <p class="tip">Piège : <span class="jp">きれい</span> finit par い mais c'est un adjectif en な !</p>`,
    ex: [
      ['この ラーメンは おいしいです。', 'Kono rāmen wa oishii desu.', 'Ces ramen sont délicieux.'],
      ['きょうは さむくないです。', 'Kyō wa samukunai desu.', 'Il ne fait pas froid aujourd\'hui.'],
      ['しずかな まちです。', 'Shizuka na machi desu.', 'C\'est une ville calme.'],
      ['にほんごが すきです。', 'Nihongo ga suki desu.', 'J\'aime le japonais.'],
    ],
    quiz: [
      ['Le négatif de たかい :', ['たかくない', 'たかいじゃない', 'たかない', 'たかいません'], 0],
      ['« Une jolie chambre » :', ['きれいな へや', 'きれい へや', 'きれいい へや', 'きれいの へや'], 0],
      ['Le négatif de いい (bien) :', ['よくない', 'いくない', 'いいじゃない', 'いいない'], 0],
    ],
  },
  {
    title: 'Demander poliment : ください・おねがいします',
    summary: 'Commander, demander, se faire aider.',
    body: `
      <ul>
        <li><b class="jp">N を ください</b> = « donnez-moi N, s'il vous plaît ». Parfait au restaurant ou en magasin.</li>
        <li><b class="jp">N を おねがいします</b> = même sens, un peu plus poli et plus large (services, demandes).</li>
      </ul>
      <p class="tip">Avec un simple doigt pointé et <span class="jp">これを ください</span>, tu peux commander n'importe quoi au Japon.</p>`,
    ex: [
      ['みずを ください。', 'Mizu o kudasai.', 'De l\'eau, s\'il vous plaît.'],
      ['これを ください。', 'Kore o kudasai.', 'Je prends ceci, s\'il vous plaît.'],
      ['おかいけい おねがいします。', 'O-kaikei onegai shimasu.', 'L\'addition, s\'il vous plaît.'],
      ['もう いちど おねがいします。', 'Mō ichido onegai shimasu.', 'Encore une fois, s\'il vous plaît.'],
    ],
    quiz: [
      ['« Je prends ceci, s\'il vous plaît » :', ['これを ください', 'これは ください', 'これの ください', 'これで ください'], 0],
      ['おかいけい おねがいします sert à demander :', ['l\'addition', 'le menu', 'de l\'eau', 'les toilettes'], 0],
      ['もう いちど signifie :', ['encore une fois', 'lentement', 'un peu', 'tout de suite'], 0],
    ],
  },
  {
    title: 'Vouloir faire : ～たいです',
    summary: 'Exprimer une envie avec un verbe.',
    body: `
      <p>Enlève <b class="jp">ます</b> et ajoute <b class="jp">たい</b> :</p>
      <ul>
        <li><span class="jp">たべます → たべたい</span> (vouloir manger)</li>
        <li><span class="jp">いきます → いきたい</span> (vouloir aller)</li>
        <li>Négatif : <span class="jp">たべたくない</span> (comme un adjectif en い)</li>
      </ul>
      <p class="tip">L'objet peut prendre <span class="jp">が</span> au lieu de <span class="jp">を</span> : <span class="jp">すしが たべたい</span>.</p>`,
    ex: [
      ['にほんに いきたいです。', 'Nihon ni ikitai desu.', 'Je veux aller au Japon.'],
      ['すしが たべたいです。', 'Sushi ga tabetai desu.', 'J\'ai envie de manger des sushis.'],
      ['なにを のみたいですか。', 'Nani o nomitai desu ka.', 'Qu\'est-ce que tu veux boire ?'],
      ['いまは ねたくないです。', 'Ima wa netakunai desu.', 'Je ne veux pas dormir maintenant.'],
    ],
    quiz: [
      ['« Je veux voir » (みます) :', ['みたいです', 'みますたい', 'みるたい', 'みたです'], 0],
      ['« Je ne veux pas boire » (のみます) :', ['のみたくないです', 'のみたいじゃない', 'のみませんたい', 'のみたいません'], 0],
      ['Pour former ～たい, on part de :', ['la forme ます sans ます', 'la forme du dictionnaire', 'un adjectif', 'la particule を'], 0],
    ],
  },
  {
    title: 'Il y a : あります・います',
    summary: 'Dire qu\'une chose ou un être existe quelque part.',
    body: `
      <ul>
        <li><b class="jp">あります</b> : pour les objets et les plantes (inanimés).</li>
        <li><b class="jp">います</b> : pour les personnes et les animaux (êtres vivants qui bougent).</li>
      </ul>
      <p>Structure : <b class="jp">LIEU に CHOSE が あります</b>.</p>
      <p class="tip"><span class="jp">あります</span> sert aussi à dire « avoir » : <span class="jp">じかんが あります</span> = j'ai le temps.</p>`,
    ex: [
      ['つくえの うえに ほんが あります。', 'Tsukue no ue ni hon ga arimasu.', 'Il y a un livre sur le bureau.'],
      ['こうえんに いぬが います。', 'Kōen ni inu ga imasu.', 'Il y a un chien dans le parc.'],
      ['えきの ちかくに コンビニが あります。', 'Eki no chikaku ni konbini ga arimasu.', 'Il y a un konbini près de la gare.'],
      ['おかねが ありません。', 'O-kane ga arimasen.', 'Je n\'ai pas d\'argent.'],
    ],
    quiz: [
      ['« Il y a un chat » : ねこが ＿', ['います', 'あります', 'です', 'いきます'], 0],
      ['« Il y a une table » : テーブルが ＿', ['あります', 'います', 'ます', 'あるです'], 0],
      ['« J\'ai le temps » :', ['じかんが あります', 'じかんが います', 'じかんを ください', 'じかんです'], 0],
    ],
  },
];

/* ---------- Phrases utiles ---------- */
const PHRASES = [
  { title: 'Faire connaissance', items: [
    ['はじめまして。', 'Hajimemashite.', 'Enchanté(e). (première rencontre)'],
    ['よろしく おねがいします。', 'Yoroshiku onegai shimasu.', 'Ravi(e) de faire votre connaissance.'],
    ['わたしは ～です。', 'Watashi wa ～ desu.', 'Je suis ～ / Je m\'appelle ～.'],
    ['にほんごを べんきょうしています。', 'Nihongo o benkyō shite imasu.', 'J\'étudie le japonais.'],
    ['すこし にほんごが はなせます。', 'Sukoshi nihongo ga hanasemasu.', 'Je parle un peu japonais.'],
  ]},
  { title: 'Quand on ne comprend pas', items: [
    ['わかりません。', 'Wakarimasen.', 'Je ne comprends pas.'],
    ['もう いちど おねがいします。', 'Mō ichido onegai shimasu.', 'Encore une fois, s\'il vous plaît.'],
    ['ゆっくり おねがいします。', 'Yukkuri onegai shimasu.', 'Plus lentement, s\'il vous plaît.'],
    ['えいごを はなせますか。', 'Eigo o hanasemasu ka.', 'Parlez-vous anglais ?'],
    ['～は にほんごで なんですか。', '～ wa nihongo de nan desu ka.', 'Comment dit-on ～ en japonais ?'],
  ]},
  { title: 'Au restaurant & en magasin', items: [
    ['ふたりです。', 'Futari desu.', 'Nous sommes deux.'],
    ['これを ください。', 'Kore o kudasai.', 'Je prends ceci, s\'il vous plaît.'],
    ['これは いくらですか。', 'Kore wa ikura desu ka.', 'Combien ça coûte ?'],
    ['カードで はらえますか。', 'Kādo de haraemasu ka.', 'Puis-je payer par carte ?'],
    ['おかいけい おねがいします。', 'O-kaikei onegai shimasu.', 'L\'addition, s\'il vous plaît.'],
    ['ごちそうさまでした。', 'Gochisōsama deshita.', 'Merci pour le repas. (après avoir mangé)'],
  ]},
  { title: 'Se déplacer', items: [
    ['えきは どこですか。', 'Eki wa doko desu ka.', 'Où est la gare ?'],
    ['トイレは どこですか。', 'Toire wa doko desu ka.', 'Où sont les toilettes ?'],
    ['～まで おねがいします。', '～ made onegai shimasu.', 'Jusqu\'à ～, s\'il vous plaît. (taxi)'],
    ['この でんしゃは ～に いきますか。', 'Kono densha wa ～ ni ikimasu ka.', 'Ce train va-t-il à ～ ?'],
    ['みちに まよいました。', 'Michi ni mayoimashita.', 'Je suis perdu(e).'],
  ]},
  { title: 'Politesse', items: [
    ['ありがとう ございます。', 'Arigatō gozaimasu.', 'Merci beaucoup.'],
    ['すみません。', 'Sumimasen.', 'Excusez-moi / Pardon / Merci (pour un dérangement).'],
    ['ごめんなさい。', 'Gomen nasai.', 'Pardon, désolé(e).'],
    ['だいじょうぶです。', 'Daijōbu desu.', 'Ça va / Non merci, ça ira.'],
    ['おつかれさまです。', 'Otsukaresama desu.', 'Merci pour ton travail. (entre collègues)'],
  ]},
];
