# GitHub Üzerinden Mihrab Android APK Oluşturma Rehberi

Bu proje **Capacitor** ve **GitHub Actions** ile doğrudan GitHub üzerinden Android `.apk` dosyası üretecek şekilde yapılandırılmıştır. Bilgisayarınıza Android Studio kurmanıza gerek yoktur.

## Hazırlanan Dosyalar
- `capacitor.config.ts` — Android uygulama kimliği (`com.mihrab.namazvakti`) ve adı (`Mihrab`)
- `.github/workflows/build-apk.yml` — GitHub üzerinde otomatik APK derleme iş akışı (Java 21 + Android SDK 36 + Gradle)
- `scripts/configure-android.mjs` — Konum (Kıble & Vakitler), Bildirim ve Titreşim (Zikirmatik) izinlerini `AndroidManifest.xml` içine otomatik ekleyen betik

## Adım Adım APK Alma

1. **Projeyi GitHub'a Yükleyin**
   - GitHub hesabınızda yeni bir depo (repository) oluşturun (örneğin `mihrab-namaz-vakti`).
   - Bu projenin tüm dosyalarını `.github/workflows/build-apk.yml` dahil olmak üzere `main` (veya `master`) dalına yükleyin (`git push`).

2. **GitHub Actions ile Derlemeyi Başlatın**
   - Dosyaları `main` / `master` dalına gönderdiğinizde derleme otomatik olarak başlar.
   - İsterseniz GitHub deponuzun üst menüsünden **Actions** sekmesine girip sol taraftan **Android APK Oluştur** iş akışını seçerek **Run workflow** düğmesiyle manuel olarak da başlatabilirsiniz.

3. **APK Dosyasını İndirin ve Güncelleyin**
   - İş akışı yeşil tik ile tamamlandığında (genellikle 3-5 dakika sürer) çalışmanın içine tıklayın.
   - Sayfanın altındaki **Artifacts** bölümünden **`Mihrab-Android-APK`** dosyasını indirin.
   - İndirilen `.zip` dosyasını açtığınızda içindeki **`app-debug.apk`** dosyasını doğrudan Android telefonunuza (veya Wear OS saatinize) kurabilirsiniz.
   - **Yüklü Uygulamayı Güncelleme**: Tüm APK derlemeleri artık sabit imza anahtarı (`scripts/mihrab-debug.p12`) ve her derlemede otomatik yükselen sürüm kodu (`versionCode`) ile oluşturulur. Yeni bir APK kurduğunuzda kayıtlı şehriniz, temkin ayarlarınız, takvim notlarınız ve çevrimdışı Kur’an verileriniz silinmeden mevcut uygulamanın üzerine güncelleme yapılır. *(Not: Eğer daha önce eski rastgele imzalı bir APK kurduysanız, ilk geçişte yalnızca bir kez eski uygulamayı kaldırıp bunu kurmanız gerekebilir; bundan sonraki tüm sürümler doğrudan güncellenecektir.)*

---

## Windows Masaüstü (.exe) Oluşturma

Projeye ayrıca Windows 10/11 için hem kurulum gerektirmeyen tek dosya **`.exe`** (`Mihrab-Windows-Portable.exe`) hem de mevcut sürümü ayarları koruyarak güncelleyen kurulum dosyası (`Mihrab-Windows-Kurulum.exe`) desteği eklenmiştir:

- **Yapılandırılan Dosyalar**: `electron/main.cjs`, `electron/preload.cjs`, `electron-builder.json`, `scripts/build-windows-exe.mjs`, `.github/workflows/build-windows-exe.yml`
- **Özellikler**: Tüm namaz vakitleri, canlı **Kerâhat vakitleri** (İşrak, İstivâ, İsfirâr), kapsamlı **Hicri/Miladi Takvim**, **Ramazan İmsakiyesi A4 PDF indirme** (doğrudan `İndirilenler` klasörüne kaydedilir), Kıble pusulası, Zikirmatik, kapsamlı Kur’an-ı Kerim (114 sure, 20 Kurra Hafız, kelime takibi), Hak Dini Tefsiri, Riyâzu’s-Sâlihîn, Muhtasar İlmihal ve 240 sayfalık PDF kitaplık **çevrimdışı** çalışır. Windows sistem tepsisinde sıradaki vakti/kerâhat durumunu gösterir ve Masaüstü Mini Widget penceresi sunar.
- **GitHub Actions ile `.exe` Alma ve Güncelleme**:
  1. Deponuzdaki **Actions** sekmesinden **Windows EXE Oluştur** iş akışını çalıştırın (veya `main`/`master` dalına yüklediğinizde otomatik çalışır).
  2. Tamamlandığında **Artifacts** bölümünden **`Mihrab-Windows-EXE`** paketini indirin.
  3. Kurulumsuz kullanım için **`Mihrab-Windows-Portable.exe`** dosyasına çift tıklayabilir, Başlat Menüsü/Masaüstü kısayolu ile kurulum ve sonraki sürümlerde üzerine güncelleyerek devam etmek için **`Mihrab-Windows-Kurulum.exe`** dosyasını çalıştırabilirsiniz (kayıtlı şehir, temkin ve notlarınız korunur).

