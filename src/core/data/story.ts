// Hikâye verisi. Yeni bölüm eklemek = bu dosyaya yeni görevler yazmak.
// Metinlerde {hero} oyuncunun adıyla değiştirilir.

export type StoryBg = 'village' | 'camp' | 'swamp' | 'abyss' | 'title' | 'volcano' | 'monastery';

export interface Line {
  /** CHARACTERS içindeki kimlik; 'hero' = oyuncu, 'narrator' = anlatıcı */
  who: string;
  text: string;
  /** Sadece bu seçim yapıldıysa göster */
  if?: string;
  /** Bu seçim yapıldıysa gösterme */
  unless?: string;
}

export interface StoryReward {
  xp?: number;
  gold?: number;
  potions?: number;
  /** Emberwing korları (hikâye ilerlemesi) */
  ember?: number;
  note?: string;
}

export interface ChoiceOption {
  text: string;
  /** Kayda yazılır; ileride diyaloglarda küçük göndermeler için */
  flag: string;
  lines: Line[];
  reward?: StoryReward;
}

export type StoryStep =
  | { type: 'scene'; bg: StoryBg; lines: Line[] }
  | { type: 'battle'; enemy: string; intro: string }
  | { type: 'choice'; bg: StoryBg; who: string; prompt: string; options: ChoiceOption[] }
  | { type: 'reward'; title: string; reward: StoryReward };

export interface Quest {
  id: string;
  chapter: number;
  title: string;
  summary: string;
  steps: StoryStep[];
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  quests: string[];
  comingSoon?: boolean;
}

export interface Character {
  name: string;
  /** null = portresiz (anlatıcı) */
  sprite: string | null;
  color: string;
}

export const CHARACTERS: Record<string, Character> = {
  narrator: { name: '', sprite: null, color: '#d8c8a8' },
  hero: { name: '{hero}', sprite: null, color: '#f3d9a4' }, // sprite oyuncunun sınıfından gelir
  elder: { name: 'Muhtar Ilgaz', sprite: 'elder', color: '#e0c080' },
  smith: { name: 'Demirci Bora', sprite: 'smith', color: '#ff9a5a' },
  ember: { name: 'Emberwing', sprite: 'emberwing', color: '#ffb347' },
  virak: { name: 'Çamur Kralı Vırak', sprite: 'toad', color: '#9be15d' },
  voice: { name: '???', sprite: null, color: '#ffb347' },
  fitil: { name: 'Fitil', sprite: 'imp', color: '#ff8a3d' },
  tulin: { name: 'Tülin', sprite: 'tulin', color: '#ffb08a' },
  karanis: { name: 'Elçi Karanis', sprite: 'karanis', color: '#c58aff' },
  giant: { name: 'Kül Devi', sprite: 'ash_giant', color: '#ff7a3a' },
};

export const MAX_EMBERS = 6;

export const CHAPTERS: Chapter[] = [
  { id: 1, title: 'Bölüm 1', subtitle: 'Bataklığın Fısıltısı', quests: ['q1_cheese', 'q1_smoke', 'q1_king'] },
  { id: 2, title: 'Bölüm 2', subtitle: 'Kül Dağı', quests: ['q2_road', 'q2_temple', 'q2_envoy', 'q2_giant'] },
  { id: 3, title: 'Bölüm 3', subtitle: 'Ayaz Tundrası', quests: [], comingSoon: true },
];

