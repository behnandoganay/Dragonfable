// Hikâye verisi. Yeni bölüm eklemek = bu dosyaya yeni görevler yazmak.
// Metinlerde {hero} oyuncunun adıyla değiştirilir.

export type StoryBg = 'village' | 'camp' | 'swamp' | 'abyss' | 'title';

export interface Line {
  /** CHARACTERS içindeki kimlik; 'hero' = oyuncu, 'narrator' = anlatıcı */
  who: string;
  text: string;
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
};

export const MAX_EMBERS = 6;

export const CHAPTERS: Chapter[] = [
  { id: 1, title: 'Bölüm 1', subtitle: 'Bataklığın Fısıltısı', quests: ['q1_cheese', 'q1_smoke', 'q1_king'] },
  { id: 2, title: 'Bölüm 2', subtitle: 'Kül Dağı', quests: [], comingSoon: true },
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