---

## iPhone / iPad (.ipa) Oluşturma

Projeye **Capacitor iOS** ve **GitHub Actions (macOS)** üzerinden otomatik **`.ipa`** (`Mihrab-iOS.ipa`) üretme desteği de eklenmiştir:

- **Yapılandırılan Dosyalar**: `scripts/configure-ios.mjs`, `.github/workflows/build-ios.yml`, `capacitor.config.ts`
- **Özellikler**: Tüm namaz vakitleri, canlı Kıble pusulası, Zikirmatik, Kur’an-ı Kerim (20 Kurra Hafız + Besmele + kelime altı canlı ok takibi), Hak Dini Tefsiri, Riyâzu’s-Sâlihîn, Muhtasar İlmihal, 240 sayfalık PDF kitaplık ve iPhone/iPad yerel kilit ekranı vakit bildirimleri (`UNUserNotificationCenter`) dahildir.
- **GitHub Actions ile `.ipa` Alma**:
  1. Deponuzdaki **Actions** sekmesinden **iOS IPA Oluştur** iş akışını çalıştırın (veya `main`/`master` dalına gönderdiğinizde otomatik başlar).
  2. Tamamlandığında **Artifacts** bölümünden **`Mihrab-iOS-IPA`** dosyasını indirip içindeki **`Mihrab-iOS.ipa`** dosyasını çıkarın.
  3. **iPhone/iPad’e Kurulum**: Apple Developer hesabınız yoksa bilgisayarınızdan **Sideloadly**, **AltStore** veya **SideStore** ile ücretsiz Apple ID’nizi kullanarak `.ipa` dosyasını iPhone’unuza kurabilirsiniz (iOS Ayarlar → Genel → VPN ve Aygıt Yönetimi bölümünden güven onayı gerekir). Ücretli Apple Developer sertifikanız varsa GitHub Secrets (`IOS_P12_BASE64`, `IOS_P12_PASSWORD`, `IOS_PROVISION_BASE64`) ekleyerek doğrudan imzalı IPA da üretebilirsiniz.

---

## GitHub Releases Bölümünden Yayınlama (Tek Tıkla veya Etiketle)

Projeye **`.github/workflows/release.yml`** iş akışı eklenmiştir. Bu iş akışı Android APK (`Mihrab-Android.apk`), Windows Kurulum/Taşınabilir EXE (`Mihrab-Windows-Kurulum.exe`, `Mihrab-Windows-Portable.exe`), iOS IPA (`Mihrab-iOS.ipa`) ve Web/PWA paketini (`Mihrab-Web-PWA.zip`) aynı anda derleyip doğrudan deponuzun **Releases** sayfasında yayınlar.

1. **Dosyaları GitHub Deponuza Gönderin**:
   - Projeyi indirip (veya güncelleyip) `.github/workflows/release.yml` dosyası dahil tüm kaynak kodları kendi GitHub deponuza push edin (`main` veya `master` dalına gönderdiğinizde otomatik olarak başlar).
2. **İsteğe Bağlı Manuel Çalıştırma**:
   - **Yöntem A (GitHub Arayüzünden Tek Tıkla):** GitHub deponuzda **Actions** → sol menüden **GitHub Releases Yayınla** → **Run workflow** düğmesine tıklayın (isterseniz `v1.0.0` gibi bir sürüm etiketi yazın veya boş bırakarak otomatik sürüm üretin).
   - **Yöntem B (Sürüm Etiketi ile):** Yerel terminalde `git tag v1.0.0 && git push origin v1.0.0` komutunu çalıştırın.
3. **Yayınlanan Dosyalara Erişin**:
   - İş akışı tamamlandığında deponuzun **Code** sekmesindeki **Releases** bölümünde tüm indirilebilir `.apk`, `.exe`, `.ipa` ve `.zip` dosyaları otomatik olarak yer alacaktır.
