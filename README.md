<div align="center">
<a href="https://synapicsearch.com" style="text-decoration: none; border: none; display: inline-block;">
  <img
    src="https://synapicsearch.com/icon.png"
    width="100"
    alt="Go"
    style="
      border: none;
      border-radius: 20px;
      display: block;
      overflow: hidden;
    "
  />
</a>

# Synapic


</div>

<div align="center">

**Synapic · Dürüst, bağımsız ve açık kaynak bir arama motoru**

</div>

---

## Hakkında

Synapic; GraphRAG, kuantum PageRank ve niyet tabanlı çok katmanlı skorlamayı birleştiren, açık kaynak kodlu ve reklamsız bir arama motorudur. Klasik anahtar kelime eşlemesinin ötesine geçerek sorgunun **amacını** (gezinti, bilgilendirme, karşılaştırma, nedensellik, zamansal, keşif) tespit eder, sonuçları sekiz farklı katmanda puanlar ve bağlamsal özet üretir.

Mevcut sistem; **85.000.000'ün üzerinde web sayfası URL'si** ve **50.000.000'un üzerinde görsel URL'si** üzerinde arama yapabilen, düzenli olarak crawler altyapısı ile beslenen canlı bir indekse sahiptir.

> Şu anda yalnızca **frontend** bölümü GitLab'a push edilmiştir. Backend ve crawler modülleri yerelde geliştirilmektedir.

---

## Depo

```
https://gitlab.com/openbytelabs/synapic
```

---

## Kullanılan Teknolojiler

Synapic; **Vue**, **Linux**, **Git** ve **Go** teknolojileri kullanılarak geliştirilmiştir. Vue modern ve reaktif bir ön yüz sunarken Go, yüksek performanslı arama motoru ve crawler altyapısını çalıştırır. Tüm servisler Linux üzerinde dağıtılır, kaynak kodu Git ile sürümlendirilir.

---

## Hızlı Kurulum (Frontend)

Projeyi klonlayın, frontend klasörüne girin, bağımlılıkları kurun ve geliştirme sunucusunu başlatın:

```
git clone https://gitlab.com/openbytelabs/synapic.git
cd synapic/frontend
npm install
npm run serve
```

Üretim derlemesini alıp statik olarak servis etmek isterseniz:

```
npm run build
npx serve dist
```

`npm run build` komutu `dist/` klasörüne optimize edilmiş statik dosyaları yazar; `npx serve dist` ise bu klasörü herhangi bir web sunucusu gibi ayağa kaldırır.

---

## Proje Yapısı

Depo üç ana klasörden oluşur.

### frontend · Vue 3 kullanıcı arayüzü

Vue Router ve Pinia ile yönetilen tek sayfa uygulaması. Beş temel sayfa ve birçok composable içerir.

**Sayfalar**

- **HomeView** → Arama kutusu, marka ve ana giriş noktası.
- **ResultsView** → Arama sonuçları; tüm web, görseller, haberler ve videolar sekmeleri; AI özetleri, hesap makinesi ve hava durumu modülleri.
- **SettingsView** → Tema, dil, engellenen siteler, özel bang kısayolları ve prism filtrelerinin yönetimi.
- **ApiView** → API anahtarı üretimi, kota ve kullanım istatistikleri.
- **TermsView** → Kullanım koşulları ve gizlilik metinleri.

**Composable'lar**

- **useBangs** → DuckDuckGo tarzı `!g`, `!yt`, `!gh`, `!w`, `!tw`, `!r`, `!mdn`, `!so`, `!ddg`, `!maps` gibi kısayollar; özel bang tanımı, silme ve geri yükleme desteklidir.
- **usePrisms** → Akademik, görsel ve kullanıcı tanımlı alan adı/TLD filtreleri; her prism kendi rengi ile etiketlenir.
- **useBlockedSites** → Yerel depolamada tutulan engellenen site listesi; sonuçlardan otomatik gizleme.
- **useLocale** → Türkçe ve İngilizce çeviri tabloları, otomatik dil algılama.
- **settings** → Açık/koyu/otomatik tema, kontrast hesabı ve parlaklık ayarı.

API tabanı `https://api.synapicsearch.com` adresini kullanır; tüm istekler Pinia store'ları üzerinden yönetilir.


### Crawler · Go veri toplama altyapısı

Linux üzerinde çalışan, yüksek verimli iki ayrı bot ağı.

- **Web Crawler** → `goquery` ile sayfaları indirir, başlık/açıklama/metin alanlarını ayıklar ve Tantivy indeksine yazar.
- **İmage Crawl** → 10.000 eş zamanlı iş parçacığı ile günde **10 milyon URL** hedefiyle görsel toplar; `seeds.json` ile yönetilir.
- **İndexer (Tantivy)** → Toplanan ham verileri sıkıştırılmış Tantivy indekslerine dönüştürür; backend'in okuduğu Yolları üretir.

---

## Mevcut Veri Büyüklüğü

Synapic dizini şu anda aşağıdaki verileri kapsamaktadır:

- **Web dizini:** 85.000.000'un üzerinde URL kaydı
- **Görsel dizini:** 50.000.000'un üzerinde görsel kaydı

Bu rakamlar crawler altyapısı tarafından sürekli büyütülmekte ve arka planda tazelenmektedir.

---

## Yol Haritası

- Backend ve crawler modüllerinin GitLab'a push edilmesi
- Dağıtık indeks çoğaltma (sharding)
- Çok dilli derin anlamsal skorlama
- Tarayıcı eklentisi ve mobil istemciler

---

## Lisans

Proje açık kaynak kodlu olarak **BSD-3 Clause** lisansı altında sunulmaktadır. Lisans ayrıntıları için depodaki `LICENSE` dosyasına bakınız.

---

### Bu teknolojiler kullanılarak sevgiyle geliştirildi ❤️

<a href="https://www.linux.org/" style="text-decoration: none; border: none;">
<img src="https://www.freepnglogos.com/uploads/linux-png/image-linux-logo-logopedia-fandom-powered-wikia-11.png" width="80" alt="Linux" style="border: none;"/>
</a>
&nbsp;&nbsp;&nbsp;
<a href="https://vuejs.org/" style="text-decoration: none; border: none;">
<img src="https://iconape.com/wp-content/png_logo_vector/vue-js.png" width="80" alt="Vue.js" style="border: none;"/>
</a>
&nbsp;&nbsp;&nbsp;

<a href="https://golang.org" style="text-decoration: none; border: none;">
 <img src="https://freepngdesign.com/content/uploads/images/p3-5-golang-4284886261.png" width="100" alt="Go" style="border: none;"/>
</a>

<a href="https://git-scm.com/" style="text-decoration: none; border: none;">
 <img src="https://cdn.freebiesupply.com/logos/thumbs/2x/git-logo.png" width="100" alt="Go" style="border: none;"/>
</a>

---

<div align="center">

<sub>Synapic · Search honestly.</sub>

</div>
