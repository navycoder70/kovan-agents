# Kovan · Beş ajanlı lojistik laboratuvarı

[Simülasyonu aç](https://navycoder70.github.io/kovan-agents/?id=1&lang=tr) · [English](README.md)

Festival başlamadan 280 kg ışık ekipmanını Mercan’dan Kuzey’e götürmen gerekiyor. 74 dakikan ve 205 kredin var. İlk rota hazır olduğunda bir geçit kapanıyor. Ekibin nasıl karar verdiğini adım adım izle.

![Kovan’da değişen rota](docs/desktop.png)

## Beş ajan ne yapıyor?

- **Mira** sınırları bildiriyor, görevi dağıtıyor ve seferi onaylıyor veya durduruyor.
- **Bora** yükün ağırlığına ve gereken donanıma uygun gemileri seçiyor.
- **Lina** açık geçitlerden geçen yolları çıkarıyor.
- **Efe** süre, maliyet ve salımı hesaplıyor. Limitlere uyan teklifleri seçtiğin önceliğe göre sıralıyor.
- **Vera** teklifi denetliyor. Geçit kapanırsa, gemi arızalanırsa veya koşullar değişirse ilk teklifi durdurup yeni plan istiyor.

## Kendin dene

1. İlk senaryoda 4. ve 9. mesajları karşılaştır. Fener ile Bulut arasındaki geçit kapanınca yol üç dakika uzuyor. Maliyet 21 kredi azalırken hesaplanan salım 3,1 kg artıyor.
2. Koşulları değiştirip bütçeyi 20 krediye indir. Karar günlüğünde seferin neden durduğunu ve en yakın teklif için gereken ek bütçeyi incele.
3. Sonuçlar ekranında üç önceliği 100 senaryoda karşılaştır. Sonuçları JSON olarak indirebilir veya tek senaryoyu bağlantıyla paylaşabilirsin.

## Deney ve sınırlar

Varsayılan ayarlarla 98 sefer onaylandı, iki sefer durduruldu. Hız, maliyet ve salım öncelikleriyle toplam 300 koşu yapıldı. Ortalamalar üçünde de onay alan aynı 98 görev üzerinden hesaplandı. [Ham sonuçlar](docs/benchmark.json) ve [mimari](docs/architecture.md) depoda.

Beş ajan, tarayıcıda çalışan kurallarla karar verir. Mesajlar hesaplanan verilerle oluşturulur. Harici dil modeli ve API anahtarı gerekmez. Örnek adalar ve sayılar kurgusaldır. Gerçek deniz yolculuğu için kullanılamaz.

## Geliştirme

Node 22 ve Chrome kurulu bir ortamda `npm ci` ve `npm run dev` çalıştır. Testler için sırasıyla `npm test`, `npm run build`, `npm run browser` kullan. `npm run evaluate` karşılaştırma dosyasını yeniden üretir. GitHub Actions başarılı kontrollerin ardından Pages yayınını yapar.
