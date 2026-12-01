# Emberwing 🐉

Telefonda **offline** oynanabilen, sıra tabanlı, klasik fantastik bir RPG.
Tarayıcıda çalışır, ana ekrana eklenince normal bir uygulama gibi açılır (PWA).

## Telefonda oynamak

1. GitHub Pages linkini telefonda Chrome ile aç.
2. Menüden **"Ana ekrana ekle"** / **"Uygulamayı yükle"** de.
3. Bir kez açtıktan sonra internet olmadan da çalışır. Kayıtlar telefonda saklanır.

Yeni sürüm push'lanınca, internet varken oyun kendini günceller.

## Neler var (v0.3)

- **Hikâye modu — Bölüm 1: Bataklığın Fısıltısı** (3 görev, portreli diyaloglar, küçük ödüllü seçimler,
  bölüm sonu bossu Çamur Kralı Vırak). Emberwing'in 6 korundan ilkini kurtar.
- **Bölüm 2: Kül Dağı** (4 görev): geveze rehber Fitil, Ateş Bekçisi Tülin, Gölge Elçisi Karanis,
  bölüm sonu bossu Kül Devi. Önceki seçimlerine göre değişen diyaloglar.
- Kordere köyü: Hikâye, Av Panosu ve Arena tek merkezden
- 3 sınıf: **Savaşçı**, **Büyücü**, **Haydut** (her birinin 5 yeteneği, seviyeyle açılır)
- 8 element, direnç/zayıflık sistemi; yanık, zehir, kanama, sersemletme, kalkan… durum etkileri
- Av Panosu: 6 düşman + 1 boss, tekrar oynanabilir; TP, seviye, altın, iksir dükkânı
- **Arena:** senin seviyende rastgele bir rakip, 4 zorlukta yapay zekâ
  - Kolay / Normal: *utility AI* (her hamleye puan verir)
  - Zor / Efsane: *Monte Carlo AI* (her hamleyi yüzlerce kez sonuna kadar simüle eder; hile yapmaz, gerçek zarları görmez)

## Geliştirme

```bash
npm install
npm run dev      # yerel sunucu (telefondan aynı ağdan da açılabilir)
npm test         # savaş motoru testleri
npm run sim      # denge simülatörü: sınıf × düşman kazanma oranları
npm run sim -- --ai   # AI zorluk merdiveni
npm run storysim # hikâye dengesi: her savaş, oyuncunun o anki seviyesinde
npm run build    # dist/ klasörüne üretim çıktısı
```

## Mimari

```
src/core/      Saf TypeScript oyun mantığı — Phaser'a/tarayıcıya bağımlı DEĞİL
  types.ts       Veri tipleri
  rng.ts         Seed'li deterministik RNG (aynı seed + aynı hamle = aynı savaş)
  formulas.ts    Tüm denge formülleri tek yerde
  battle.ts      Savaş motoru: step(state, action) -> olaylar
  ai/ai.ts       Utility + Monte Carlo yapay zekâ
  data/          Sınıflar, yetenekler, düşmanlar (yeni içerik = yeni satır)
  data/story.ts  Hikâye: bölümler, görevler, diyaloglar, seçimler (yeni bölüm = metin yazmak)
  units.ts       Oyuncu/düşman üretimi, TP eğrisi
src/game/      Phaser katmanı: sahneler, arayüz, prosedürel çizimler
tests/         Vitest testleri
scripts/sim.ts Denge simülatörü
```

Motor sadece **olay listesi** üretir (`damage`, `miss`, `status`…); sahne bu olayları sırayla
animasyona çevirir. Bu sayede aynı motor testlerde, simülatörde ve AI aramasında da kullanılır.

## Yol haritası

- [x] **M0** Savaş çekirdeği + testler + denge simülatörü
- [x] **M1** Oynanabilir savaş ekranı, kamp, kayıt, PWA, otomatik yayın
- [ ] **M2** Ekipman ve envanter (silah/zırh/element seçimi), stat puanı dağıtma, isim seçme
- [x] **M3a** Hikâye sistemi + Bölüm 1, Kordere köyü
- [x] **M3b** Bölüm 2: Kül Dağı
- [ ] **M3c** Bölüm 3–6 (Tundra, Mezarlık, Orman, Uçurum)
- [ ] **M4** Arena AI'ı: gerçek MCTS / Expectimax, Web Worker'da; rakip kişilikleri, sıralama
- [ ] **M5** Yoldaş ejderha, ses ve müzik, daha fazla içerik
