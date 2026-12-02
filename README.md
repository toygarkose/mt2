# Kül ve Yemin

Alacaköy’de başlayan, tek oyunculu, keşif ve gerçek zamanlı 2B savaşa dayalı tarayıcı RPG demosu. Karakter, ilerleme ve envanter tarayıcının yerel deposuna kaydedilir. Her tarayıcı profili ve site adresi ayrı kayıt tutar.

## Geliştirme

Node 22.12+ gerekir.

```sh
npm ci
npm test
npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
npm run build
```

Üretim derlemesi `dist/` klasörüne çıkar. Harici API ve kimlik bilgisi gerekmez.

## Oynanış

Bir sınıf ve hane seçip Alacaköy’e gir. Sedir Patikası’nı aç ve Ocak Kapısı’ndan yola çık. Yere tıklayarak ya da dokunarak yürüyebilirsin. Klavyede WASD veya ok tuşlarıyla yürü, Boşluk ile vur, 1 ile beceri kullan, Q ile iksir iç, E ile ganimet topla. Ekrandaki düğmelerle de aynı işlemleri yapabilirsin. Yaratığa tıklamak otomatik olarak menzile yaklaşır ve temel saldırı yapar.

Topladığın ekipmanı karakter ekranında kuşan, cevherle Hwan’da geliştir ve Mei’den iksir al. Patikanın doğusundaki Yankı Dikilitaşı ikinci aşamada ek düşman çıkarır. Köydeki Yol Hanı canı ve beceri puanını yeniler. Arena isteğe bağlı bir simülasyondur. Hane seçimi karakter kimliğinin parçasıdır.

[Dönem araştırması, kaynakların durumu ve oynanış kararları](docs/2008-deneyim.md)

## Demo dengesi

- Sahadaki düşmanlar menzile girince saldırı alanını gösterir. Beceri ve üçüncü darbe hareketli hedefi iter. Saldırı STR ve silahla, savunma VIT ve zırhla artar. DEX kritik oranını, INT SP kapasitesini etkiler. Sınıf becerisi üç turda bir 8 SP harcar ve sınıfın odak statüsüne göre güçlenir.
- Dikilitaş yarı cana indiğinde iki hareketli yankı avcısı çağırır. Ganimetlerin ihtimalleri ayrı ayrı hesaplanır. Çanta doluysa sahadaki ganimet zaman aşımına kadar yerde kalır.
- Demircide maliyet sırasıyla artar. Başarı oranı +0 → +1 için %100, +8 → +9 için %25’tir. +6'dan itibaren Yankı Kırığı gerekir ve başarısızlık eşyayı parçalar. Alt kademelerde eşya bir kademe düşer.
- Oyun verileri `src/data.js`, savaş `src/combat.js`, ganimet `src/loot.js`, demirci `src/forge.js`, kayıt ve envanter `src/state.js` içinde tutulur. Gerçek multiplayer eklenirse kalıcı kayıt ve ekonomik işlemler sunucuda yürütülmelidir.

[Varlık manifesti](public/art/manifest.json)
