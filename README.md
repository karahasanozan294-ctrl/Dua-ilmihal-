# Namaz Vakitleri ve Kur'an-ı Kerim Uygulaması (Mihrab)

Her konuma göre Diyanet uyumlu namaz vakitleri, hassas kıble pusulası, Kur'an-ı Kerim okuyucu, Elif-Bâ ve Tecvid öğrenme stüdyosu, hadis/tefsir/ilmihal kütüphanesi, zikirmatik ve 12 dil desteği sunan çoklu platform (Web/PWA, Android, Wear OS, iOS ve Windows) uygulaması.

## Özellikler

- **Namaz Vakitleri & Kerahat:** `adhan` kütüphanesi ile cihaz içinde çevrimdışı (offline) Diyanet uyumlu vakit hesaplama, temkin ayarları ve aylık imsakiye PDF çıktısı.
- **Kıble Pusulası:** Konum ve cihaz yönelim sensörüne göre gerçek zamanlı kıble yönü.
- **Kur'an-ı Kerim & Tefsir:** Çoklu meal, çevrimdışı ses/ayet desteği ve Hak Dini Tefsir okuyucu.
- **Elif-Bâ & Tecvid Stüdyosu:** Sesli harf, hareke ve tecvid öğrenimi (isteğe bağlı sunucu tabanlı Gemini AI desteğiyle).
- **Kütüphane:** Muhtasar İlmihal, Râmûzü'l-Ehâdîs, Riyâzu's-Sâlihîn, Sahîhayn (Buhârî & Müslim) ve yerleşik PDF kitap okuyucu.
- **Diğer Araçlar:** Zikirmatik, Esmâü'l-Hüsnâ, Dini Günler Takvimi, Tarihte Bugün, mini widget ve 12 dil desteği.

## Kurulum ve Çalıştırma

Gereksinimler: **Node.js 22+**

```bash
npm install --legacy-peer-deps
npm run dev
```

İsteğe bağlı yapay zeka (AI Namaz/Elif-Bâ koçu ve TTS) uç noktaları için `.env.example` dosyasını `.env` olarak kopyalayıp `GEMINI_API_KEY` değerini tanımlayın. Sunucu olmadan çalışan statik Web/PWA, APK, IPA ve Windows EXE sürümlerinde temel özelliklerin tamamı çevrimdışı çalışır.

## Faydalı Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Express + Vite geliştirme sunucusunu başlatır |
| `npm run lint` | TypeScript tip kontrolünü (`tsc --noEmit`) çalıştırır |
| `npm run build` | Üretim web/PWA paketini `dist/` içine derler |
| `npm run cap:sync` | Derlenmiş web paketini Android Capacitor projesine eşitler |
| `npm run cap:sync:ios` | Derlenmiş web paketini iOS Capacitor projesine eşitler |
| `npm run exe:build` | Windows Electron kurulum/portable paketlerini derler |

Android APK oluşturma ve imza anahtarı yönetimi için [GITHUB_APK_REHBERI.md](./GITHUB_APK_REHBERI.md) dosyasına bakın.

## Güvenlik ve Gizlilik

- **Konum verileri:** Namaz vakitleri cihaz içinde hesaplanır; GPS izni verildiğinde koordinatlar yalnızca şehir adını bulmak için HTTPS üzerinden ters geocode servisine (`nominatim.openstreetmap.org`) gönderilir.
- **Yerel depolama:** Ayarlar, favoriler ve zikir sayaçları yalnızca cihazınızdaki `localStorage` ve `IndexedDB` alanlarında tutulur; reklam veya izleme (tracking) SDK'sı bulunmaz.
- **Sunucu güvenliği:** İsteğe bağlı `server.ts` uç noktaları güvenlik başlıkları, IP tabanlı rate limiting, girdi uzunluk sınırları ve temizlenmiş hata yanıtları kullanır.
- **Electron güvenliği:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, harici navigasyon engeli ve kısıtlı izin yöneticisi etkindir.
- **İmza anahtarları:** Geliştirme amaçlı `android/app/mihrab-debug.keystore` yalnızca güncelleme uyumluluğu için korunur. Üretim dağıtımlarında GitHub Secrets (`ANDROID_KEYSTORE_*`) ile özel bir release anahtarı kullanılması önerilir.