export const QUESTS: Quest[] = [
  // ─────────────────────────────── 1-1 ───────────────────────────────
  {
    id: 'q1_cheese',
    chapter: 1,
    title: 'Peynir Hırsızı',
    summary: 'Hanın kilerine bir şey dadanmış. Demirci Bora\'ya göre bir ayı. Muhtar\'a göre bir fare.',
    steps: [
      {
        type: 'scene',
        bg: 'abyss',
        lines: [
          { who: 'narrator', text: 'Çok eski zamanlarda, gökyüzü henüz gençken, Emberwing adında bir ejder diyarın üstünde süzülürdü.' },
          { who: 'narrator', text: 'Kanatlarından dökülen korlar ocakları yakar, kışları yumuşatır, karanlığı uzak tutardı.' },
          { who: 'narrator', text: 'Ta ki Gölge Sürüsü uyanana dek. Son savaşta Emberwing parçalandı ve korları altı diyara saçıldı.' },
          { who: 'narrator', text: 'Yüzyıllar geçti. İnsanlar ejderi masal sandı. Gölgeler ise... sabırla bekledi.' },
        ],
      },
      {
        type: 'scene',
        bg: 'village',
        lines: [
          { who: 'narrator', text: 'Kordere. Haritalarda bile zor bulunan, bataklığın kıyısında küçük bir köy.' },
          { who: 'elder', text: 'Ah, {hero}! Sonunda uyandın! Köyün en umut vadeden maceracısı... ya da tek maceracısı. Neyse, ikisi de aynı kapıya çıkar.' },
          { who: 'hero', text: 'Günaydın Muhtar. Yine ne oldu?' },
          { who: 'elder', text: 'Felaket evlat, felaket! Hanın kilerine bir şey dadandı. Üç teker peynir, iki salam ve Demirci Bora\'nın gururu kayıp.' },
          { who: 'smith', text: 'Gururum kayıp değil Muhtar! Sadece... stratejik olarak geri çekildim.' },
          { who: 'smith', text: 'O fare değil, fare kılığına girmiş bir AYI! Dişleri benim örsümden büyük!' },
          { who: 'elder', text: 'Bora örsünü geçen hafta da kaybetmişti. Sonra bacasında bulduk.' },
          { who: 'hero', text: 'Tamam, tamam. Kilere bakarım. Peynirler için.' },
        ],
      },
      { type: 'battle', enemy: 'cellar_rat', intro: 'Karanlık kilerde iki kırmızı göz parlıyor...' },
      {
        type: 'scene',
        bg: 'village',
        lines: [
          { who: 'smith', text: 'Gördün mü?! Ayı kadar demiştim!' },
          { who: 'hero', text: 'Bora... dizime kadar geliyordu.' },
          { who: 'smith', text: 'Oturuyordu belki. Oturan ayılar kısa görünür, herkes bilir bunu.' },
          { who: 'elder', text: 'Bekleyin. Şu farenin gözlerine bakın... kapkara. Bu bataklıktan bulaşan bir hastalık değil.' },
          { who: 'elder', text: 'Bunu daha önce görmüştüm. Dedemin anlattığı masallarda. Gölgenin dokunduğu hayvanların gözleri böyle kararırmış.' },
          { who: 'hero', text: 'Masallar dediğin, gerçek olmayan şeyler değil miydi Muhtar?' },
          { who: 'elder', text: 'Umarım öyledir evlat. Umarım öyledir.' },
        ],
      },
      { type: 'reward', title: 'Han sahibi minnettar', reward: { gold: 15, potions: 1, note: 'Peynirler kurtarıldı (çoğu).' } },
    ],
  },

  // ─────────────────────────────── 1-2 ───────────────────────────────
  {
    id: 'q1_smoke',
    chapter: 1,
    title: 'Kara Duman',
    summary: 'Bataklığın üzerinden kara bir duman yükseliyor. Yüz yıldır görülmemiş bir işaret.',
    steps: [
      {
        type: 'scene',
        bg: 'camp',
        lines: [
          { who: 'narrator', text: 'O gece, bataklığın üzerinden kara bir duman yükseldi. Ay bile ondan kaçar gibi bulutların ardına saklandı.' },
          { who: 'elder', text: 'Evlat, uyuyamadım. O duman... yüz yıldır görülmedi. Bataklığa gidip ne olduğuna bakmalısın.' },
          { who: 'smith', text: 'Ben de gelirdim ama... şey... örsümü bekliyorum. Kaçabilir.' },
        ],
      },
      {
        type: 'choice',
        bg: 'camp',
        who: 'smith',
        prompt: 'Bora\'ya ne dersin?',
        options: [
          {
            text: '"Örsün kaçmaz Bora, gel benimle."',
            flag: 'bora_brave',
            lines: [
              { who: 'smith', text: 'Kaçmaz mı? Hmm... Haklısın. Ama ben yine de köyü korumalıyım. Al şunları, benim özel karışımım!' },
              { who: 'hero', text: 'Bu iksirler neden kıvılcım çıkarıyor?' },
              { who: 'smith', text: 'Gizli malzeme: demir tozu. İçme, dökme. Yani... iç. Ama yavaş.' },
            ],
            reward: { potions: 1 },
          },
          {
            text: '"Sen örsünü bekle Bora, ben hallederim."',
            flag: 'bora_stays',
            lines: [
              { who: 'smith', text: 'İşte gerçek kahraman! Al, cebimdeki son altınlar. Ağlamıyorum, gözüme kıvılcım kaçtı.' },
            ],
            reward: { gold: 25 },
          },
        ],
      },
      {
        type: 'scene',
        bg: 'swamp',
        lines: [
          { who: 'narrator', text: 'Bataklık sessizdi. Fazla sessiz. Kurbağalar bile şarkı söylemeyi bırakmıştı.' },
          { who: 'hero', text: 'Burası normalde bu kadar... yapışkan mıydı?' },
          { who: 'narrator', text: 'Çamur kıpırdadı. Sonra kabardı. Sonra sana baktı.' },
        ],
      },
      { type: 'battle', enemy: 'bog_ooze', intro: 'Çamurun içinden bir şey yükseliyor!' },
      {
        type: 'scene',
        bg: 'swamp',
        lines: [
          { who: 'narrator', text: 'Balçık eriyip giderken, çamurun içinde bir şey parladı. Sıcak. Canlı. Bir kalp atışı gibi.' },
          { who: 'hero', text: 'Bu... bir taş mı? Hayır. Bir kor. Hâlâ yanıyor.' },
          { who: 'voice', text: '...uyan...' },
          { who: 'hero', text: 'Kim var orada?!' },
          { who: 'voice', text: '...kor sana geldi... sen de ona gel... bataklığın kalbine...' },
          { who: 'hero', text: 'Tamam. Ya ben deliriyorum ya da bu iş büyüyor. İkisi de iyi değil.' },
        ],
      },
      { type: 'reward', title: 'Gizemli bir kor buldun', reward: { xp: 20, note: 'Kor avucunda hafifçe atıyor.' } },
    ],
  },

  // ─────────────────────────────── 1-3 ───────────────────────────────
  {
    id: 'q1_king',
    chapter: 1,
    title: 'Çamur Kralı',
    summary: 'Ses seni bataklığın kalbindeki eski tapınağa çağırıyor. Orada biri seni bekliyor. Ve kendini kral sanıyor.',
    steps: [
      {
        type: 'scene',
        bg: 'village',
        lines: [
          { who: 'elder', text: 'Bir kor mu?! Bu... Ateş Çağı\'ndan kalma! Emberwing\'in korlarından biri!' },
          { who: 'elder', text: 'Efsaneye göre korlar sahiplerini kendileri seçer, {hero}.' },
          { who: 'hero', text: 'Neden beni seçsin ki?' },
          { who: 'elder', text: 'Bilmem. Belki köyde başka kimse yoktu.' },
          { who: 'elder', text: 'Ama dinle. Kor buradaysa gölgeler de peşindedir. Bataklığın kalbinde eski bir tapınak var. Ses seni oraya çağırıyorsa... git. Ama dikkatli ol.' },
          { who: 'smith', text: 'Ben de geliyorum! ...Tapınağın kapısına kadar. Sonra nöbet tutarım. Dışarıda. Uzakta.' },
          { who: 'elder', text: 'Dur, şunları al. Dedemin tarifi. Tadı berbat ama hayat kurtarır.' },
        ],
      },
      { type: 'reward', title: 'Muhtar\'ın hediyesi', reward: { potions: 2, note: '"Burnunu tıkayarak iç."' } },
      {
        type: 'scene',
        bg: 'swamp',
        lines: [
          { who: 'narrator', text: 'Bataklığın kalbinde, yosun tutmuş sütunların arasında, devasa bir gölge kıpırdadı.' },
          { who: 'virak', text: 'VRAAAK! Kim cüret eder Çamur Kralı Vırak\'ın taht odasına girmeye?!' },
          { who: 'hero', text: 'Taht odası mı? Burası bir su birikintisi.' },
          { who: 'virak', text: 'Bu bir KRALİYET su birikintisi! Ve o elindeki kor... BENİM!' },
          { who: 'virak', text: 'Gölgeler bana söz verdi: koru getirirsem, bütün göletlerin efendisi olacağım!' },
          { who: 'hero', text: 'Bütün göletlerin... Vay. Büyük hayaller.' },
          { who: 'virak', text: 'ALAY MI EDİYORSUN?! Muhafızlar! ...Muhafızlar? Ah, doğru. Onları ben yemiştim. Neyse, KENDİM HALLEDERİM!' },
        ],
      },
      { type: 'battle', enemy: 'mire_king', intro: 'Çamur Kralı Vırak tahtından (bir kütükten) kalkıyor!' },
      {
        type: 'scene',
        bg: 'swamp',
        lines: [
          { who: 'virak', text: 'Vraak... hhh... Başım... Neredeyim? Neden ağzımda gölge tadı var?' },
          { who: 'narrator', text: 'Kralın sırtından kapkara bir sis koptu ve bir çığlıkla doğuya, Kül Dağı\'na doğru uçup gitti.' },
          { who: 'virak', text: 'Bir ses... aylardır kafamın içinde fısıldıyordu. "Koru bul, Vırak. Gölgeye hizmet et, Vırak."' },
          { who: 'virak', text: 'Ben sadece sinek yemek isteyen bir kurbağayım! Kral olmak bile istemiyordum. Şey... biraz istiyordum.' },
        ],
      },
      {
        type: 'choice',
        bg: 'swamp',
        who: 'virak',
        prompt: 'Vırak\'a ne yapacaksın?',
        options: [
          {
            text: '"Seni affediyorum Vırak. Bataklığa iyi bak."',
            flag: 'virak_forgiven',
            lines: [
              { who: 'virak', text: 'Affettin mi?! Bu bataklıkta bana ilk iyi davranan sensin! Al, kraliyet hazinem senin!' },
              { who: 'hero', text: 'Bu altınlar neden ıslak?' },
              { who: 'virak', text: 'Kraliyet hazinesi. Kraliyet su birikintisinde. Mantıklı değil mi?' },
            ],
            reward: { gold: 40, potions: 1 },
          },
          {
            text: '"Bir daha gölgelerle anlaşırsan geri dönerim."',
            flag: 'virak_warned',
            lines: [
              { who: 'virak', text: 'A-anlaşıldı! Bir daha asla! Al şunu, iyi niyet göstergesi. Lütfen geri dönme. Yani dön ama... misafir olarak.' },
            ],
            reward: { gold: 55 },
          },
        ],
      },
      {
        type: 'scene',
        bg: 'abyss',
        lines: [
          { who: 'narrator', text: 'Avucundaki kor birden alevlendi. Etrafındaki dünya sustu.' },
          { who: 'ember', text: 'İlk korumu buldun, küçük alev. Bir zamanlar gökyüzünü taşıyordum... şimdi bir avuca sığıyorum.' },
          { who: 'hero', text: 'Sen... Emberwing misin? Masaldaki ejder?' },
          { who: 'ember', text: 'Masallar, hatırlanmayı bekleyen gerçeklerdir. Gölge Sürüsü uyanıyor. Beş korum hâlâ dünyaya dağılmış ve onlar da bunları arıyor.' },
          { who: 'ember', text: 'Bir sonraki kor, Kül Dağı\'nın ateşinde. Yolun uzun. Ama artık yalnız değilsin.' },
          { who: 'hero', text: 'Harika. Konuşan bir kor. Muhtar buna bayılacak.' },
        ],
      },
      {
        type: 'scene',
        bg: 'village',
        lines: [
          { who: 'elder', text: 'Konuşan bir kor! Emberwing\'in sesi! Dedem haklıymış... Dedem hep haklıydı. Sadece kimse dinlemezdi.' },
          { who: 'smith', text: 'Kor mu konuşuyor? Benim örsüm de bazen konuşur. Genelde "bırak beni" der.' },
          { who: 'elder', text: 'Kül Dağı uzak, evlat. Hazırlan. Güçlen. Kordere arkanda.' },
        ],
      },
      { type: 'reward', title: 'Bölüm 1 tamamlandı!', reward: { xp: 60, ember: 1, note: 'Emberwing\'in ilk korunu kurtardın.' } },
    ],
  },
  // ═══════════════════════════════ BÖLÜM 2 ═══════════════════════════════

  // ─────────────────────────────── 2-1 ───────────────────────────────
  {
    id: 'q2_road',
    chapter: 2,
    title: 'Kül Yolu',
    summary: 'Kül Dağı\'na giden yol uzun. Dağın kendisi daha da huysuz. Ve yolda kıkırdayan bir şeyler var.',
    steps: [
      {
        type: 'scene',
        bg: 'village',
        lines: [
          { who: 'narrator', text: 'Kül Dağı, Kordere\'nin doğusunda, bulutları delen kızıl bir diş gibi yükselir. Eskiler, dağın kalbinin hâlâ attığını söyler.' },
          { who: 'elder', text: 'Demek gidiyorsun, {hero}. Dağa giden yol uzun. Ama dağın kendisi daha da huysuzdur.' },
          { who: 'elder', if: 'virak_forgiven', text: 'Bu arada Vırak köye bir kova sinek getirdi. Teşekkür hediyesiymiş. Ne yapacağımızı bilemedik ama niyeti güzel.' },
          { who: 'elder', unless: 'virak_forgiven', text: 'Bu arada Vırak her gece bataklıktan "Geri dönmesin!" diye bağırıyor. Köyde kimse uyuyamıyor. Tebrikler.' },
          { who: 'smith', if: 'bora_brave', text: '{hero}! Bu sefer gerçekten seninle geliyorum! ...Köyün çıkışına kadar. Sonra örsüm beni özler.' },
          { who: 'smith', unless: 'bora_brave', text: 'Geçen sefer sana son altınlarımı vermiştim. Bu sefer son kurabiyemi veriyorum. Yarısını ben yedim, kusura bakma.' },
          { who: 'hero', text: 'Teşekkürler Bora. Gerçekten... çok düşüncelisin.' },
          { who: 'ember', text: 'Acele et, küçük alev. Dağdaki korum acı çekiyor. Bir şey onu yutmaya çalışıyor.' },
          { who: 'hero', text: 'Bir kor nasıl acı çeker?' },
          { who: 'ember', text: 'Bir ejder nasıl parçalanırsa öyle. Yavaşça. Ve her şeyi hatırlayarak.' },
        ],
      },
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'narrator', text: 'Üç gün süren yolculuğun sonunda hava kükürt kokmaya, taşlar ayaklarının altında ısınmaya başladı.' },
          { who: 'narrator', text: 'Ve kayaların arkasından kıkırdamalar geldi.' },
          { who: 'fitil', text: 'Hey hey hey! Bakın kimi bulduk! Cebinde sıcacık bir kor taşıyan bir yabancı!' },
          { who: 'hero', text: 'Bu kor benim değil. Yani... benim. Karmaşık bir durum.' },
          { who: 'fitil', text: 'Karmaşık durumları severiz! Hücum, kardeşler! ...Kardeşler? Neden ben en öndeyim?' },
        ],
      },
      { type: 'battle', enemy: 'cinder_imp', intro: 'Kor Cinleri pusudan fırlıyor!' },
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'fitil', text: 'TESLİM! Teslim! Beni yeme, ben zaten acıyım! Hem küçüğüm! Hem çok konuşurum, bütün gece kafanı ütülerim!' },
          { who: 'hero', text: 'Seni yemeyeceğim. Neden saldırdınız bana?' },
          { who: 'fitil', text: 'Kraliçemiz... yani dağın koruyucusu, Kül Devi... değişti. Gözleri karardı. Dağın kalbindeki ışığı yutmaya başladı.' },
          { who: 'fitil', text: 'Sonra bize "Getirin bana bütün korları!" dedi. Biz de getiriyoruz. Yani getirmeye çalışıyoruz. Pek başarılı değiliz.' },
          { who: 'fitil', text: 'Ben Fitil! Dağın her taşını, her çatlağını bilirim. Beni rehber al! Diğer cinler beni sevmez, çok konuşuyormuşum. Hiç anlamıyorum, ben az konuşurum, değil mi, sence de az konuşmuyor muyum—' },
          { who: 'hero', text: 'Fitil.' },
          { who: 'fitil', text: 'Evet?' },
          { who: 'hero', text: 'Nefes al.' },
        ],
      },
      {
        type: 'choice',
        bg: 'volcano',
        who: 'fitil',
        prompt: 'Fitil\'e nasıl davranacaksın?',
        options: [
          {
            text: '"Gel bakalım Fitil. Ama yolu gerçekten bil."',
            flag: 'fitil_trusted',
            lines: [
              { who: 'fitil', text: 'Bilir miyim? BİLİR MİYİM?! Al şunu, cinlerin gizli iksiri! Biraz duman çıkarır, normaldir. Kulaklarından çıkarsa biraz daha az normaldir.' },
            ],
            reward: { potions: 1 },
          },
          {
            text: '"Önden yürü. Gözüm üstünde."',
            flag: 'fitil_watched',
            lines: [
              { who: 'fitil', text: 'Adil! Çok adil! Güvenini kazanacağım. Al, bunlar da cebimdeki parlak şeyler. Hepsi benim. Çoğu. Bir kısmı.' },
            ],
            reward: { gold: 30 },
          },
        ],
      },
      { type: 'reward', title: 'Yeni (ve geveze) bir rehber', reward: { xp: 25, note: 'Fitil artık seninle. Sessizlik ise artık geçmişte.' } },
    ],
  },

  // ─────────────────────────────── 2-2 ───────────────────────────────
  {
    id: 'q2_temple',
    chapter: 2,
    title: 'Ateş Bekçileri',
    summary: 'Dağın yamacındaki manastırda bin yıldır sönmeyen bir meşale yanardı. Dün geceye kadar.',
    steps: [
      {
        type: 'scene',
        bg: 'monastery',
        lines: [
          { who: 'narrator', text: 'Dağın yamacında, kayaya oyulmuş bir manastır duruyordu. Kapısında bin yıldır sönmeyen bir meşale yanardı. Dün geceye kadar.' },
          { who: 'tulin', text: 'Dur orada, yabancı. Ve sen, cin. Bir adım daha atarsan seni kendi alevinde pişiririm.' },
          { who: 'fitil', text: 'Tülin! Ben de seni özledim!' },
          { who: 'tulin', text: 'Tanışıyor muyuz?' },
          { who: 'fitil', text: 'Geçen yıl meşalenizi çalmaya çalışmıştım. Hatırlarsın, kuyruğum yanmıştı.' },
          { who: 'tulin', text: '...Hatırlıyorum.' },
          { who: 'tulin', text: 'Ben Tülin, Ateş Bekçilerinin sonuncusu. Diğerleri dağın kalbine indi ve geri dönmedi. Ne istiyorsun?' },
          { who: 'hero', text: 'Emberwing\'in korunu.' },
          { who: 'tulin', text: 'Herkes onu istiyor. Gölgeler de. Senin farkın ne?' },
          { who: 'narrator', text: 'Cevap veremeden avlunun taşları yarıldı. Çatlaktan, erimiş kaya gibi parlayan bir şey sürünerek çıktı.' },
          { who: 'tulin', text: 'Magma kertenkelesi! Gölge onları da delirtmiş. Konuşmayı sonra yaparız!' },
        ],
      },
      { type: 'battle', enemy: 'lava_salamander', intro: 'Magma Kertenkelesi avluyu ateşe veriyor!' },
      {
        type: 'scene',
        bg: 'monastery',
        lines: [
          { who: 'tulin', text: 'Fena dövüşmüyorsun. Cin de bir işe yaradı mı?' },
          { who: 'fitil', text: 'Moral desteği verdim!' },
          { who: 'tulin', text: 'Arkamda saklanarak mı?' },
          { who: 'fitil', text: 'Arkadan moral desteği. Çok gelişmiş bir teknik.' },
          { who: 'tulin', text: 'Dinle. Kül Devi bu dağın koruyucusuydu. Yüzyıllar boyunca Emberwing\'in korunu kalbinde sakladı ve korudu.' },
          { who: 'tulin', text: 'Ama bir ay önce maskeli bir yabancı geldi. Konuştuğunda hava soğuyordu. Ondan sonra dev değişti.' },
          { who: 'ember', text: 'Karanis. Gölge Sürüsü\'nün elçisi. Beni parçaladıkları savaşta da oradaydı.' },
          { who: 'tulin', text: 'Kor... konuştu mu?' },
          { who: 'hero', text: 'Alışırsın. Ben hâlâ alışamadım ama sen alışırsın.' },
        ],
      },
      {
        type: 'choice',
        bg: 'monastery',
        who: 'tulin',
        prompt: 'Tülin koru görmek istiyor.',
        options: [
          {
            text: '"Al, bak. Ama dikkatli ol, sıcak."',
            flag: 'tulin_trust',
            lines: [
              { who: 'tulin', text: '...Bin yıldır bu ateşin bekçisiyiz ve ben onu ilk kez görüyorum. Teşekkürler.' },
              { who: 'tulin', text: 'Al, bekçilerin kutsanmış iksirleri. Sana benden çok lazım olacak.' },
            ],
            reward: { potions: 2 },
          },
          {
            text: '"Kor emin ellerde. Bana güven yeter."',
            flag: 'tulin_doubt',
            lines: [
              { who: 'tulin', text: 'Temkinli. Akıllıca. Bu dağda herkese güvenmemek gerek. Bana bile.' },
              { who: 'tulin', text: 'Al, manastırın bağış kutusu. Bekçiler artık yok, biri kullansın bari.' },
            ],
            reward: { gold: 45, xp: 15 },
          },
        ],
      },
      { type: 'reward', title: 'Bekçinin güveni', reward: { xp: 30, note: 'Tülin krater yolunu açtı.' } },
    ],
  },

  // ─────────────────────────────── 2-3 ───────────────────────────────
  {
    id: 'q2_envoy',
    chapter: 2,
    title: 'Elçi',
    summary: 'Kratere tırmanırken kül yağmaya başlıyor. Sonra sıcaklığın ortasında her şey buz kesiyor.',
    steps: [
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'narrator', text: 'Kratere tırmanırken hava ağırlaştı. Kül yağmaya başladı; kar gibi sessiz, kor gibi sıcak.' },
          { who: 'fitil', text: 'Buradan sonrasını hiç sevmiyorum. Hiç. Burası "geri dön" diye bağıran bir yer.' },
          { who: 'narrator', text: 'Ve sonra, sıcaklığın tam ortasında, bir anda her şey buz kesti.' },
          { who: 'karanis', text: 'Demek korun yeni taşıyıcısı sensin. Daha... küçük bekliyordum. Hayır, aslında tam bu kadar küçük bekliyordum.' },
          { who: 'hero', text: 'Karanis.' },
          { who: 'karanis', text: 'Adımı biliyorsun. Demek ihtiyar kertenkele hâlâ fısıldıyor. Ne kadar dokunaklı.' },
          { who: 'ember', text: 'Karanis! Beni parçaladığın gün yemin ettim ki—' },
          { who: 'karanis', text: 'Yeminler. Ejderler ve yeminleri. Sen artık bir avuç külsün, Emberwing. Küller yemin etmez. Savrulur.' },
          { who: 'karanis', text: 'Bataklıktaki kurbağayı yendin, tebrikler. Ama Kül Devi korunu çoktan yuttu. Ve sen ona ulaşamayacaksın.' },
          { who: 'karanis', text: 'Oyuncaklarımdan biriyle tanış.' },
          { who: 'fitil', text: 'Bu... kuzenim Çıra! Ama gözleri neden mor? Kuzen? KUZEN?!' },
        ],
      },
      { type: 'battle', enemy: 'shadow_imp', intro: 'Gölgenin ele geçirdiği Çıra saldırıyor!' },
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'fitil', text: 'Çıra! İyi misin?' },
          { who: 'narrator', text: 'Mor ışık küçük cinin gözlerinden çekildi. Başını tuttu, sendeledi ve kayaların arasına kaçtı.' },
          { who: 'narrator', text: 'Karanis çoktan gitmişti. Geriye buz tutmuş bir iz ve rüzgârda asılı kalan bir fısıltı kaldı:' },
          { who: 'karanis', text: '...Altı kor, altı mezar, küçük alev. Hepsini topla. Benim için.' },
          { who: 'hero', text: 'Ne demek istedi?' },
          { who: 'ember', text: '...Bilmiyorum. Ama hiç sevmedim.' },
          { who: 'fitil', text: 'Ben de sevmedim! Ve kimse bana sormadı ama, ben de sevmedim.' },
        ],
      },
      { type: 'reward', title: 'Gölgeyle ilk karşılaşma', reward: { xp: 30, gold: 30 } },
    ],
  },

  // ─────────────────────────────── 2-4 ───────────────────────────────
  {
    id: 'q2_giant',
    chapter: 2,
    title: 'Kül Devi',
    summary: 'Dağın kalbinde, lav nehirlerinin ortasında, yorgun bir dev uyuyor. Ve rüyasında bir koru yutuyor.',
    steps: [
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'narrator', text: 'Dağın kalbi. Lav nehirleri bir yürek gibi atıyordu. Ortalarında, kayadan ve ateşten bir dev yavaşça başını kaldırdı.' },
          { who: 'giant', text: '...KİM... UYANDIRIR... BENİ...' },
          { who: 'fitil', text: 'Kraliçem! Benim, Fitil! Hatırladın mı? Sana her gün şarkı söylerdim!' },
          { who: 'giant', text: '...HATIRLIYORUM. SUSMANI... DİLERDİM.' },
          { who: 'fitil', text: '...Bu adil.' },
          { who: 'giant', text: 'KOR... BENİM. GÖLGE SÖZ VERDİ... KOR BENİMLE OLURSA... DAĞ ASLA SOĞUMAZ...' },
          { who: 'ember', text: 'Hayır, eski dost. Gölge sana yalan söyledi. Bir koru yutan her şey, sonunda onunla birlikte söner.' },
          { who: 'giant', text: '...O ZAMAN... SÖNELİM. BİRLİKTE.' },
          { who: 'hero', text: 'Sanırım konuşma faslı bitti.' },
        ],
      },
      { type: 'battle', enemy: 'ash_giant', intro: 'Kül Devi lav yatağından yükseliyor!' },
      {
        type: 'scene',
        bg: 'volcano',
        lines: [
          { who: 'narrator', text: 'Devin göğsündeki karanlık çatırdadı. Dağılan küllerin arasından altın bir ışık yükseldi.' },
          { who: 'giant', text: '...Hafif. Yüz yıldır ilk kez... hafif hissediyorum.' },
          { who: 'giant', text: 'Küçük alev. Koru al. Ben onu korumak için yaratıldım. Ama gölge bana onu sahiplenmeyi öğretti. Bunların aynı şey olmadığını unutmuşum.' },
          { who: 'fitil', text: 'Kraliçem... iyi misin?' },
          { who: 'giant', text: 'Fitil. Bana bir şarkı söyle. ...Kısa olsun.' },
        ],
      },
      {
        type: 'scene',
        bg: 'abyss',
        lines: [
          { who: 'narrator', text: 'İki kor avucunda birleşti. Işıkları bir an için kanat şeklini aldı.' },
          { who: 'ember', text: 'İki kor. Sesimi duyuyor musun, küçük alev? Artık daha net.' },
          { who: 'ember', text: 'Karanis\'in sözleri... "altı kor, altı mezar." Gölge Sürüsü korlarımı benden saklamıyor. Bana getirmeni bekliyor.' },
          { who: 'hero', text: 'Yani... farkında olmadan onlar için mi çalışıyoruz?' },
          { who: 'ember', text: 'Hayır. Ama bir tuzağın içinde yürüyor olabiliriz. Gözünü açık tut.' },
          { who: 'ember', text: 'Sıradaki kor kuzeyde. Ayaz Tundrası\'nda, buzun altında. Orada beni bir zamanlar seven birileri var. Ya da nefret eden. Hatırlamıyorum.' },
          { who: 'hero', text: 'Harika. Tam bir ejder cevabı.' },
        ],
      },
      {
        type: 'scene',
        bg: 'monastery',
        lines: [
          { who: 'narrator', text: 'Manastırın kapısındaki meşale, bir ay sonra ilk kez kendiliğinden tutuştu.' },
          { who: 'tulin', text: 'Dağ sakinleşti. Bekçiler adına... teşekkürler, {hero}.' },
          { who: 'tulin', if: 'tulin_trust', text: 'Koru bana gösterdiğin için de. Kuzeye gidersen, bekçilerin selamını götür. Orada da eski dostlarımız var.' },
          { who: 'tulin', unless: 'tulin_trust', text: 'Koru göstermediğin için kızmadım, merak etme. Sadece biraz. Kuzeye gidersen kendine dikkat et.' },
          { who: 'fitil', text: 'Ben de seninle geliyorum! Kraliçem gitmeme izin verdi. Hatta ısrar etti. Çok ısrar etti. Neden acaba?' },
          { who: 'tulin', text: 'Hiç bilemedim.' },
        ],
      },
      { type: 'reward', title: 'Bölüm 2 tamamlandı!', reward: { xp: 80, ember: 1, note: 'Emberwing\'in ikinci korunu kurtardın.' } },
    ],
  },
];

export function getQuest(id: string): Quest {
  const q = QUESTS.find((x) => x.id === id);
  if (!q) throw new Error(`Bilinmeyen görev: ${id}`);
  return q;
}

/** Sıradaki oynanabilir görev: bitmemiş ilk görev. */
export function nextQuest(done: string[]): Quest | null {
  for (const ch of CHAPTERS) for (const id of ch.quests) if (!done.includes(id)) return getQuest(id);
  return null;
}

export function questUnlocked(id: string, done: string[]): boolean {
  const order = CHAPTERS.flatMap((c) => c.quests);
  const i = order.indexOf(id);
  return i === 0 || (i > 0 && done.includes(order[i - 1]));
}
