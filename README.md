# Yalın

Yalın, seçtiğin RSS ve Atom yayınlarından günlük bir bülten hazırlayan kişisel haber okuyucudur. iPhone ve Windows’ta çalışır. Sunucu kurman veya ücretli API anahtarı alman gerekmez.

## Hızlı başlangıç

| Platform | Kurulum |
| --- | --- |
| iPhone | Ücretsiz [Scriptable](https://apps.apple.com/tr/app/scriptable/id1405459188) uygulamasını kur. [Yalin.scriptable](iPhone/Yalin.scriptable) dosyasını indirip Scriptable ile aç. |
| Windows | Depoyu **Code → Download ZIP** ile indir ve ayıkla. Edge veya Chrome uzantılarında geliştirici modunu aç. **Paketlenmemiş öğe yükle** ile [Windows](Windows) klasörünü seç. |
| Çevrimdışı örnek | [Yalin-Ornek.html](Yalin-Ornek.html) dosyasını indirip masaüstü tarayıcında aç. Örnek içeriklerle arayüzü dene. |

[Ayrıntılı kurulum ve kullanım rehberi](BASLA.txt)

## Özellikler

- Yapay zekâ, teknoloji, bilim ve ekonomi için 23 hazır yayın arasından seçim yap.
- Bir kişinin farklı yayınlarını tek isim altında topla. Blog, YouTube, GitHub, Bluesky ve Mastodon kaynakları ekle.
- Kaynak ve konu filtreleri belirle. Keşfet bölümünde yalnızca seçtiğin yayınlardaki konuları karşılaştır.
- Yazıları çevrimdışı oku. Ayarlarını ve kayıtlarını JSON yedeğiyle diğer cihazına taşı.

Bülten günün ilk açılışında yenilenir. Sonsuz kaydırma, otomatik oynatma, reklam, bildirim ve okuma süresi sınırı yoktur.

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
- `src/example.json` yalnızca çevrimdışı örneğe eklenir.

Python 3.9 veya daha yenisiyle proje dizininde `python build.py` çalıştır.
Betik Windows ve iPhone dizinlerini ve çevrimdışı örneği yeniden üretir.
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
3. Aynı gün uygulamaya geri dön. Başarılı yayına tekrar istek gitmemeli.
4. Kişisel RSS adresi ekle. Windows'ta alan adı iznini ve iPhone'da doğrudan indirmeyi doğrula.
5. Yedek al ve ayrı bir test profilinde geri yükle. Kaydedilen yazıyı ve filtreleri kontrol et.

## Başvuru

- [Scriptable WebView](https://scriptable.app/docs/reference/webview/)
- [Scriptable ağ istekleri](https://scriptable.app/docs/reference/request/)
- [Scriptable dosyalar](https://scriptable.app/docs/reference/filemanager/)
- [Edge üzerinde yerel uzantı](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)
- [Uzantılarda ağ istekleri](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests)
