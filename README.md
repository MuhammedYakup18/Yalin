# Yalın 1.2

Yalın, seçtiğin RSS ve Atom yayınlarından günlük bir bülten hazırlayan kişisel haber okuyucudur. iPhone ve Windows’ta çalışır. Sunucu kurman veya ücretli API anahtarı alman gerekmez.

## Önizlemeden geçiş

Eski **Yalin.html** veya **Yalin-Ornek.html** açıkken **Ayarlar → Yedek al** ile seçimlerini kaydet. Canlı sürümü açıp **Önceki seçimlerimi aktar** düğmesiyle bu JSON dosyasını seç. Kurulumu tamamladıysan **Ayarlar → Yedek yükle** yolunu kullan. Geri yükleme hedef cihazdaki verilerin yerini alır. Önizlemenin dokuz örnek yazısı canlı bültene taşınmaz.

## Hızlı başlangıç

| Platform | Kurulum |
| --- | --- |
| iPhone | Ücretsiz [Scriptable](https://apps.apple.com/tr/app/scriptable/id1405459188) uygulamasını kur. [Yalin.scriptable](iPhone/Yalin.scriptable) dosyasını indirip Scriptable ile aç. |
| Windows | Depoyu **Code → Download ZIP** ile indir ve ayıkla. Edge veya Chrome uzantılarında geliştirici modunu aç. **Paketlenmemiş öğe yükle** ile [Windows](Windows) klasörünü seç. |
| Tarayıcı | [Yalin.html](Yalin.html) dosyasını indirip masaüstü tarayıcında aç. Yalnızca tarayıcıdan erişime izin veren yayınlar çalışır. YouTube ve diğer kısıtlı yayınlar için kurulu sürümü kullan. |
| Çevrimdışı örnek | [Yalin-Ornek.html](Yalin-Ornek.html) dosyasını indirip masaüstü tarayıcında aç. Örnek içeriklerle arayüzü dene. |

[Ayrıntılı kurulum ve kullanım rehberi](BASLA.txt)

## HTML’de bağlantı hatası alırsan

Dosyayı indirip doğrudan Edge veya Chrome’da aç. Önizleme, ağ ayarları veya yayıncının tarayıcı erişim kuralları canlı yenilemeyi engelleyebilir. **Yenile** yalnızca doğrudan bağlantıyı tekrar dener. Otomatik kullanım için Windows uzantısı önerilir.

**Yalin.html**, 20 Aralık 2026 tarihinde 49 farklı yayından derlenmiş 70 Türkçe başlık ve kaynak bağlantısı içerir. Bazı başlıkların kısa açıklaması vardır. Yalnızca seçtiğin, henüz verisi alınamamış kaynakların filtrelerine uyan başlıklar **Arşiv** etiketiyle gösterilir. Dosyadaki seçki kendiliğinden güncellenmez ve son başarılı kontrol zamanını değiştirmez.

### Windows üzerinde HTML ile güncel haber alma

1. [ZIP paketini](https://github.com/MuhammedYakup18/Yalin/archive/refs/heads/main.zip) ayıkla. İçindeki **Yalin.html** dosyasını aç. Seçimlerini aktar veya kaynakları seç.
2. **Windows ile getir → Seçimi indir** düğmesiyle aldığın **Yalin-secim.txt** dosyasını **Yayinlari-Getir.cmd** ile aynı klasöre koy. Seçimini değiştirirsen bu dosyayı yenile.
3. **Yayinlari-Getir.cmd** dosyasına çift tıkla. Windows’un yerleşik curl aracı yalnızca listendeki hazır yayınları indirir. İşlem bitene kadar pencereyi açık tut.
4. Bültene dönüp **XML yükle** düğmesiyle **Yayinlar** klasöründeki XML dosyalarını seç. Ctrl+A ile tümünü seçebilirsin. Sonraki güncellemelerde 3 ve 4. adımlar yeterli.

Yardımcı program sunucu açmaz. Liste yalnızca hazır kaynak kimliklerini içerir. Dosya yolları ve HTTPS adresleri derleme sırasında belirlenir. Kişisel RSS adreslerin için uzantıyı kullan. Yalnızca kendi indirdiğin dosyaları içe aktar. Farklı bilgisayarlarda seçim, yedek ve indirilen yayın dosyalarını paylaşırken dikkatli ol.

## Özellikler

- Yapay zekâ, teknoloji, bilim ve ekonomi için 52 hazır yayından seçim yap. **Kaynaklar → Toplu ekle** ile seçtiğin grubu tek dokunuşla aç.
- **Öne çıkanlar** bölümünde okunmamış içeriklere bak. Kişilerim, İlgi alanlarım, Son 24 saat ve Videolar ile bülteni daralt.
- Bir kişinin farklı yayınlarını tek isim altında topla. Blog, YouTube, GitHub, Bluesky ve Mastodon kaynakları ekle.
- Kaynak ve konu filtreleri belirle. Keşfet bölümünde yalnızca seçtiğin yayınlardaki konuları karşılaştır.
- Yazıları çevrimdışı oku. Ayarlarını ve kayıtlarını JSON yedeğiyle diğer cihazına taşı.

**Yenile** tüm etkin yayınları şimdi kontrol eder. Kaynaklar bölümünde tek bir yayını veya sadece hata verenleri yeniden deneyebilirsin. Otomatik kontrol varsayılan olarak iki saatte bir çalışır. Aralığı Ayarlar’dan değiştir veya kapat. Süresi gelen kaynaklar açılışta, uygulamaya dönünce ve ön planda açıkken kontrol edilir. Uygulama kapalıyken indirme yapılmaz.

Sonsuz kaydırma, otomatik oynatma, reklam, bildirim ve okuma süresi sınırı yoktur.

## Gizlilik ve sınırlar

Okuma geçmişi ve tercihler cihazda kalır. Yayınlara doğrudan bağlanıldığı için yayıncılar IP adresini görebilir. Yedekler şifrelenmez. Kişisel yedeklerini depoya ekleme.

Türkçe ve İngilizce kelime kuralları siyasi veya tartışmalı içerikleri elemek için kullanılır. Filtre hatalı sonuç verebilir. X, Instagram ve yapay zekâ servisleri bağlı değildir. Testler platform bağlantılarını simüle eder. Fiziksel cihazlardaki kurulum henüz doğrulanmadı.

## Geliştirme

- `src/core.js` RSS ve Atom ayrıştırıcıyı, konu kurallarını ve puanlamayı içerir.
- `src/sources.json` ilk kurulum için yayın listesidir. Yayın adresleri herkese açıktır.
- `src/platform.js` yerel depolama, ağ ve dosya aktarımını yönetir.
- `src/ios.js` Scriptable köprüsüdür. Derleme sırasında HTML sayfası betiğe gömülür.
- `src/worker.js` uzantı simgesine tıklanınca yerel sekmeyi açar.
- `src/app.js`, `src/art.js` ve `src/style.css` görünümleri ve kullanıcı işlemlerini içerir.
- `src/archive.json` HTML için tarihli, elle düzenlenmiş başlıkları ve kaynak bağlantılarını içerir.
- `src/example.json` yalnızca çevrimdışı örneğe eklenir.

Python 3.9 veya daha yenisiyle proje dizininde `python build.py` çalıştır.
Betik Windows ve iPhone dizinlerini, Windows indirme yardımcısını ve iki HTML sürümünü yeniden üretir.
Kaynakları değiştirmeden dağıtım dizinlerindeki dosyaları düzenleme.
Mevcut kurulum güncellenirken önce kişisel JSON yedeği al.

Test için Node.js ve Playwright gerekir. `npm install --no-save playwright` ve
`npx playwright install chromium` sonrasında `node tests/run.cjs` çalıştır.
CHROME ortam değişkeni özel bir Chromium yürütülebilir dosyasına işaret edebilir.
Testlerde yayın istekleri örnek verilerle karşılanır ve iki platformun
depolama işlemleri taklit edilir. WebView davranışı ve tarayıcı izinlerini
gerçek cihazda ayrıca kontrol et.

## Cihazda kontrol

1. Önce bir yayın seç. İndirme sonrasında kaynağın yanında hata yerine içerik sayısı olmalı.
2. Bir yazıyı kaydet. Uygulamayı kapat ve çevrimdışı yeniden aç. Yazı Kaydedilenler’de kalmalı.
3. Kontrol aralığı dolmadan geri dön. Kaynak kendiliğinden yenilenmemeli. Yenile düğmesiyle aynı gün tekrar kontrol edilebilmeli.
4. Kişisel RSS adresi ekle. Windows'ta alan adı iznini ve iPhone'da doğrudan indirmeyi doğrula.
5. Yedek al ve ayrı bir test profilinde geri yükle. Kaydedilen yazıyı ve filtreleri kontrol et.

## Başvuru

- [Scriptable WebView](https://scriptable.app/docs/reference/webview/)
- [Scriptable ağ istekleri](https://scriptable.app/docs/reference/request/)
- [Scriptable dosyalar](https://scriptable.app/docs/reference/filemanager/)
- [Edge üzerinde yerel uzantı](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)
- [Uzantılarda ağ istekleri](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests)
