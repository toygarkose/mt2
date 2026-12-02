# Kül ve Yemin

Alacaköy’de başlayan, tek oyunculu ve menü tabanlı tarayıcı RPG demosu. Karakter, ilerleme ve envanter tarayıcının yerel deposuna kaydedilir. Her tarayıcı profili ve site adresi ayrı kayıt tutar.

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

Bir sınıf ve hane seçip köye gir. Sedir Patikası’ndaki Kızıl Dişli Domuz ile başla. Zaferler TP, sikke ve ganimet kazandırır. Ekipmanını karakter ekranında değiştir, çantadaki yedek ekipmanı Hwan’da geliştir ve Mei’den iksir veya cevher al. İkinci seviyede Yankı Dikilitaşı açılır. Arenada kurgusal rakipler itibar kazandırır. Yol Hanı canı ve beceri puanını yeniler. Hane seçimi şu an karakter kimliğinin parçasıdır.

## Referanslar ve tasarım

Metin2 referansından değerlendirilen tür mekanikleri arasında sınıf istatistikleri, ekipman, +9'a kadar geliştirme, taş karşılaşmaları ve ganimet ekonomisi var. Bu demodaki sınıflar, içerik ve denge değerleri proje için yazıldı. Gladiatus referansından değerlendirilen mekanikler menü tabanlı seferler, bekleme süresi, tur raporu, asenkron arena ve pazar. Bunlar demoda üç kısa av, bir eşikli karşılaşma, iki simüle rakip ve bir NPC pazarı olarak bir araya geliyor. Uzun dönem tekrar giriş döngüsü ve müzayede bu demoda yok.

Araştırma erişim kontrolünde [Metin2 TR Wiki](https://tr-wiki.metin2.gameforge.com/), [Metin2 EN Wiki](https://en-wiki.metin2.gameforge.com/), [Metin2 Forum DB](https://db.metin2.forum/en/), [Metin2 Atlas](https://metin2atlas.com/en/wiki/), [Gladiatus](https://gladiatus.gameforge.com/) ve [Webzen](https://company.webzen.com/) ağ geçidinde HTTP 403 ile engellendi. Tarihsel görüntüler ve 2008 değerleri doğrulanamadı. Tasarım değerlendirmesi proje brifindeki mekaniklere ve tür bilgisine dayanır. Görsel dilde sıcak kömür tonları, eskitilmiş altın kenarlar, kare eşya hücreleri ve özgün Doğu Asya dağ köyü çizimi kullanılır.

## Demo dengesi

- Saldırı STR ve silahla, savunma VIT ve zırhla artar. DEX kritik oranını, INT SP kapasitesini etkiler. Sınıf becerisi üç turda bir 8 SP harcar ve sınıfın odak statüsüne göre güçlenir.
- Dikilitaş yarı cana indiğinde iki tur boyunca gölgeler ek hasar verir. Başarıda düşüş tabloları ayrı ayrı zar atar. Dolu çantadaki fazla ganimet yarı fiyatından sikkeye çevrilir.
- Demircide maliyet sırasıyla artar. Başarı oranı +0 → +1 için %100, +8 → +9 için %25’tir. +6'dan itibaren Yankı Kırığı gerekir ve başarısızlık eşyayı parçalar. Alt kademelerde eşya bir kademe düşer.
- Oyun verileri `src/data.js`, savaş `src/combat.js`, ganimet `src/loot.js`, demirci `src/forge.js`, kayıt ve envanter `src/state.js` içinde tutulur. Gerçek multiplayer eklenirse kalıcı kayıt ve ekonomik işlemler sunucuda yürütülmelidir.

[Varlık manifesti](public/art/manifest.json)
