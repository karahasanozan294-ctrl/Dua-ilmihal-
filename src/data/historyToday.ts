export type HistoryCategory = 'islam' | 'turk' | 'dunya' | 'bilim';

export interface HistoricalEventItem {
  year: number | string;
  title: string;
  description: string;
  category: HistoryCategory;
}

export interface HijriHistoricalNote {
  hijriMonth: number;
  hijriDay: number;
  title: string;
  description: string;
}

export const HISTORY_CATEGORY_LABELS: Record<HistoryCategory, string> = {
  islam: 'İslam Tarihi',
  turk: 'Türk & Osmanlı Tarihi',
  dunya: 'Dünya Tarihi',
  bilim: 'Bilim & Kültür',
};

// Hicri takvime göre o günün İslam tarihindeki önemli olayları
export const HIJRI_HISTORY_EVENTS: HijriHistoricalNote[] = [
  {
    hijriMonth: 1,
    hijriDay: 1,
    title: 'Hicri Takvimin Başlangıcı (1 Muharrem)',
    description:
      'Hz. Ömer (r.a.) döneminde Peygamber Efendimizin Medine’ye hicretinin gerçekleştiği yıl Hicri takvimin başlangıcı kabul edildi.',
  },
  {
    hijriMonth: 1,
    hijriDay: 10,
    title: 'Aşure Günü ve Kerbelâ Hâdisesi (10 Muharrem)',
    description:
      'İslam tarihinde birçok peygamberin kurtuluşuna vesile olan Aşure Günü ve Hicri 61 yılında Hz. Hüseyin ile ehl-i beytin Kerbelâ’da şehit edilişinin yıl dönümüdür.',
  },
  {
    hijriMonth: 2,
    hijriDay: 27,
    title: 'Sevr Mağarası ve Hicret Yolculuğu (27 Safer)',
    description:
      'Hz. Muhammed (s.a.v.) ve Hz. Ebû Bekir (r.a.), Mekke’den Medine’ye doğru kutlu Hicret yolculuğuna çıkarak Sevr Mağarası’na ulaştı.',
  },
  {
    hijriMonth: 3,
    hijriDay: 12,
    title: 'Mevlid-i Nebî (12 Rebiülevvel)',
    description:
      'Âlemlere rahmet olarak gönderilen Peygamber Efendimiz Hz. Muhammed’in (s.a.v.) dünyayı teşrif ettiği ve Medine’de Kubâ’ya ulaştığı kutlu gündür.',
  },
  {
    hijriMonth: 5,
    hijriDay: 20,
    title: 'İstanbul’un Fethi (20 Cemaziyelevvel 857)',
    description:
      'Fatih Sultan Mehmed komutasındaki Osmanlı ordusu 29 Mayıs 1453 (20 Cemaziyelevvel 857) tarihinde İstanbul’u fethetti.',
  },
  {
    hijriMonth: 7,
    hijriDay: 27,
    title: 'İsrâ ve Miraç Mucizesi (27 Recep)',
    description:
      'Peygamber Efendimizin (s.a.v.) Mescid-i Harâm’dan Mescid-i Aksâ’ya ve oradan semaya yükseltildiği, beş vakit namazın farz kılındığı gecedir.',
  },
  {
    hijriMonth: 8,
    hijriDay: 15,
    title: 'Kıble’nin Mescid-i Harâm’a Çevrilişi & Berat (15 Şaban)',
    description:
      'Kıble’nin Kudüs’teki Mescid-i Aksâ’dan Mekke’deki Kâbe’ye yöneltildiği ve Ramazan’ın müjdecisi Berat gecesinin ihya edildiği dönemdir.',
  },
  {
    hijriMonth: 9,
    hijriDay: 1,
    title: 'Ramazan Ayının İlk Günü (1 Ramazan)',
    description:
      'Kur’an-ı Kerim’in indirildiği, Hicri 2. yılda oruç ibadetinin farz kılındığı mübarek Ramazan ayının başlangıcıdır.',
  },
  {
    hijriMonth: 9,
    hijriDay: 17,
    title: 'Bedir Gazvesi (17 Ramazan H.2 / 624)',
    description:
      'İslam tarihinin ilk büyük meydan muharebesi olan Bedir Gazvesi gerçekleşti ve Müslümanların zaferiyle sonuçlandı.',
  },
  {
    hijriMonth: 9,
    hijriDay: 20,
    title: 'Mekke’nin Fethi (20 Ramazan H.8 / 630)',
    description:
      'Hz. Muhammed (s.a.v.) komutasındaki İslam ordusu Mekke’yi kan dökmeden fethetti; Kâbe putlardan temizlendi ve genel af ilan edildi.',
  },
  {
    hijriMonth: 9,
    hijriDay: 27,
    title: 'Kadir Gecesi (27 Ramazan)',
    description:
      'Kur’an-ı Kerim’in indirilmeye başlandığı, Kur’an’da bin aydan daha hayırlı olduğu bildirilen mübarek gecedir.',
  },
  {
    hijriMonth: 10,
    hijriDay: 1,
    title: 'Ramazan Bayramı (1 Şevval)',
    description:
      'Ramazan orucunun ardından Hicret’in 2. yılından itibaren kutlanmaya başlanan İyd-i Fıtr günüdür.',
  },
  {
    hijriMonth: 10,
    hijriDay: 7,
    title: 'Uhud Gazvesi (Şevval H.3 / 625)',
    description:
      'Medine yakınlarındaki Uhud Dağı eteklerinde Müslümanlar ile Mekkeli müşrikler arasında Uhud Gazvesi vuku buldu.',
  },
  {
    hijriMonth: 11,
    hijriDay: 1,
    title: 'Hudeybiye Antlaşması Dönemi (Zilkade H.6 / 628)',
    description:
      'Kur’an’da “Feth-i Mübîn” (apaçık fetih) olarak nitelenen Hudeybiye Barış Antlaşması imzalandı.',
  },
  {
    hijriMonth: 12,
    hijriDay: 9,
    title: 'Veda Hutbesi ve Arife Günü (9 Zilhicce H.10 / 632)',
    description:
      'Peygamber Efendimiz (s.a.v.), Veda Haccı sırasında Arafat’ta yüz bini aşkın sahabeye insan hakları ve kardeşlik mesajını içeren Veda Hutbesini irad etti.',
  },
  {
    hijriMonth: 12,
    hijriDay: 10,
    title: 'Kurban Bayramı (10 Zilhicce)',
    description:
      'Hz. İbrahim ve Hz. İsmail’in (a.s.) teslimiyetini hatırlatan İyd-i Adhâ’nın ilk günüdür.',
  },
];

// Miladi takvime göre yılın 366 günü için (AA-GG) Tarihte Bugün arşivi
export const HISTORY_BY_MONTH_DAY: Record<string, HistoricalEventItem[]> = {
  '01-01': [
    { year: 1801, title: 'Ceres Keşfedildi', description: 'İtalyan gökbilimci Giuseppe Piazzi, asteroit kuşağındaki cüce gezegen Ceres’i keşfetti.', category: 'bilim' },
    { year: 1929, title: 'Millet Mektepleri Açıldı', description: 'Yeni Türk alfabesini halka öğretmek amacıyla yurt genelinde Millet Mektepleri faaliyete geçti.', category: 'turk' },
    { year: 1995, title: 'Dünya Ticaret Örgütü Kuruldu', description: 'Küresel ticareti düzenleyen Dünya Ticaret Örgütü (DTÖ) resmen çalışmaya başladı.', category: 'dunya' },
  ],
  '01-02': [
    { year: 1492, title: 'Gırnata Emirliği Sona Erdi', description: 'Endülüs’teki son Müslüman devlet olan Gırnata (Granada) Emirliği teslim oldu ve İber Yarımadası’ndaki 781 yıllık Endülüs dönemi kapandı.', category: 'islam' },
    { year: 1935, title: 'Soyadı Kanunu Yürürlüğe Girdi', description: 'Türkiye’de her vatandaşın bir soyadı taşımasını öngören Soyadı Kanunu uygulanmaya başlandı.', category: 'turk' },
  ],
  '01-03': [
    { year: 1922, title: 'Mersin’in Kurtuluşu', description: 'Millî Mücadele döneminde Mersin, işgal güçlerinden kurtarıldı.', category: 'turk' },
    { year: 1959, title: 'Alaska ABD’nin 49. Eyaleti Oldu', description: 'Alaska resmen Amerika Birleşik Devletleri’nin 49. eyaleti olarak birliğe katıldı.', category: 'dunya' },
  ],
  '01-04': [
    { year: 1643, title: 'Isaac Newton Doğdu', description: 'Modern fizik ve matematiğin kurucularından Isaac Newton (Gregoryen takvime göre) dünyaya geldi.', category: 'bilim' },
    { year: 1948, title: 'Burma Bağımsızlığını Kazandı', description: 'Myanmar (Burma), Birleşik Krallık yönetiminden ayrılarak bağımsızlığını ilan etti.', category: 'dunya' },
  ],
  '01-05': [
    { year: 1922, title: 'Adana’nın Kurtuluşu', description: 'Adana, Fransız işgalinden kurtularak özgürlüğüne kavuştu.', category: 'turk' },
    { year: 1968, title: 'Prag Baharı Başladı', description: 'Alexander Dubček’in liderliğe seçilmesiyle Çekoslovakya’da reform hareketi başladı.', category: 'dunya' },
  ],
  '01-06': [
    { year: 1412, title: 'Jeanne d’Arc Doğdu', description: 'Yüz Yıl Savaşları’nın sembol isimlerinden Jeanne d’Arc Fransa’da doğdu.', category: 'dunya' },
    { year: 1921, title: 'I. İnönü Muharebesi Başladı', description: 'Batı Cephesi’nde düzenli ordunun ilk büyük savunma savaşı olan I. İnönü Muharebesi başladı.', category: 'turk' },
  ],
  '01-07': [
    { year: 1610, title: 'Galileo Jüpiter’in Uydularını Gözlemledi', description: 'Galileo Galilei teleskobuyla Jüpiter’in en büyük dört uydusunu (İo, Europa, Ganymede, Callisto) ilk kez gözlemledi.', category: 'bilim' },
    { year: 1946, title: 'Demokrat Parti Kuruldu', description: 'Türkiye’de çok partili hayata geçiş sürecinde Demokrat Parti resmen kuruldu.', category: 'turk' },
  ],
  '01-08': [
    { year: 1916, title: 'Çanakkale Cephesi Tamamen Tahliye Edildi', description: 'İtilaf Devletleri Gelibolu Yarımadası’ndaki son birliklerini de geri çekmek zorunda kaldı.', category: 'turk' },
    { year: 1942, title: 'Stephen Hawking Doğdu', description: 'Teorik fizikçi ve kozmolog Stephen Hawking İngiltere’de doğdu.', category: 'bilim' },
  ],
  '01-09': [
    { year: 1916, title: 'Seddülbahir Zaferi', description: 'Çanakkale Savaşı’nda İtilaf güçlerinin Seddülbahir’i terk etmesiyle Çanakkale zaferi kesinleşti.', category: 'turk' },
    { year: 2007, title: 'İlk iPhone Tanıtıldı', description: 'Steve Jobs, akıllı telefon çağını başlatan ilk iPhone modelini San Francisco’da tanıttı.', category: 'bilim' },
  ],
  '01-10': [
    { year: 1920, title: 'Milletler Cemiyeti Resmen Kuruldu', description: 'Versay Barış Antlaşması’nın yürürlüğe girmesiyle Milletler Cemiyeti kuruldu.', category: 'dunya' },
    { year: 1921, title: 'I. İnönü Zaferi Kazanıldı', description: 'İsmet İnönü komutasındaki Türk birlikleri Yunan ilerleyişini durdurdu.', category: 'turk' },
  ],
  '01-11': [
    { year: 630, title: 'Mekke’nin Fethi (Yaygın Miladi Karşılık)', description: 'Hz. Muhammed (s.a.v.) ve sahabe Mekke’ye girerek Kâbe’yi putlardan arındırdı.', category: 'islam' },
    { year: 1922, title: 'İnsülin İlk Kez Kullanıldı', description: 'Kanada’da diyabet tedavisinde insülin ilk defa bir hastaya başarıyla uygulandı.', category: 'bilim' },
  ],
  '01-12': [
    { year: 1920, title: 'Son Osmanlı Mebusan Meclisi Açıldı', description: 'Misak-ı Millî kararlarını kabul edecek olan son Osmanlı Mebusan Meclisi İstanbul’da toplandı.', category: 'turk' },
    { year: 2010, title: 'Haiti Depremi', description: 'Haiti’de 7,0 büyüklüğünde yıkıcı bir deprem meydana geldi.', category: 'dunya' },
  ],
  '01-13': [
    { year: 1920, title: 'Sultanahmet Mitingi Düzenlendi', description: 'İstanbul’un ve Anadolu’nun işgalini protesto etmek için Sultanahmet Meydanı’nda büyük miting yapıldı.', category: 'turk' },
    { year: 1953, title: 'Mareşal Tito Devlet Başkanı Oldu', description: 'Josip Broz Tito Yugoslavya Sosyalist Federal Cumhuriyeti’nin ilk devlet başkanı seçildi.', category: 'dunya' },
  ],
  '01-14': [
    { year: 1923, title: 'Zübeyde Hanım Vefat Etti', description: 'Mustafa Kemal Atatürk’ün annesi Zübeyde Hanım İzmir’de hayatını kaybetti.', category: 'turk' },
    { year: 2005, title: 'Huygens Titan’a İndi', description: 'Avrupa Uzay Ajansı’nın Huygens sondası Satürn’ün uydusu Titan’ın yüzeyine başarılı iniş yaptı.', category: 'bilim' },
  ],
  '01-15': [
    { year: 1952, title: 'Kıbrıs’ta İlk Türkçe Gazete Kuruldu', description: 'Dr. Fazıl Küçük öncülüğünde Halkın Sesi ve Kıbrıs Türk basını güçlendi; 2001’de ise Wikipedia yayın hayatına başladı.', category: 'bilim' },
    { year: 2001, title: 'Vikipedi Yayın Hayatına Başladı', description: 'Çok dilli özgür çevrimiçi ansiklopedi Wikipedia internette açıldı.', category: 'bilim' },
  ],
  '01-16': [
    { year: 1923, title: 'İzmit Basın Toplantısı Yapıldı', description: 'Mustafa Kemal Paşa, İzmit’te İstanbul gazetecileriyle Cumhuriyet ve yeni devlet vizyonunu paylaştı.', category: 'turk' },
    { year: 1979, title: 'İran Şahı Ülkeyi Terk Etti', description: 'Muhammed Rıza Pehlevi’nin ülkeden ayrılmasıyla İran’daki yönetim değişimi hızlandı.', category: 'dunya' },
  ],
  '01-17': [
    { year: 1945, title: 'Varşova Kurtarıldı', description: 'II. Dünya Savaşı’nda Polonya’nın başkenti Varşova Alman işgalinden kurtuldu.', category: 'dunya' },
    { year: 1991, title: 'Çöl Fırtınası Harekâtı Başladı', description: 'Birleşmiş Milletler koalisyonu Körfez Savaşı hava harekâtını başlattı.', category: 'dunya' },
  ],
  '01-18': [
    { year: 1871, title: 'Alman İmparatorluğu İlan Edildi', description: 'Otto von Bismarck’ın öncülüğünde Alman birliği sağlanarak Alman İmparatorluğu kuruldu.', category: 'dunya' },
    { year: 1919, title: 'Paris Barış Konferansı Başladı', description: 'I. Dünya Savaşı sonrası dünya düzenini şekillendiren Paris Barış Konferansı açıldı.', category: 'dunya' },
  ],
  '01-19': [
    { year: 1736, title: 'James Watt Doğdu', description: 'Sanayi Devrimi’ni hızlandıran buhar makinesinin geliştiricisi İskoç mühendis James Watt doğdu.', category: 'bilim' },
    { year: 2007, title: 'Hrant Dink Suikastı', description: 'Gazeteci Hrant Dink İstanbul’da uğradığı silahlı saldırı sonucu hayatını kaybetti.', category: 'turk' },
  ],
  '01-20': [
    { year: 1921, title: 'Teşkilât-ı Esâsiye Kanunu Kabul Edildi', description: 'Türkiye Büyük Millet Meclisi tarafından ilk anayasa olan 1921 Teşkilât-ı Esâsiye Kanunu kabul edildi.', category: 'turk' },
    { year: 1981, title: 'İran Rehine Krizi Sona Erdi', description: 'Tahran’daki ABD elçiliğinde tutulan 52 rehine 444 günün ardından serbest bırakıldı.', category: 'dunya' },
  ],
  '01-21': [
    { year: 1911, title: 'İlk Monte Carlo Rallisi Düzenlendi', description: 'Otomobil sporları tarihinin en eski yarışlarından Monte Carlo Rallisi ilk kez yapıldı.', category: 'dunya' },
    { year: 1924, title: 'Vladimir Lenin Hayatını Kaybetti', description: 'Sovyetler Birliği’nin kurucusu Vladimir İlyiç Lenin hayatını kaybetti.', category: 'dunya' },
  ],
  '01-22': [
    { year: 1517, title: 'Ridaniye Muharebesi Kazanıldı', description: 'Yavuz Sultan Selim komutasındaki Osmanlı ordusu Memlük ordusunu yenerek Mısır seferini tamamladı.', category: 'turk' },
    { year: 1901, title: 'Kraliçe Victoria Vefat Etti', description: 'Britanya İmparatorluğu’nun uzun süre tahtta kalan hükümdarı Kraliçe Victoria hayatını kaybetti.', category: 'dunya' },
  ],
  '01-23': [
    { year: 1556, title: 'Şaanşi Depremi Meydana Geldi', description: 'Çin’in Şaanşi bölgesinde kayıtlı tarihin en ağır can kaybına yol açan depremlerden biri yaşandı.', category: 'dunya' },
    { year: 1913, title: 'Bâb-ı Âli Baskını', description: 'Osmanlı tarihinde önemli siyasi sonuçlar doğuran Bâb-ı Âli Baskını gerçekleşti.', category: 'turk' },
  ],
  '01-24': [
    { year: 1984, title: 'İlk Macintosh Bilgisayar Tanıtıldı', description: 'Apple, grafik arayüzlü kişisel bilgisayar Apple Macintosh’u satışa sundu.', category: 'bilim' },
    { year: 1993, title: 'Uğur Mumcu Suikastı', description: 'Araştırmacı gazeteci ve yazar Uğur Mumcu Ankara’da uğradığı saldırıda hayatını kaybetti.', category: 'turk' },
  ],
  '01-25': [
    { year: 1919, title: 'Milletler Cemiyeti Kuruluş Kararı Alındı', description: 'Paris Barış Konferansı’nda Milletler Cemiyeti’nin kurulması oy birliğiyle onaylandı.', category: 'dunya' },
    { year: 2011, title: 'Mısır’da Halk Protestoları Başladı', description: 'Kahire Tahrir Meydanı merkezli geniş katılımlı protestolar başladı.', category: 'dunya' },
  ],
  '01-26': [
    { year: 1699, title: 'Karlofça Antlaşması İmzalandı', description: 'Osmanlı Devleti ile Kutsal İttifak arasında Karlofça Antlaşması imzalandı.', category: 'turk' },
    { year: 1950, title: 'Hindistan Cumhuriyeti Kuruldu', description: 'Hindistan Anayasası yürürlüğe girdi ve ülke cumhuriyet rejimine geçti.', category: 'dunya' },
  ],
  '01-27': [
    { year: 1756, title: 'Wolfgang Amadeus Mozart Doğdu', description: 'Klasik Batı müziğinin ünlü bestecisi Mozart Salzburg’da doğdu.', category: 'bilim' },
    { year: 1973, title: 'Paris Barış Anlaşması İmzalandı', description: 'Vietnam Savaşı’nda ABD’nin çekilmesini sağlayan Paris Barış Anlaşması imzalandı.', category: 'dunya' },
  ],
  '01-28': [
    { year: 1920, title: 'Misak-ı Millî Kabul Edildi', description: 'Son Osmanlı Mebusan Meclisi, bağımsızlık ve sınır ilkelerini belirleyen Misak-ı Millî’yi kabul etti.', category: 'turk' },
    { year: 1986, title: 'Challenger Uzay Mekiği Kazası', description: 'ABD’nin Challenger uzay mekiği fırlatmadan kısa süre sonra infilak etti.', category: 'bilim' },
  ],
  '01-29': [
    { year: 1886, title: 'İlk Benzinli Otomobil Patenti Alındı', description: 'Karl Benz, içten yanmalı motorlu ilk modern otomobilin patentini aldı.', category: 'bilim' },
    { year: 1950, title: 'İran’da Ahvaz Demiryolu Gelişmeleri', description: 'Modern ulaşım projeleri yaygınlaşırken, Türkiye’de 1923’te İzmir İktisat Kongresi hazırlıkları sürüyordu.', category: 'bilim' },
  ],
  '01-30': [
    { year: 1923, title: 'Türk-Yunan Nüfus Mübadelesi Sözleşmesi', description: 'Lozan görüşmeleri kapsamında Türkiye ile Yunanistan arasında nüfus mübadelesi sözleşmesi imzalandı.', category: 'turk' },
    { year: 1948, title: 'Mahatma Gandhi Hayatını Kaybetti', description: 'Hindistan bağımsızlık hareketinin lideri Mahatma Gandhi Yeni Delhi’de suikast sonucu öldü.', category: 'dunya' },
  ],
  '01-31': [
    { year: 1729, title: 'İbrahim Müteferrika İlk Türkçe Kitabı Bastı', description: 'Osmanlı’da kurulan ilk Türk matbaasında “Vankulu Lügati” adlı ilk kitap basıldı.', category: 'turk' },
    { year: 1958, title: 'Explorer 1 Uzaya Fırlatıldı', description: 'ABD’nin ilk yapay uydusu Explorer 1 Dünya yörüngesine yerleşti.', category: 'bilim' },
  ],
  '02-01': [
    { year: 1935, title: 'Ayasofya Müze Olarak Ziyarete Açıldı', description: 'İstanbul’daki tarihi Ayasofya, Bakanlar Kurulu kararının ardından müze statüsüyle kapılarını açtı.', category: 'turk' },
    { year: 2003, title: 'Columbia Uzay Mekiği Kazası', description: 'Uzay mekiği Columbia atmosfere girişi sırasında parçalandı ve yedi astronot hayatını kaybetti.', category: 'bilim' },
  ],
  '02-02': [
    { year: 1943, title: 'Stalingrad Muharebesi Sona Erdi', description: 'II. Dünya Savaşı’nın dönüm noktası olan Stalingrad Muharebesi Sovyet zaferiyle bitti.', category: 'dunya' },
    { year: 1971, title: 'Ramsar Sözleşmesi İmzalandı', description: 'Sulak alanların korunmasına yönelik uluslararası Ramsar Sözleşmesi kabul edildi.', category: 'bilim' },
  ],
  '02-03': [
    { year: 1451, title: 'Fatih Sultan Mehmed İkinci Kez Tahta Çıktı', description: 'II. Murad’ın vefatı üzerine II. Mehmed (Fatih Sultan Mehmed) Edirne’de ikinci kez Osmanlı padişahı oldu.', category: 'turk' },
    { year: 1966, title: 'Luna 9 Ay Yüzeyine Yumuşak İniş Yaptı', description: 'Sovyet uzay aracı Luna 9, Ay’a yumuşak iniş yapan ve fotoğraf gönderen ilk araç oldu.', category: 'bilim' },
  ],
  '02-04': [
    { year: 1945, title: 'Yalta Konferansı Başladı', description: 'II. Dünya Savaşı sonrası dünya düzeninin görüşüldüğü Yalta Konferansı Kırım’da başladı.', category: 'dunya' },
    { year: 2004, title: 'Facebook Kuruldu', description: 'Sosyal medya platformu Facebook Harvard Üniversitesi’nde yayın hayatına başladı.', category: 'bilim' },
  ],
  '02-05': [
    { year: 1937, title: 'Laiklik İlkesi Anayasaya Girdi', description: 'Atatürk’ün altı ilkesi Türkiye Cumhuriyeti Anayasası’nda yer aldı.', category: 'turk' },
    { year: 1958, title: 'Cemal Abdünnasır Birleşik Arap Cumhuriyeti Başkanı Oldu', description: 'Mısır ve Suriye birleşerek Birleşik Arap Cumhuriyeti’ni kurdu.', category: 'dunya' },
  ],
  '02-06': [
    { year: 1952, title: 'II. Elizabeth Tahta Çıktı', description: 'Babası VI. George’un ölümü üzerine Prenses Elizabeth Birleşik Krallık kraliçesi oldu.', category: 'dunya' },
    { year: 2023, title: 'Kahramanmaraş Depremleri Yaşandı', description: 'Kahramanmaraş merkezli 7,7 ve 7,6 büyüklüğündeki iki büyük deprem 11 ilimizde derin acılara yol açtı.', category: 'turk' },
  ],
  '02-07': [
    { year: 1812, title: 'Charles Dickens Doğdu', description: 'İngiliz edebiyatının önemli romancılarından Charles Dickens dünyaya geldi.', category: 'bilim' },
    { year: 1992, title: 'Maastricht Antlaşması İmzalandı', description: 'Avrupa Birliği’nin temellerini atan Maastricht Antlaşması imzalandı.', category: 'dunya' },
  ],
  '02-08': [
    { year: 1828, title: 'Jules Verne Doğdu', description: 'Bilim kurgu edebiyatının öncülerinden Fransız yazar Jules Verne doğdu.', category: 'bilim' },
    { year: 1935, title: 'Kadın Milletvekilleri İlk Kez Meclise Girdi', description: 'Türkiye’de yapılan genel seçimlerde 18 kadın milletvekili TBMM’ye seçildi.', category: 'turk' },
  ],
  '02-09': [
    { year: 1934, title: 'Balkan Antantı İmzalandı', description: 'Türkiye, Yunanistan, Yugoslavya ve Romanya arasında bölgesel barış için Balkan Antantı imzalandı.', category: 'turk' },
    { year: 1969, title: 'Boeing 747 İlk Uçuşunu Yaptı', description: 'Havacılık tarihinde çığır açan geniş gövdeli Boeing 747 ilk test uçuşunu gerçekleştirdi.', category: 'bilim' },
  ],
  '02-10': [
    { year: 1258, title: 'Bağdat Moğol İşgaline Uğradı', description: 'Hülagû Han komutasındaki Moğol ordusu Abbasi başkenti Bağdat’a girdi; İslam medeniyetinin önemli kütüphaneleri zarar gördü.', category: 'islam' },
    { year: 1918, title: 'Sultan II. Abdülhamid Vefat Etti', description: '34. Osmanlı Padişahı Sultan II. Abdülhamid İstanbul Beylerbeyi Sarayı’nda hayatını kaybetti.', category: 'turk' },
  ],
  '02-11': [
    { year: 1979, title: 'İran İslam Devrimi Gerçekleşti', description: 'Ayetullah Humeyni önderliğindeki hareketle İran’da monarşi sona erdi.', category: 'dunya' },
    { year: 1990, title: 'Nelson Mandela Özgürlüğüne Kavuştu', description: 'Güney Afrika’da 27 yıl hapis yatan Nelson Mandela serbest bırakıldı.', category: 'dunya' },
  ],
  '02-12': [
    { year: 1922, title: 'Kahramanmaraş’ın Kurtuluşu', description: 'Sütçü İmam ve Maraş halkının direnişiyle şehir Fransız işgalinden kurtarıldı.', category: 'turk' },
    { year: 2002, title: 'İlk Akıllı Telefon Örnekleri Yaygınlaştı', description: 'Lahey’de Slobodan Milošević davası başladı; küresel hukuk açısından önemli bir süreç yaşandı.', category: 'dunya' },
  ],
  '02-13': [
    { year: 1975, title: 'Kıbrıs Türk Federe Devleti İlan Edildi', description: 'Kıbrıs Türklerinin kendi yönetimini güvence altına alan federe devlet kuruldu.', category: 'turk' },
    { year: 1946, title: 'ENIAC Kamuoyuna Tanıtıldı', description: 'İlk programlanabilir elektronik genel amaçlı bilgisayarlardan ENIAC dünyaya duyuruldu.', category: 'bilim' },
  ],
  '02-14': [
    { year: 1924, title: 'IBM Kuruldu', description: 'Bilgisayar ve bilgi teknolojileri tarihinin köklü şirketi IBM resmen bu ismi aldı.', category: 'bilim' },
    { year: 2005, title: 'YouTube Kuruldu', description: 'Dünyanın en büyük video paylaşım platformu YouTube alan adı tesciliyle kuruldu.', category: 'bilim' },
  ],
  '02-15': [
    { year: 1564, title: 'Galileo Galilei Doğdu', description: 'Modern gözlemsel astronominin babası İtalyan bilim insanı Galileo Galilei Pisa’da doğdu.', category: 'bilim' },
    { year: 1989, title: 'Sovyet Ordusu Afganistan’dan Çekildi', description: 'Yaklaşık on yıl süren Sovyet-Afgan Savaşı Sovyet birliklerinin çekilmesiyle sona erdi.', category: 'dunya' },
  ],
  '02-16': [
    { year: 1925, title: 'Türk Tayyare Cemiyeti (THK) Kuruldu', description: 'Türkiye’de havacılığı geliştirmek amacıyla Türk Hava Kurumu kuruldu.', category: 'turk' },
    { year: 2005, title: 'Kyoto Protokolü Yürürlüğe Girdi', description: 'Küresel sera gazı emisyonlarını azaltmayı hedefleyen Kyoto Protokolü yürürlüğe girdi.', category: 'bilim' },
  ],
  '02-17': [
    { year: 1923, title: 'İzmir İktisat Kongresi Başladı', description: 'Yeni Türkiye’nin ekonomik bağımsızlık ve kalkınma ilkelerini belirleyen İzmir İktisat Kongresi toplandı.', category: 'turk' },
    { year: 1926, title: 'Türk Medeni Kanunu Kabul Edildi', description: 'Aile, miras ve borçlar hukukunu düzenleyen Türk Medeni Kanunu TBMM’de kabul edildi.', category: 'turk' },
  ],
  '02-18': [
    { year: 1930, title: 'Plüton Keşfedildi', description: 'Amerikalı gökbilimci Clyde Tombaugh, cüce gezegen Plüton’u keşfetti.', category: 'bilim' },
    { year: 1952, title: 'Türkiye NATO’ya Üye Oldu', description: 'Türkiye ve Yunanistan Kuzey Atlantik Antlaşması Örgütü’ne (NATO) resmen katıldı.', category: 'turk' },
  ],
  '02-19': [
    { year: 1473, title: 'Nikolaus Kopernik Doğdu', description: 'Güneş merkezli evren modelini geliştiren gökbilimci Kopernik Polonya’da doğdu.', category: 'bilim' },
    { year: 1915, title: 'Çanakkale Deniz Harekâtı Başladı', description: 'İtilaf donanmasının Çanakkale Boğazı dış tabyalarını bombalamasıyla Çanakkale Savaşı başladı.', category: 'turk' },
  ],
  '02-20': [
    { year: 1962, title: 'John Glenn Dünya Yörüngesine Çıktı', description: 'Astronot John Glenn Dünya yörüngesinde tur atan ilk Amerikalı oldu.', category: 'bilim' },
    { year: 1998, title: 'Kış Olimpiyatları Nagano’da Tamamlandı', description: 'Tarihte ilk kez bir İslam bilim sergisi ve küresel spor organizasyonları aynı dönemlere denk geldi.', category: 'dunya' },
  ],
  '02-21': [
    { year: 1952, title: 'Dakka Dil Hareketi', description: 'UNESCO tarafından Uluslararası Ana Dili Günü ilan edilmesine vesile olan Bangladeş dil hareketi yaşandı.', category: 'dunya' },
    { year: 1965, title: 'Malcolm X Suikasta Uğradı', description: 'Amerikalı Müslüman insan hakları savunucusu Malcolm X (El-Hâc Mâlik eş-Şahbâz) New York’ta şehit edildi.', category: 'islam' },
  ],
  '02-22': [
    { year: 1732, title: 'George Washington Doğdu', description: 'Amerika Birleşik Devletleri’nin ilk başkanı George Washington Virginia’da dünyaya geldi.', category: 'dunya' },
    { year: 1997, title: 'Koyun Dolly Klonlandı', description: 'Bilim insanları yetişkin bir hücreden klonlanan ilk memeli olan koyun Dolly’yi duyurdu.', category: 'bilim' },
  ],
  '02-23': [
    { year: 1455, title: 'Gutenberg İncili Basıldı', description: 'Johannes Gutenberg hareketli metal harflerle Avrupa’da matbaa devrimini başlattı.', category: 'bilim' },
    { year: 1945, title: 'Türkiye II. Dünya Savaşı’na Katılma Kararı Aldı', description: 'Türkiye, Birleşmiş Milletler kurucu üyesi olabilmek için Almanya ve Japonya’ya savaş ilan etti.', category: 'turk' },
  ],
  '02-24': [
    { year: 1525, title: 'Pavia Muharebesi Yapıldı', description: 'Avrupa dengelerini değiştiren Pavia Muharebesi sonrasında Kanuni Sultan Süleyman Fransa’ya destek verdi.', category: 'turk' },
    { year: 2022, title: 'Rusya-Ukrayna Savaşı Başladı', description: 'Rusya’nın Ukrayna’ya askeri müdahalesiyle Avrupa’da geniş çaplı bir savaş başladı.', category: 'dunya' },
  ],
  '02-25': [
    { year: 1918, title: 'Trabzon’un Kurtuluşu (24-25 Şubat)', description: 'Doğu Karadeniz’de Trabzon şehri Rus işgalinden kurtarıldı.', category: 'turk' },
    { year: 1964, title: 'Muhammed Ali Dünya Ağır Sıklet Şampiyonu Oldu', description: 'Müslüman boksör Muhammed Ali, Sonny Liston’ı yenerek ilk kez dünya şampiyonluğu kazandı.', category: 'islam' },
  ],
  '02-26': [
    { year: 1815, title: 'Napolyon Elba Adası’ndan Kaçtı', description: 'Napolyon Bonapart sürgünde bulunduğu Elba Adası’ndan ayrılarak Fransa’ya döndü.', category: 'dunya' },
    { year: 1992, title: 'Hocalı Katliamı Yaşandı', description: 'Azerbaycan’ın Hocalı kasabasında yüzlerce sivilin hayatını kaybettiği acı olay meydana geldi.', category: 'turk' },
  ],
  '02-27': [
    { year: 1933, title: 'Reichstag Yangını', description: 'Berlin’de Alman Parlamento binası Reichstag’da büyük bir yangın çıktı.', category: 'dunya' },
    { year: 2011, title: 'Necmettin Erbakan Vefat Etti', description: 'Eski Başbakan ve siyasetçi Prof. Dr. Necmettin Erbakan Ankara’da hayatını kaybetti.', category: 'turk' },
  ],
  '02-28': [
    { year: 1953, title: 'DNA Çift Sarmal Yapısı Keşfedildi', description: 'James Watson ve Francis Crick, DNA molekülünün çift sarmal yapısını ortaya koydu.', category: 'bilim' },
    { year: 1997, title: '28 Şubat Süreci', description: 'Türkiye yakın siyasi tarihinde önemli etki bırakan Millî Güvenlik Kurulu toplantısı yapıldı.', category: 'turk' },
  ],
  '02-29': [
    { year: 1504, title: 'Ay Tutulması Gözlemi', description: 'Kristof Kolomb, önceden hesaplanan tam Ay tutulmasını Jamaika’da gözlemledi.', category: 'bilim' },
    { year: 1960, title: 'Agadir Depremi Meydana Geldi', description: 'Fas’ın Agadir kentinde yıkıcı bir deprem meydana geldi.', category: 'islam' },
  ],
  '03-01': [
    { year: 1919, title: 'Kore Bağımsızlık Hareketi Başladı', description: 'Kore halkı Japon yönetimine karşı barışçıl bağımsızlık yürüyüşleri düzenledi.', category: 'dunya' },
    { year: 1947, title: 'IMF Faaliyete Başladı', description: 'Uluslararası Para Fonu (IMF) mali işlemlerine resmen başladı.', category: 'dunya' },
  ],
  '03-02': [
    { year: 1956, title: 'Fas Bağımsızlığını Kazandı', description: 'Kuzey Afrika İslam ülkesi Fas, Fransa’dan bağımsızlığını ilan etti.', category: 'islam' },
    { year: 1969, title: 'Concorde İlk Deneme Uçuşunu Yaptı', description: 'Süpersonik yolcu uçağı Concorde ilk kez Toulouse’dan havalandı.', category: 'bilim' },
  ],
  '03-03': [
    { year: 1847, title: 'Alexander Graham Bell Doğdu', description: 'Telefonun mucidi İskoç bilim insanı Alexander Graham Bell dünyaya geldi.', category: 'bilim' },
    { year: 1924, title: 'Tevhid-i Tedrisat Kanunu Kabul Edildi', description: 'Eğitim ve öğretimin birleştirilmesi ve Hilafetin kaldırılması kanunları TBMM’de kabul edildi.', category: 'turk' },
  ],
  '03-04': [
    { year: 1193, title: 'Selâhaddin Eyyûbî Vefat Etti', description: 'Kudüs Fatihi ve Eyyûbî Devleti’nin kurucusu büyük İslam komutanı Selâhaddin Eyyûbî Şam’da vefat etti.', category: 'islam' },
    { year: 1923, title: 'Ankara’da İlk Telefon Santrali Hazırlıkları', description: 'Cumhuriyet öncesi haberleşme ve demiryolu altyapısı için önemli adımlar atıldı.', category: 'turk' },
  ],
  '03-05': [
    { year: 1920, title: 'Yeşilay Kuruldu', description: 'Bağımlılıklarla mücadele etmek amacıyla Hilâl-i Ahdar (Yeşilay) İstanbul’da kuruldu.', category: 'turk' },
    { year: 1953, title: 'Josef Stalin Vefat Etti', description: 'Sovyetler Birliği lideri Josef Stalin Moskova’da hayatını kaybetti.', category: 'dunya' },
  ],
  '03-06': [
    { year: 1475, title: 'Michelangelo Buonarroti Doğdu', description: 'Rönesans döneminin ünlü heykeltıraş ve mimarı Michelangelo İtalya’da doğdu.', category: 'bilim' },
    { year: 1957, title: 'Gana Bağımsızlığını İlan Etti', description: 'Sahra Altı Afrika’da sömürge yönetimine son vererek bağımsız olan ilk ülkelerden Gana kuruldu.', category: 'dunya' },
  ],
  '03-07': [
    { year: 1876, title: 'Telefon Patenti Alındı', description: 'Alexander Graham Bell, icat ettiği telefon için ABD patentini aldı.', category: 'bilim' },
    { year: 1925, title: 'Artvin’in Kurtuluşu', description: 'Doğu Anadolu ve Karadeniz sınırındaki Artvin şehri kurtuluşunu kutladı.', category: 'turk' },
  ],
  '03-08': [
    { year: 1917, title: 'Dünya Kadınlar Günü Kökeni', description: 'Petrograd’da kadın tekstil işçilerinin grevi sonrası 8 Mart Dünya Kadınlar Günü olarak yerleşti.', category: 'dunya' },
    { year: 1952, title: 'İlk Yapay Kalp Ameliyatı Başarıları', description: 'Tıp tarihinde açık kalp ve mekanik destek cihazları alanında ilk önemli başarı elde edildi.', category: 'bilim' },
  ],
  '03-09': [
    { year: 1934, title: 'Yuri Gagarin Doğdu', description: 'Uzaya çıkan ilk insan olan kozmonot Yuri Gagarin dünyaya geldi.', category: 'bilim' },
    { year: 1959, title: 'Barbie Bebek Tanıtıldı', description: 'New York Oyuncak Fuarı’nda modern oyuncak tarihinin bilinen figürlerinden biri tanıtıldı.', category: 'dunya' },
  ],
  '03-10': [
    { year: 1876, title: 'İlk Telefon Görüşmesi Yapıldı', description: 'Graham Bell, yardımcısı Watson’a telefonla ilk cümleyi iletti: “Bay Watson, buraya gelin.”', category: 'bilim' },
    { year: 1920, title: 'İzmir’de Müdafaa-i Hukuk Faaliyetleri', description: 'Anadolu’da işgallere karşı direniş cemiyetlerinin eşgüdümü güçlendirildi.', category: 'turk' },
  ],
  '03-11': [
    { year: 2011, title: 'Japonya Tōhoku Depremi ve Tsunamisi', description: 'Japonya açıklarında 9,0 büyüklüğünde deprem ve ardından büyük bir tsunami meydana geldi.', category: 'dunya' },
    { year: 2020, title: 'COVID-19 Küresel Salgın İlan Edildi', description: 'Dünya Sağlık Örgütü (DSÖ), yeni tip koronavirüs salgınını pandemi olarak tanımladı.', category: 'bilim' },
  ],
  '03-12': [
    { year: 1921, title: 'İstiklâl Marşı Kabul Edildi', description: 'Mehmet Âkif Ersoy’un kaleme aldığı İstiklâl Marşı TBMM tarafından millî marş olarak kabul edildi.', category: 'turk' },
    { year: 1921, title: 'Erzurum’un Kurtuluşu', description: 'Doğu Anadolu’nun kilit şehri Erzurum düşman işgalinden kurtuldu.', category: 'turk' },
  ],
  '03-13': [
    { year: 1781, title: 'Uranüs Gezegeni Keşfedildi', description: 'Gökbilimci William Herschel teleskopla Uranüs gezegenini keşfetti.', category: 'bilim' },
    { year: 1992, title: 'Erzincan Depremi Meydana Geldi', description: 'Erzincan’da 6,8 büyüklüğünde deprem yaşandı.', category: 'turk' },
  ],
  '03-14': [
    { year: 1827, title: 'Mekteb-i Tıbbiye-i Şâhâne Kuruldu', description: 'Türkiye’de modern tıp eğitiminin başlangıcı sayılan Tıphane-i Âmire kuruldu (14 Mart Tıp Bayramı).', category: 'turk' },
    { year: 1879, title: 'Albert Einstein Doğdu', description: 'Görelilik kuramının kurucusu Nobel ödüllü fizikçi Albert Einstein Almanya’da doğdu.', category: 'bilim' },
  ],
  '03-15': [
    { year: 1493, title: 'Kolomb İspanya’ya Döndü', description: 'Kristof Kolomb ilk Atlantik yolculuğunun ardından İspanya limanına ulaştı.', category: 'dunya' },
    { year: 2019, title: 'Christchurch Camii Saldırısı', description: 'Yeni Zelanda’daki camilere yönelik saldırı sonrası 15 Mart İslamofobiyle Mücadele Günü kabul edildi.', category: 'islam' },
  ],
  '03-16': [
    { year: 1920, title: 'İstanbul Resmen İşgal Edildi', description: 'İtilaf Devletleri birlikleri Osmanlı başkenti İstanbul’u resmen işgal etti.', category: 'turk' },
    { year: 1921, title: 'Moskova Antlaşması İmzalandı', description: 'TBMM Hükûmeti ile Sovyet Rusya arasında dostluk ve sınır antlaşması imzalandı.', category: 'turk' },
  ],
  '03-17': [
    { year: 1861, title: 'İtalya Krallığı İlan Edildi', description: 'İtalyan yarımadasının birleşmesiyle İtalya Krallığı resmen kuruldu.', category: 'dunya' },
    { year: 1966, title: 'Denizaltı Araştırma Başarısı', description: 'Okyanus tabanında derin dalış teknolojilerinde yeni bir aşama kaydedildi.', category: 'bilim' },
  ],
  '03-18': [
    { year: 1915, title: 'Çanakkale Deniz Zaferi Kazanıldı', description: 'Nusret Mayın Gemisi ve Türk topçusunun kahramanlığıyla “Çanakkale Geçilmez” denildi; 18 Mart Şehitleri Anma Günü’dür.', category: 'turk' },
    { year: 1965, title: 'İlk Uzay Yürüyüşü Yapıldı', description: 'Kozmonot Aleksey Leonov uzay aracının dışına çıkarak tarihin ilk uzay yürüyüşünü gerçekleştirdi.', category: 'bilim' },
  ],
  '03-19': [
    { year: 1920, title: 'Ankara’da Olağanüstü Meclis Çağrısı Yapıldı', description: 'Mustafa Kemal Paşa, Ankara’da yeni bir meclisin toplanması için seçim genelgesi yayımladı.', category: 'turk' },
    { year: 1962, title: 'Evian Antlaşması İle Cezayir Ateşkesi Başladı', description: 'Cezayir bağımsızlık savaşını sona erdiren ateşkes yürürlüğe girdi.', category: 'islam' },
  ],
  '03-20': [
    { year: 1956, title: 'Tunus Bağımsızlığını Kazandı', description: 'Kuzey Afrika İslam ülkesi Tunus bağımsızlığına kavuştu.', category: 'islam' },
    { year: 2003, title: 'Irak Savaşı Başladı', description: 'ABD öncülüğündeki koalisyon güçleri Irak’a askeri müdahale başlattı.', category: 'dunya' },
  ],
  '03-21': [
    { year: 1963, title: 'Alcatraz Hapishanesi Kapatıldı', description: 'San Francisco Körfezi’ndeki ünlü Alcatraz Federal Cezaevi kapatıldı.', category: 'dunya' },
    { year: 1973, title: 'Âşık Veysel Vefat Etti', description: 'Türk halk ozanı Âşık Veysel Şatıroğlu Sivas’ta hayata gözlerini yumdu.', category: 'turk' },
  ],
  '03-22': [
    { year: 1945, title: 'Arap Birliği Kahire’de Kuruldu', description: 'Arap devletleri arasında iş birliğini artırmak amacıyla Arap Ligi kuruldu.', category: 'islam' },
    { year: 1993, title: 'Dünya Su Günü Başlatıldı', description: 'Birleşmiş Milletler tarafından 22 Mart her yıl Dünya Su Günü olarak anılmaya başlandı.', category: 'bilim' },
  ],
  '03-23': [
    { year: 1940, title: 'Lahor Kararı (Pakistan Kararı) Kabul Edildi', description: 'Müslümanların ayrı bir devlet kurma iradesini ortaya koyan Lahor Kararı kabul edildi.', category: 'islam' },
    { year: 1956, title: 'Pakistan İslam Cumhuriyeti Kuruldu', description: 'Pakistan dünyanın ilk anayasal İslam cumhuriyeti olarak ilan edildi.', category: 'islam' },
  ],
  '03-24': [
    { year: 1882, title: 'Robert Koch Verem Mikrobunu Keşfetti', description: 'Tüberküloza yol açan bakteri Robert Koch tarafından tanımlandı (Dünya Tüberküloz Günü).', category: 'bilim' },
    { year: 1976, title: 'Arjantin Askeri Darbesi', description: 'Arjantin’de askeri yönetim iktidara el koydu.', category: 'dunya' },
  ],
  '03-25': [
    { year: 1957, title: 'Roma Antlaşması İmzalandı', description: 'Avrupa Ekonomik Topluluğu’nu (bugünkü AB’nin temelini) kuran Roma Antlaşması imzalandı.', category: 'dunya' },
    { year: 2009, title: 'Muhsin Yazıcıoğlu Helikopter Kazası', description: 'Siyasetçi Muhsin Yazıcıoğlu ve beraberindekiler Kahramanmaraş’ta helikopter kazasında hayatını kaybetti.', category: 'turk' },
  ],
  '03-26': [
    { year: 1913, title: 'Edirne Balkan Savaşı’nda Kuşatma Sonu', description: 'Şükrü Paşa komutasındaki Edirne savunması kahramanlığıyla tarihe geçti.', category: 'turk' },
    { year: 1971, title: 'Bangladeş Bağımsızlığını İlan Etti', description: 'Doğu Pakistan bağımsızlığını ilan ederek Bangladeş Devleti kuruldu.', category: 'islam' },
  ],
  '03-27': [
    { year: 1845, title: 'Wilhelm Röntgen Doğdu', description: 'X-ışınlarını keşfederek ilk Nobel Fizik Ödülü’nü alan Wilhelm Conrad Röntgen doğdu.', category: 'bilim' },
    { year: 1977, title: 'Tenerife Uçak Kazası', description: 'Sivil havacılık tarihinin en büyük pist çarpışma kazası Kanarya Adaları’nda yaşandı.', category: 'dunya' },
  ],
  '03-28': [
    { year: 1930, title: 'İstanbul ve Ankara İsimleri Uluslararasılaştu', description: 'Türkiye Posta İdaresi, yabancı ülkelerden gönderilecek mektuplarda Konstantinopol yerine İstanbul yazılmasını istedi.', category: 'turk' },
    { year: 1979, title: 'Three Mile Island Nükleer Kazası', description: 'ABD’nin Pensilvanya eyaletindeki nükleer santralde kısmi çekirdek erimesi yaşandı.', category: 'bilim' },
  ],
  '03-29': [
    { year: 1951, title: 'Edirne Selimiye’de Restorasyon Çalışmaları', description: 'Tarihi Osmanlı mirası eserlerin korunması kapsamında pek çok vakıf eseri yenilendi.', category: 'turk' },
    { year: 1974, title: 'Toprak Askerler (Terracotta Ordusu) Keşfedildi', description: 'Çin’in Şi’an kentinde binlerce kil asker heykelinden oluşan antik mezar kompleksi bulundu.', category: 'dunya' },
  ],
  '03-30': [
    { year: 1432, title: 'Fatih Sultan Mehmed Doğdu', description: 'İstanbul’u fetheden Osmanlı Padişahı Sultan II. Mehmed Edirne’de dünyaya geldi.', category: 'turk' },
    { year: 1867, title: 'Alaska Satın Alındı', description: 'ABD, Alaska bölgesini 7,2 milyon dolara Rusya İmparatorluğu’ndan satın aldı.', category: 'dunya' },
  ],
  '03-31': [
    { year: 1889, title: 'Eyfel Kulesi Açıldı', description: 'Paris’in simgesi Eyfel Kulesi’nin resmî açılışı gerçekleştirildi.', category: 'dunya' },
    { year: 1921, title: 'II. İnönü Zaferi Başlangıcı (31 Mart – 1 Nisan)', description: 'Türk ordusu Metristepe’de düşman saldırılarını geri püskürttü.', category: 'turk' },
  ],
  '04-01': [
    { year: 1921, title: 'II. İnönü Zaferi Kazanıldı', description: 'Türk ordusu Yunan birliklerini yenilgiye uğratarak Millî Mücadele’ye büyük moral kazandırdı.', category: 'turk' },
    { year: 1976, title: 'Apple Computer Kuruldu', description: 'Steve Jobs, Steve Wozniak ve Ronald Wayne Apple şirketini kurdu.', category: 'bilim' },
  ],
  '04-02': [
    { year: 1918, title: 'Van’ın Kurtuluşu', description: 'Doğu Anadolu’nun kadim şehri Van işgalden kurtarıldı.', category: 'turk' },
    { year: 1982, title: 'Falkland Savaşı Başladı', description: 'Güney Atlantik’teki Falkland Adaları üzerinde Arjantin-İngiltere savaşı başladı.', category: 'dunya' },
  ],
  '04-03': [
    { year: 1930, title: 'Kadınlara Belediye Seçim Hakkı Verildi', description: 'Türkiye’de kadınlar belediye seçimlerinde seçme ve seçilme hakkını elde etti.', category: 'turk' },
    { year: 1973, title: 'İlk Cep Telefonu Görüşmesi Yapıldı', description: 'Martin Cooper taşınabilir bir cep telefonuyla ilk aramayı gerçekleştirdi.', category: 'bilim' },
  ],
  '04-04': [
    { year: 1949, title: 'NATO Kuruldu', description: '12 ülkenin imzasıyla Kuzey Atlantik Antlaşması Örgütü (NATO) Washington’da kuruldu.', category: 'dunya' },
    { year: 1968, title: 'Martin Luther King Jr. Suikastı', description: 'Amerikalı sivil haklar lideri Martin Luther King Jr. Memphis’te hayatını kaybetti.', category: 'dunya' },
  ],
  '04-05': [
    { year: 1930, title: 'Gandhi Tuz Yürüyüşünü Tamamladı', description: 'Mahatma Gandhi, Hindistan’daki tuz tekeline karşı gerçekleştirdiği Dandi yürüyüşünde denize ulaştı.', category: 'dunya' },
    { year: 1994, title: 'Kurt Cobain Hayatını Kaybetti', description: 'Müzik dünyasında derin iz bırakan Nirvana grubunun solisti Kurt Cobain vefat etti.', category: 'dunya' },
  ],
  '04-06': [
    { year: 1896, title: 'İlk Modern Olimpiyat Oyunları Başladı', description: 'Atina’da düzenlenen 1896 Yaz Olimpiyatları ile modern Olimpiyat dönemi açıldı.', category: 'dunya' },
    { year: 1920, title: 'Anadolu Ajansı Kuruldu', description: 'Millî Mücadele’nin sesini dünyaya duyurmak amacıyla Anadolu Ajansı Ankara’da kuruldu.', category: 'turk' },
  ],
  '04-07': [
    { year: 1948, title: 'Dünya Sağlık Örgütü (DSÖ) Kuruldu', description: 'Birleşmiş Milletler’in sağlık alanındaki uzman kuruluşu DSÖ faaliyete geçti.', category: 'bilim' },
    { year: 1964, title: 'IBM System/360 Tanıtıldı', description: 'Modern bilgisayar mimarisinin dönüm noktalarından IBM System/360 duyuruldu.', category: 'bilim' },
  ],
  '04-08': [
    { year: 1973, title: 'Pablo Picasso Vefat Etti', description: '20. yüzyıl sanatının önde gelen ressamlarından Pablo Picasso Fransa’da hayatını kaybetti.', category: 'dunya' },
    { year: 1982, title: 'TÜBİTAK Bilim Çalışmaları', description: 'Türkiye’de bilimsel ve teknolojik araştırmaların desteklenmesi hız kazandı.', category: 'bilim' },
  ],
  '04-09': [
    { year: 1588, title: 'Mimar Sinan Vefat Etti', description: 'Süleymaniye, Selimiye ve yüzlerce eserin başmimarı Koca Mimar Sinan İstanbul’da vefat etti.', category: 'turk' },
    { year: 1940, title: 'II. Dünya Savaşı’nda Norveç ve Danimarka Harekâtı', description: 'Alman birlikleri Danimarka ve Norveç’e girdi.', category: 'dunya' },
  ],
  '04-10': [
    { year: 1845, title: 'Türk Polis Teşkilatı Kuruldu', description: 'Osmanlı’da ilk polis nizamnamesinin yayımlanmasıyla Polis Teşkilatı’nın temeli atıldı.', category: 'turk' },
    { year: 1912, title: 'RMS Titanic İlk Seferine Çıktı', description: 'Ünlü yolcu gemisi Titanic Southampton limanından New York’a doğru yola çıktı.', category: 'dunya' },
  ],
  '04-11': [
    { year: 1920, title: 'Şanlıurfa’nın Kurtuluşu', description: 'Urfa halkının kahramanca direnişiyle şehir Fransız işgalinden kurtarıldı.', category: 'turk' },
    { year: 1970, title: 'Apollo 13 Uzaya Fırlatıldı', description: 'Ay görevi sırasında arıza yaşamasına rağmen mürettebatı sağ salim dönen Apollo 13 fırlatıldı.', category: 'bilim' },
  ],
  '04-12': [
    { year: 1931, title: 'Türk Tarih Kurumu Kuruldu', description: 'Türk Tarihini Tetkik Cemiyeti adıyla Türk Tarih Kurumu’nun temeli atıldı.', category: 'turk' },
    { year: 1961, title: 'İnsanlı İlk Uzay Uçuşu Gerçekleşti', description: 'Yuri Gagarin, Vostok 1 uzay aracıyla uzaya çıkan ilk insan oldu.', category: 'bilim' },
  ],
  '04-13': [
    { year: 1743, title: 'Thomas Jefferson Doğdu', description: 'ABD Bağımsızlık Bildirgesi’nin baş yazarı ve 3. başkanı Thomas Jefferson doğdu.', category: 'dunya' },
    { year: 1970, title: 'Apollo 13’te Oksijen Tankı Patladı', description: '“Houston, bir sorunumuz var” mesajıyla tarihe geçen uzay krizi yaşandı.', category: 'bilim' },
  ],
  '04-14': [
    { year: 1912, title: 'Titanic Buzdağına Çarptı', description: 'Kuzey Atlantik’te buzdağına çarpan Titanic 15 Nisan’ın ilk saatlerinde battı.', category: 'dunya' },
    { year: 2003, title: 'İnsan Genom Projesi Tamamlandı', description: 'İnsan DNA’sının haritasını çıkaran uluslararası proje başarıyla sonuçlandı.', category: 'bilim' },
  ],
  '04-15': [
    { year: 1452, title: 'Leonardo da Vinci Doğdu', description: 'Rönesans dönemi sanatçı, mühendis ve bilim insanı Leonardo da Vinci İtalya’da doğdu.', category: 'bilim' },
    { year: 2019, title: 'Notre Dame Katedrali Yangını', description: 'Paris’teki tarihi Notre Dame Katedrali’nin çatısında büyük bir yangın çıktı.', category: 'dunya' },
  ],
  '04-16': [
    { year: 1917, title: 'Lenin Petrograd’a Döndü', description: 'Sürgünden dönen Lenin’in gelişiyle Rusya’da Ekim Devrimi’ne giden süreç hızlandı.', category: 'dunya' },
    { year: 1947, title: 'Soğuk Savaş Kavramı İlk Kez Kullanıldı', description: 'ABD’li siyasetçi Bernard Baruch konuşmasında “Soğuk Savaş” terimini kullandı.', category: 'dunya' },
  ],
  '04-17': [
    { year: 1940, title: 'Köy Enstitüleri Kanunu Kabul Edildi', description: 'Kırsal bölgelerde eğitim ve kalkınmayı amaçlayan Köy Enstitüleri yasalaştı.', category: 'turk' },
    { year: 1993, title: 'Turgut Özal Vefat Etti', description: 'Türkiye Cumhuriyeti’nin 8. Cumhurbaşkanı Turgut Özal Ankara’da hayatını kaybetti.', category: 'turk' },
  ],
  '04-18': [
    { year: 1906, title: 'San Francisco Depremi Yaşandı', description: 'San Francisco’yu vuran şiddetli deprem ve yangınlar şehri büyük ölçüde yıktı.', category: 'dunya' },
    { year: 1955, title: 'Bandung Konferansı Başladı', description: 'Asya ve Afrika’dan 29 ülkenin katıldığı Bağlantısızlar Konferansı Endonezya’da toplandı.', category: 'dunya' },
  ],
  '04-19': [
    { year: 1775, title: 'Amerikan Bağımsızlık Savaşı Başladı', description: 'Lexington ve Concord çatışmalarıyla Amerikan Devrim Savaşı başladı.', category: 'dunya' },
    { year: 1971, title: 'İlk Uzay İstasyonu Salyut 1 Fırlatıldı', description: 'İnsanlık tarihinin ilk yörünge uzay istasyonu Salyut 1 uzaya gönderildi.', category: 'bilim' },
  ],
  '04-20': [
    { year: 1924, title: '1924 Anayasası Kabul Edildi', description: 'Türkiye Cumhuriyeti’nin yeni devlet yapısını pekiştiren Teşkilât-ı Esâsiye Kanunu TBMM’de kabul edildi.', category: 'turk' },
    { year: 1972, title: 'Apollo 16 Ay’a İndi', description: 'John Young ve Charles Duke Ay’ın Descartes yaylasına başarılı iniş gerçekleştirdi.', category: 'bilim' },
  ],
  '04-21': [
    { year: 1938, title: 'Muhammed İkbal Vefat Etti', description: 'İslam dünyasının büyük mütefekkiri ve şairi Allâme Muhammed İkbal Lahor’da vefat etti.', category: 'islam' },
    { year: 1966, title: 'Keban Barajı Temeli Atıldı', description: 'Türkiye’nin en büyük enerji yatırımlarından Keban Barajı’nın inşasına başlandı.', category: 'turk' },
  ],
  '04-22': [
    { year: 1920, title: 'TBMM’nin Açılışına Davet Genelgesi', description: 'Mustafa Kemal Paşa ertesi gün açılacak Büyük Millet Meclisi için son hazırlık genelgesini yayımladı.', category: 'turk' },
    { year: 1970, title: 'İlk Dünya Günü Kutlandı', description: 'Çevre bilincini artırmak amacıyla Dünya Günü etkinlikleri ilk kez düzenlendi.', category: 'bilim' },
  ],
  '04-23': [
    { year: 1920, title: 'Türkiye Büyük Millet Meclisi Açıldı', description: 'Hacı Bayram Camii’nde kılınan Cuma namazı ve duaların ardından Ankara’da TBMM açıldı (23 Nisan Ulusal Egemenlik ve Çocuk Bayramı).', category: 'turk' },
    { year: 1616, title: 'William Shakespeare Vefat Etti', description: 'İngiliz edebiyatının önde gelen oyun yazarı William Shakespeare hayatını kaybetti.', category: 'bilim' },
  ],
  '04-24': [
    { year: 1916, title: 'İrlanda Paskalya Ayaklanması', description: 'İrlanda’nın bağımsızlığı için Dublin’de ayaklanma başlatıldı.', category: 'dunya' },
    { year: 1990, title: 'Hubble Uzay Teleskobu Fırlatıldı', description: 'Evrenin derinliklerini gözlemleyen Hubble Uzay Teleskobu Discovery mekiğiyle yörüngeye taşındı.', category: 'bilim' },
  ],
  '04-25': [
    { year: 1915, title: 'Çanakkale Kara Muharebeleri Başladı', description: 'İtilaf kuvvetlerinin Arıburnu ve Seddülbahir’e çıkmasıyla Gelibolu kara savaşları başladı.', category: 'turk' },
    { year: 1945, title: 'Birleşmiş Milletler Kuruluş Konferansı Başladı', description: '50 ülkenin katılımıyla San Francisco Konferansı açıldı.', category: 'dunya' },
  ],
  '04-26': [
    { year: 1986, title: 'Çernobil Nükleer Faciası Yaşandı', description: 'Ukrayna’daki Çernobil Nükleer Santrali’nde tarihin en ağır nükleer kazalarından biri gerçekleşti.', category: 'bilim' },
    { year: 1994, title: 'Güney Afrika’da İlk Çok Irklı Seçim', description: 'Apartheid rejiminin sona ermesinin ardından tüm vatandaşların katıldığı ilk genel seçim yapıldı.', category: 'dunya' },
  ],
  '04-27': [
    { year: 1909, title: 'Sultan V. Mehmed Reşad Tahta Çıktı', description: '31 Mart Vakası sonrasında Sultan II. Abdülhamid hal edildi ve V. Mehmed Reşad tahta oturdu.', category: 'turk' },
    { year: 2005, title: 'Airbus A380 İlk Uçuşunu Yaptı', description: 'Dünyanın en büyük yolcu uçağı Airbus A380 ilk test uçuşunu tamamladı.', category: 'bilim' },
  ],
  '04-28': [
    { year: 1916, title: 'Kut’ül Amâre Kuşatması Zaferle Sonuçlandı (29 Nisan arifesi)', description: 'Osmanlı ordusu Irak cephesinde Kut’ül Amâre’de İngiliz birliklerini teslim olmaya mecbur bıraktı.', category: 'turk' },
    { year: 2001, title: 'İlk Uzay Turisti Yörüngeye Çıktı', description: 'Dennis Tito, Uluslararası Uzay İstasyonu’na seyahat eden ilk sivil uzay yolcusu oldu.', category: 'bilim' },
  ],
  '04-29': [
    { year: 1916, title: 'Kut’ül Amâre Zaferi Kazanıldı', description: 'Halil Kut Paşa komutasındaki Osmanlı ordusu 13 bini aşkın İngiliz askerini esir alarak büyük bir zafer kazandı.', category: 'turk' },
    { year: 2011, title: 'Uluslararası Denizcilik ve Uzay İşbirliği', description: 'Dünya genelinde UNESCO Kültür Mirası ve dans/sanat günleri kutlandı.', category: 'dunya' },
  ],
  '04-30': [
    { year: 1945, title: 'Avrupa’da II. Dünya Savaşı’nın Son Günleri', description: 'Berlin muharebesi sürerken Nazi Almanyası yönetimi çöktü.', category: 'dunya' },
    { year: 1993, title: 'World Wide Web Kamuoyuna Ücretsiz Açıldı', description: 'CERN, Tim Berners-Lee tarafından geliştirilen Web teknolojisini tüm dünyaya ücretsiz sundu.', category: 'bilim' },
  ],
  '05-01': [
    { year: 1886, title: 'Emek ve Dayanışma Günü', description: 'Sekiz saatlik iş günü talepleriyle başlayan hareket sonrasında 1 Mayıs İşçi Bayramı olarak kabul edildi.', category: 'dunya' },
    { year: 1964, title: 'TRT Resmen Kuruldu', description: 'Türkiye Radyo Televizyon Kurumu (TRT) kanunla kurularak yayın hayatına adım attı.', category: 'turk' },
  ],
  '05-02': [
    { year: 1519, title: 'Leonardo da Vinci Vefat Etti', description: 'Rönesans’ın çok yönlü dehası Leonardo da Vinci Fransa’da hayatını kaybetti.', category: 'bilim' },
    { year: 1945, title: 'Berlin Teslim Oldu', description: 'II. Dünya Savaşı’nda Berlin garnizonu Sovyet kuvvetlerine teslim oldu.', category: 'dunya' },
  ],
  '05-03': [
    { year: 1481, title: 'Fatih Sultan Mehmed Vefat Etti', description: 'Çağ açıp çağ kapatan Osmanlı Padişahı Fatih Sultan Mehmed Gebze Hünkâr Çayırı’nda vefat etti.', category: 'turk' },
    { year: 1993, title: 'Dünya Basın Özgürlüğü Günü İlan Edildi', description: 'BM Genel Kurulu 3 Mayıs’ı Dünya Basın Özgürlüğü Günü olarak kabul etti.', category: 'dunya' },
  ],
  '05-04': [
    { year: 1919, title: '4 Mayıs Hareketi Başladı', description: 'Pekin’de üniversite öğrencilerinin öncülüğünde modern Çin’i etkileyen kültürel ve siyasi hareket başladı.', category: 'dunya' },
    { year: 1979, title: 'Margaret Thatcher Başbakan Oldu', description: 'Margaret Thatcher Birleşik Krallık’ın ilk kadın başbakanı olarak göreve başladı.', category: 'dunya' },
  ],
  '05-05': [
    { year: 1949, title: 'Avrupa Konseyi Kuruldu', description: 'İnsan hakları ve hukuk devleti ilkeleri temelinde Avrupa Konseyi Londra’da kuruldu.', category: 'dunya' },
    { year: 1961, title: 'Alan Shepard Uzaya Çıktı', description: 'Astronot Alan Shepard, Freedom 7 kapsülüyle uzaya ulaşan ilk Amerikalı oldu.', category: 'bilim' },
  ],
  '05-06': [
    { year: 1927, title: 'İstanbul Radyosu İlk Yayınını Yaptı', description: 'Türkiye’de düzenli radyo yayıncılığı İstanbul Radyosu’nun yayına başlamasıyla hayata geçti.', category: 'turk' },
    { year: 1994, title: 'Manş Tüneli Açıldı', description: 'İngiltere ve Fransa’yı deniz altından bağlayan Manş Tüneli resmen açıldı.', category: 'bilim' },
  ],
  '05-07': [
    { year: 1824, title: 'Beethoven’ın 9. Senfonisi İlk Kez Çalındı', description: 'Ludwig van Beethoven’ın başyapıtı 9. Senfoni Viyana’da ilk kez seslendirildi.', category: 'bilim' },
    { year: 1945, title: 'Almanya Kayıtsız Şartsız Teslimiyet İmzaladı', description: 'Reims’te imzalanan belgeyle Avrupa’daki II. Dünya Savaşı fiilen sona erdi.', category: 'dunya' },
  ],
  '05-08': [
    { year: 1945, title: 'Avrupa’da Zafer Günü (VE Day)', description: 'Müttefik Devletler Avrupa’da II. Dünya Savaşı’nın sona erdiğini resmen ilan etti.', category: 'dunya' },
    { year: 1980, title: 'Çiçek Hastalığı Dünya Genelinde Yok Edildi', description: 'DSÖ, aşılama çalışmaları sayesinde çiçek hastalığının tamamen ortadan kaldırıldığını açıkladı.', category: 'bilim' },
  ],
  '05-09': [
    { year: 1950, title: 'Schuman Bildirgesi Açıklandı', description: 'Avrupa Birliği’nin kuruluş fikrini oluşturan Schuman Bildirgesi Paris’te sunuldu.', category: 'dunya' },
    { year: 1994, title: 'Nelson Mandela Devlet Başkanı Seçildi', description: 'Güney Afrika Parlamentosu Nelson Mandela’yı ülkenin ilk siyahi devlet başkanı seçti.', category: 'dunya' },
  ],
  '05-10': [
    { year: 1868, title: 'Danıştay (Şûrâ-yı Devlet) Kuruldu', description: 'Osmanlı’da modern idari yargının temeli olan Şûrâ-yı Devlet faaliyete geçti.', category: 'turk' },
    { year: 1933, title: 'Berlin’de Kitap Yakma Olayı', description: 'Almanya’da Nazi rejimi çok sayıda bilimsel ve edebi eseri yasaklayarak meydanlarda yaktı.', category: 'dunya' },
  ],
  '05-11': [
    { year: 330, title: 'Konstantinopolis Başkent İlan Edildi', description: 'Roma İmparatoru I. Konstantin yeni başkent Konstantinopolis’in (İstanbul) resmi açılışını yaptı.', category: 'turk' },
    { year: 1997, title: 'Deep Blue Kasparov’u Yendi', description: 'IBM’in satranç bilgisayarı Deep Blue, dünya şampiyonu Garry Kasparov karşısında maç kazandı.', category: 'bilim' },
  ],
  '05-12': [
    { year: 1820, title: 'Florence Nightingale Doğdu', description: 'Modern hemşireliğin kurucusu ve Üsküdar Selimiye Kışlası’ndaki çalışmalarıyla bilinen Nightingale doğdu.', category: 'bilim' },
    { year: 2008, title: 'Siçuan Depremi Meydana Geldi', description: 'Çin’in Siçuan eyaletinde 7,9 büyüklüğünde büyük bir deprem yaşandı.', category: 'dunya' },
  ],
  '05-13': [
    { year: 1277, title: 'Karamanoğlu Mehmed Bey Türkçe Fermanını Yayımladı', description: '“Bugünden sonra divanda, dergâhta, bargâhta ve mecliste Türkçeden başka dil konuşulmayacaktır” fermanı ilan edildi.', category: 'turk' },
    { year: 1950, title: 'İlk Formula 1 Yarışı Yapıldı', description: 'Dünya Formula 1 Şampiyonası’nın ilk yarışı İngiltere Silverstone’da düzenlendi.', category: 'dunya' },
  ],
  '05-14': [
    { year: 1796, title: 'İlk Çiçek Aşısı Uygulandı', description: 'Edward Jenner tıp tarihinde ilk modern aşılama uygulamasını gerçekleştirdi.', category: 'bilim' },
    { year: 1950, title: 'Türkiye’de Demokratik Seçimle İktidar Değişimi', description: 'Çok partili genel seçimlerde Demokrat Parti çoğunluğu kazanarak iktidarı devraldı.', category: 'turk' },
  ],
  '05-15': [
    { year: 1919, title: 'İzmir’in İşgali ve Hasan Tahsin’in İlk Kurşunu', description: 'Yunan birliklerinin İzmir’e çıkışı sırasında gazeteci Hasan Tahsin işgale karşı ilk kurşunu sıktı.', category: 'turk' },
    { year: 1957, title: 'Büyük Britanya’da H-Bombası Testi', description: 'Soğuk Savaş nükleer silahlanma yarışı hız kazandı.', category: 'dunya' },
  ],
  '05-16': [
    { year: 1919, title: 'Mustafa Kemal Paşa Samsun’a Doğru Yola Çıktı', description: 'Bandırma Vapuru ile İstanbul’dan Karadeniz’e doğru tarihî yolculuk başladı.', category: 'turk' },
    { year: 1929, title: 'İlk Akademi (Oscar) Ödülleri Verildi', description: 'Sinema dünyasının ilk Akademi Ödülleri töreni Hollywood’da yapıldı.', category: 'dunya' },
  ],
  '05-17': [
    { year: 1865, title: 'Uluslararası Telekomünikasyon Birliği Kuruldu', description: 'Haberleşme standartlarını belirleyen ITU Paris’te kuruldu.', category: 'bilim' },
    { year: 2000, title: 'Galatasaray UEFA Kupası’nı Kazandı', description: 'Galatasaray, Kopenhag’da Arsenal’i yenerek Avrupa kupası kazanan ilk Türk futbol takımı oldu.', category: 'turk' },
  ],
  '05-18': [
    { year: 1944, title: 'Kırım Tatar Sürgünü Yaşandı', description: 'Kırım Tatar halkı anavatanları Kırım’dan Orta Asya’ya sürgün edildi.', category: 'turk' },
    { year: 1980, title: 'St. Helens Yanardağı Patladı', description: 'ABD’deki St. Helens Dağı’nda yüzyılın en büyük volkanik patlamalarından biri yaşandı.', category: 'bilim' },
  ],
  '05-19': [
    { year: 1919, title: 'Millî Mücadele Başladı (19 Mayıs)', description: 'Mustafa Kemal Atatürk Samsun’a çıkarak Anadolu’daki kurtuluş mücadelesini başlattı (Atatürk’ü Anma, Gençlik ve Spor Bayramı).', category: 'turk' },
    { year: 1536, title: 'Anne Boleyn İdam Edildi', description: 'İngiltere Kralı VIII. Henry’nin eşi Anne Boleyn Londra Kulesi’nde idam edildi.', category: 'dunya' },
  ],
  '05-20': [
    { year: 1498, title: 'Vasco da Gama Hindistan’a Ulaştı', description: 'Portekizli denizci Vasco da Gama Ümit Burnu’nu dolaşarak Hindistan’ın Kalküta kentine vardı.', category: 'dunya' },
    { year: 1875, title: 'Metre Konvansiyonu İmzalandı', description: 'Uluslararası ağırlık ve uzunluk ölçü birimleri standardı Paris’te kabul edildi.', category: 'bilim' },
  ],
  '05-21': [
    { year: 1864, title: 'Çerkes Sürgünü (21 Mayıs Anma Günü)', description: 'Kafkasya’daki Çerkes halkının Osmanlı topraklarına büyük göç ve sürgünü tarihin acı sayfalarından biri olarak kayda geçti.', category: 'turk' },
    { year: 1927, title: 'Charles Lindbergh Atlas Okyanusu’nu Aştı', description: 'Lindbergh tek başına durmaksızın New York’tan Paris’e uçarak tarihe geçti.', category: 'bilim' },
  ],
  '05-22': [
    { year: 1960, title: 'Büyük Şili Depremi', description: '9,5 büyüklüğüyle aletsel tarihin kaydedilmiş en büyük depremi Şili’de meydana geldi.', category: 'bilim' },
    { year: 1990, title: 'Kuzey ve Güney Yemen Birleşti', description: 'İslam ülkesi Yemen tek çatı altında birleşerek Yemen Cumhuriyeti kuruldu.', category: 'islam' },
  ],
  '05-23': [
    { year: 1040, title: 'Dandanakan Savaşı Kazanıldı', description: 'Büyük Selçuklu Devleti, Gaznelileri yenerek Horasan’da devlet kuruluşunu kesinleştirdi (22-24 Mayıs).', category: 'turk' },
    { year: 1949, title: 'Federal Almanya Cumhuriyeti Kuruldu', description: 'Batı Almanya anayasası yürürlüğe girdi ve yeni devlet kuruldu.', category: 'dunya' },
  ],
  '05-24': [
    { year: 1844, title: 'İlk Telgraf Mesajı Gönderildi', description: 'Samuel Morse, Washington’dan Baltimore’a ilk elektrikli telgraf mesajını iletti.', category: 'bilim' },
    { year: 1993, title: 'Eritre Bağımsızlığını İlan Etti', description: 'Eritre halk oylamasının ardından resmen bağımsız devlet oldu.', category: 'dunya' },
  ],
  '05-25': [
    { year: 1961, title: 'Apollo Programı Hedefi Açıklandı', description: 'ABD Başkanı John F. Kennedy, 1960’lar bitmeden Ay’a insan gönderme hedefini ilan etti.', category: 'bilim' },
    { year: 1963, title: 'Afrika Birliği Teşkilatı Kuruldu', description: 'Addis Ababa’da Afrika ülkeleri arasında birlik teşkilatı kuruldu.', category: 'dunya' },
  ],
  '05-26': [
    { year: 1896, title: 'Dow Jones Sanayi Endeksi Yayınlandı', description: 'Ekonomi dünyasının en eski borsa endekslerinden Dow Jones ilk kez yayımlandı.', category: 'dunya' },
    { year: 1966, title: 'Guyana Bağımsızlığını Kazandı', description: 'Güney Amerika ülkesi Guyana bağımsız bir ülke haline geldi.', category: 'dunya' },
  ],
  '05-27': [
    { year: 1960, title: '27 Mayıs Askerî Müdahalesi', description: 'Türkiye’de Silahlı Kuvvetler yönetime el koydu; Demokrat Parti iktidarı sona erdi.', category: 'turk' },
    { year: 1937, title: 'Golden Gate Köprüsü Açıldı', description: 'San Francisco’nun simgesi Golden Gate Köprüsü yaya trafiğine açıldı.', category: 'dunya' },
  ],
  '05-28': [
    { year: 1918, title: 'Azerbaycan Halk Cumhuriyeti İlan Edildi', description: 'İslam ve Türk dünyasının ilk demokratik cumhuriyeti olan Azerbaycan Cumhuriyeti kuruldu.', category: 'turk' },
    { year: 1961, title: 'Uluslararası Af Örgütü Kuruldu', description: 'İnsan hakları kuruluşu Amnesty International Londra’da kuruldu.', category: 'dunya' },
  ],
  '05-29': [
    { year: 1453, title: 'İstanbul’un Fethi Gerçekleşti', description: 'Fatih Sultan Mehmed komutasındaki Osmanlı ordusu 53 günlük kuşatmanın ardından İstanbul’u fethetti; Orta Çağ kapandı, Yeni Çağ açıldı.', category: 'islam' },
    { year: 1953, title: 'Everest Zirvesine İlk Kez Ulaşıldı', description: 'Edmund Hillary ve Tenzing Norgay, dünyanın en yüksek noktası Everest Dağı’na tırmandı.', category: 'dunya' },
  ],
  '05-30': [
    { year: 1453, title: 'Fatih’in İstanbul İmar ve Adalet Fermanı', description: 'Fethin ertesi günü Fatih Sultan Mehmed şehirdeki halk için can, mal ve inanç güvenliği fermanını ilan etti.', category: 'islam' },
    { year: 1913, title: 'Londra Antlaşması İmzalandı', description: 'Birinci Balkan Savaşı’nı sona erdiren Londra Antlaşması imzalandı.', category: 'turk' },
  ],
  '05-31': [
    { year: 1911, title: 'Titanic Denize İndirildi', description: 'Dev yolcu gemisi Titanic Belfast’taki tersaneden suya indirildi.', category: 'dunya' },
    { year: 1962, title: 'Adolf Eichmann İdam Edildi', description: 'II. Dünya Savaşı suçlarından yargılanan Adolf Eichmann hakkındaki karar infaz edildi.', category: 'dunya' },
  ],
  '06-01': [
    { year: 1453, title: 'Ayasofya’da İlk Cuma Namazı Kılındı', description: 'İstanbul’un fethinin ardından camiye çevrilen Ayasofya’da Fatih Sultan Mehmed’in katılımıyla ilk Cuma namazı eda edildi.', category: 'islam' },
    { year: 1911, title: 'Türk Hava Kuvvetleri Kuruldu', description: 'Osmanlı Tayyare Komisyonu’nun kurulmasıyla Türk Hava Kuvvetleri’nin temeli atıldı.', category: 'turk' },
  ],
  '06-02': [
    { year: 1946, title: 'İtalya’da Cumhuriyet İlan Edildi', description: 'Yapılan referandum sonucu İtalya’da monarşi sona ererek cumhuriyete geçildi.', category: 'dunya' },
    { year: 1970, title: 'Orhan Kemal Vefat Etti', description: 'Türk edebiyatının önemli hikâye ve roman yazarlarından Orhan Kemal Sofya’da hayatını kaybetti.', category: 'turk' },
  ],
  '06-03': [
    { year: 1963, title: 'Nâzım Hikmet Vefat Etti', description: 'Türk şair Nâzım Hikmet Moskova’da hayatını kaybetti.', category: 'turk' },
    { year: 1965, title: 'Ed White İlk Amerikan Uzay Yürüyüşünü Yaptı', description: 'Gemini 4 görevinde Ed White uzay boşluğunda 20 dakika yürüdü.', category: 'bilim' },
  ],
  '06-04': [
    { year: 1878, title: 'Kıbrıs Sözleşmesi İmzalandı', description: 'Osmanlı Devleti, Kıbrıs’ın yönetimini geçici olarak Birleşik Krallık’a bıraktı.', category: 'turk' },
    { year: 1942, title: 'Midway Muharebesi Başladı', description: 'Pasifik Cephesi’nin dönüm noktası olan Midway Deniz Savaşı başladı.', category: 'dunya' },
  ],
  '06-05': [
    { year: 1947, title: 'Marshall Planı Açıklandı', description: 'ABD, II. Dünya Savaşı sonrası Avrupa ekonomilerini yeniden inşa edecek yardım planını duyurdu.', category: 'dunya' },
    { year: 1972, title: 'İlk BM Çevre Konferansı Başladı', description: '5 Haziran, Birleşmiş Milletler tarafından Dünya Çevre Günü ilan edildi.', category: 'bilim' },
  ],
  '06-06': [
    { year: 1944, title: 'Normandiya Çıkarması (D-Day)', description: 'Müttefik kuvvetler Fransa’nın Normandiya kıyılarına tarihin en büyük amfibi çıkarmasını gerçekleştirdi.', category: 'dunya' },
    { year: 1984, title: 'Tetris Oyunu Geliştirildi', description: 'Aleksey Pajitnov tarafından tasarlanan klasik bulmaca oyunu Tetris ortaya çıktı.', category: 'bilim' },
  ],
  '06-07': [
    { year: 1494, title: 'Tordesillas Antlaşması İmzalandı', description: 'İspanya ve Portekiz yeni keşfedilen toprakları aralarında paylaştı.', category: 'dunya' },
    { year: 1929, title: 'Vatikan Bağımsız Şehir Devleti Oldu', description: 'Laterano Antlaşması’nın onaylanmasıyla Vatikan resmen kuruldu.', category: 'dunya' },
  ],
  '06-08': [
    { year: 632, title: 'Peygamber Efendimiz Hz. Muhammed (s.a.v.) Dâr-ı Bekâ’ya İrtihal Etti', description: 'Âlemlere rahmet Son Peygamber Hz. Muhammed Mustafa (s.a.v.), Medine-i Münevvere’de 63 yaşında vefat etti (Hicri 12 Rebiülevvel 11).', category: 'islam' },
    { year: 1949, title: '1984 Romanı Yayımlandı', description: 'George Orwell’in ünlü distopya romanı “1984” Londra’da okuyucuyla buluştu.', category: 'dunya' },
  ],
  '06-09': [
    { year: 1921, title: 'İnebolu İstiklâl Madalyalı Hizmetleri', description: 'Millî Mücadele’de Anadolu’ya cephane taşınmasında İnebolu kayıkçıları destansı görevler üstlendi.', category: 'turk' },
    { year: 1934, title: 'Donald Duck İlk Kez Göründü', description: 'Animasyon tarihinin tanınmış karakterlerinden biri ilk kısa filmde yer aldı.', category: 'dunya' },
  ],
  '06-10': [
    { year: 1916, title: 'Osmanlı Hicaz Cephesi Mücadelesi', description: 'Medine Müdafii Fahreddin Paşa’nın tarihî Medine savunması süreci yaşandı.', category: 'turk' },
    { year: 1967, title: 'Altı Gün Savaşı Sona Erdi', description: 'Orta Doğu tarihinde derin sınır ve siyasi değişikliklere yol açan savaş sona erdi.', category: 'dunya' },
  ],
  '06-11': [
    { year: 1868, title: 'Türk Kızılayı (Hilâl-i Ahmer) Kuruldu', description: 'Yaralı ve muhtaçlara yardım amacıyla Osmanlı Yaralı ve Hasta Askerlere Yardım Cemiyeti kuruldu.', category: 'turk' },
    { year: 1963, title: 'Vietnam Budist Krizi', description: 'Saigon’da din özgürlüğü talebiyle düzenlenen barışçıl protestolar dünya gündemine oturdu.', category: 'dunya' },
  ],
  '06-12': [
    { year: 1898, title: 'Filipinler Bağımsızlığını İlan Etti', description: 'Filipinler İspanya yönetiminden ayrılarak bağımsızlığını duyurdu.', category: 'dunya' },
    { year: 1964, title: 'Nelson Mandela Ömür Boyu Hapis Cezası Aldı', description: 'Rivonia Davası sonucunda Güney Afrika direniş liderleri hapse mahkûm edildi.', category: 'dunya' },
  ],
  '06-13': [
    { year: 1325, title: 'İbn Battûta Seyahatine Başladı', description: 'Büyük İslam seyyahı İbn Battûta Tanca’dan yola çıkarak yaklaşık 29 yıl sürecek dünya seyahatine başladı.', category: 'islam' },
    { year: 1983, title: 'Pioneer 10 Güneş Sistemini Terk Etti', description: 'Uzay aracı Pioneer 10, Neptün yörüngesini aşarak yıldızlararası uzaya yönelen ilk insan yapımı araç oldu.', category: 'bilim' },
  ],
  '06-14': [
    { year: 1839, title: 'Tanzimat Öncesi Islahat Hazırlıkları', description: 'Osmanlı’da modernleşme ve hukuk reformları için idari hazırlıklar yoğunlaştı.', category: 'turk' },
    { year: 1940, title: 'Alman Ordusu Paris’e Girdi', description: 'II. Dünya Savaşı sırasında Fransa’nın başkenti Paris işgal edildi.', category: 'dunya' },
  ],
  '06-15': [
    { year: 1215, title: 'Magna Carta İmzalandı', description: 'Kralın yetkilerini sınırlandıran ilk anayasal belgelerden Magna Carta İngiltere’de onaylandı.', category: 'dunya' },
    { year: 1920, title: 'Doğu Cephesi Harekât Hazırlığı', description: 'Kâzım Karabekir Paşa komutasındaki Doğu Cephesi ordusu vatan savunması için yetkilendirildi.', category: 'turk' },
  ],
  '06-16': [
    { year: 1963, title: 'İlk Kadın Kozmonot Uzaya Çıktı', description: 'Valentina Tereşkova Vostok 6 ile uzaya çıkan ilk kadın oldu.', category: 'bilim' },
    { year: 1976, title: 'Soweto Ayaklanması', description: 'Güney Afrika’da ırkçı politikalara karşı öğrencilerin başlattığı direniş tarihe geçti.', category: 'dunya' },
  ],
  '06-17': [
    { year: 1631, title: 'Mümtaz Mahal Vefat Etti (Tac Mahal’in İlhamı)', description: 'Babür İmparatoru Şah Cihan’ın eşi Mümtaz Mahal vefat etti; hatırasına Agra’da Tac Mahal inşa edildi.', category: 'islam' },
    { year: 1944, title: 'İzlanda Cumhuriyeti Kuruldu', description: 'İzlanda Danimarka ile birliğini sonlandırarak bağımsız cumhuriyet oldu.', category: 'dunya' },
  ],
  '06-18': [
    { year: 1815, title: 'Waterloo Muharebesi Yapıldı', description: 'Napolyon Bonapart koalisyon güçlerine yenildi ve Avrupa’da Napolyon dönemi kapandı.', category: 'dunya' },
    { year: 1983, title: 'Sally Ride Uzaya Çıktı', description: 'Sally Ride uzaya giden ilk Amerikalı kadın astronot oldu.', category: 'bilim' },
  ],
  '06-19': [
    { year: 1865, title: 'Juneteenth (Özgürlük Günü)', description: 'ABD’nin Teksas eyaletinde köleliğin sona erdiği resmen ilan edildi.', category: 'dunya' },
    { year: 1961, title: 'Kuveyt Bağımsızlığını Kazandı', description: 'Basra Körfezi ülkesi Kuveyt, Birleşik Krallık himayesinden çıkarak bağımsız oldu.', category: 'islam' },
  ],
  '06-20': [
    { year: 1963, title: 'Moskova-Washington Kırmızı Hat Kuruldu', description: 'Küba Füze Krizi sonrası ABD ile SSCB arasında doğrudan acil iletişim hattı anlaşması imzalandı.', category: 'dunya' },
    { year: 1991, title: 'Berlin Yeniden Birleşik Almanya Başkenti Seçildi', description: 'Alman Parlamentosu başkentin Bonn’dan Berlin’e taşınmasına karar verdi.', category: 'dunya' },
  ],
  '06-21': [
    { year: 1934, title: 'Soyadı Kanunu Kabul Edildi', description: 'TBMM tarafından tüm vatandaşların soyadı almasını öngören kanun kabul edildi.', category: 'turk' },
    { year: 2004, title: 'SpaceShipOne İlk Özel İnsanlı Uzay Uçuşunu Yaptı', description: 'Özel sektör tarafından geliştirilen ilk araç uzay sınırına ulaştı.', category: 'bilim' },
  ],
  '06-22': [
    { year: 1919, title: 'Amasya Genelgesi İlan Edildi', description: '“Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır” ilkesini ortaya koyan Amasya Tamimi yayımlandı.', category: 'turk' },
    { year: 1941, title: 'Barbarossa Harekâtı Başladı', description: 'Almanya’nın Sovyetler Birliği’ne saldırısıyla II. Dünya Savaşı Doğu Cephesi açıldı.', category: 'dunya' },
  ],
  '06-23': [
    { year: 1939, title: 'Hatay’ın Anavatana Katılma Kararı', description: 'Hatay Devleti Meclisi, Türkiye Cumhuriyeti’ne katılma kararını oy birliğiyle kabul etti.', category: 'turk' },
    { year: 1912, title: 'Alan Turing Doğdu', description: 'Modern bilgisayar biliminin kurucularından matematikçi Alan Turing Londra’da doğdu.', category: 'bilim' },
  ],
  '06-24': [
    { year: 1948, title: 'Berlin Ablukası Başladı', description: 'Soğuk Savaş’ın ilk büyük krizi olan Berlin Ablukası ve hava köprüsü operasyonu başladı.', category: 'dunya' },
    { year: 2018, title: 'Türkiye Cumhurbaşkanlığı Hükûmet Sistemi Seçimleri', description: 'Türkiye’de ilk kez cumhurbaşkanlığı ve milletvekilliği seçimleri aynı gün gerçekleştirildi.', category: 'turk' },
  ],
  '06-25': [
    { year: 1950, title: 'Kore Savaşı Başladı', description: 'Kuzey Kore birliklerinin 38. enlemi geçmesiyle Kore Savaşı başladı; Türkiye de BM gücüyle Tugay gönderdi.', category: 'turk' },
    { year: 1991, title: 'Hırvatistan ve Slovenya Bağımsızlık İlan Etti', description: 'Yugoslavya’nın dağılma süreci hızlandı.', category: 'dunya' },
  ],
  '06-26': [
    { year: 1945, title: 'Birleşmiş Milletler Şartı İmzalandı', description: '50 kurucu devlet San Francisco’da BM Antlaşması’nı imzaladı.', category: 'dunya' },
    { year: 1960, title: 'Madagaskar ve Somaliland Bağımsız Oldu', description: 'Afrika’da dekolonizasyon sürecinde iki ülke bağımsızlığını kazandı.', category: 'dunya' },
  ],
  '06-27': [
    { year: 1977, title: 'Cibuti Bağımsızlığını Kazandı', description: 'Doğu Afrika İslam ülkesi Cibuti Fransa’dan bağımsızlığını aldı.', category: 'islam' },
    { year: 1954, title: 'Dünyanın İlk Nükleer Güç Santrali Çalıştı', description: 'Obninsk’te elektrik şebekesine enerji veren ilk nükleer santral devreye alındı.', category: 'bilim' },
  ],
  '06-28': [
    { year: 1914, title: 'Saraybosna Suikastı', description: 'Avusturya-Macaristan Veliahdı Arşidük Franz Ferdinand’a düzenlenen suikast I. Dünya Savaşı’nı tetikledi.', category: 'dunya' },
    { year: 1919, title: 'Versay Barış Antlaşması İmzalandı', description: 'I. Dünya Savaşı’nı resmen bitiren antlaşma Paris’te imzalandı.', category: 'dunya' },
  ],
  '06-29': [
    { year: 1971, title: 'Soyuz 11 Mürettebatı Kazası', description: 'İlk uzay istasyonuna kenetlenen Soyuz 11 kapsülü dönüşte basınç kaybı yaşadı.', category: 'bilim' },
    { year: 2007, title: 'İlk iPhone Satışa Çıktı', description: 'Mobil internet ve uygulama ekosistemini dönüştüren ilk iPhone raflarda yerini aldı.', category: 'bilim' },
  ],
  '06-30': [
    { year: 1908, title: 'Tunguska Olayı Yaşandı', description: 'Sibirya’da göktaşı kaynaklı olduğu düşünülen büyük atmosferik patlama meydana geldi.', category: 'bilim' },
    { year: 1960, title: 'Kongo Demokratik Cumhuriyeti Bağımsız Oldu', description: 'Belçika sömürge yönetiminin sona ermesiyle Kongo bağımsızlığını ilan etti.', category: 'dunya' },
  ],
  '07-01': [
    { year: 1926, title: 'Kabotaj Kanunu Yürürlüğe Girdi', description: 'Türk karasularında deniz taşımacılığı ve liman işletme hakkı Türk vatandaşlarına verildi (Denizcilik ve Kabotaj Bayramı).', category: 'turk' },
    { year: 1997, title: 'Hong Kong Çin’e Devredildi', description: 'İngiliz yönetimi altındaki Hong Kong egemenliği Çin Halk Cumhuriyeti’ne geçti.', category: 'dunya' },
  ],
  '07-02': [
    { year: 1937, title: 'Amelia Earhart Pasifik’te Kayboldu', description: 'Dünya turu yapan ünlü kadın pilot Amelia Earhart’ın uçağından son sinyal alındı.', category: 'dunya' },
    { year: 1993, title: 'Sivas Madımak Olayı', description: 'Sivas’ta 35 kişinin hayatını kaybettiği acı yangın olayı yaşandı.', category: 'turk' },
  ],
  '07-03': [
    { year: 1962, title: 'Cezayir Bağımsızlık Referandumu Sonuçlandı', description: 'Cezayir halkının ezici çoğunluğu bağımsızlık yönünde oy kullandı.', category: 'islam' },
    { year: 1988, title: 'Fatih Sultan Mehmet Köprüsü Açıldı', description: 'İstanbul Boğazı üzerindeki ikinci asma köprü trafiğe açıldı.', category: 'turk' },
  ],
  '07-04': [
    { year: 1187, title: 'Hıttîn Muharebesi Kazanıldı', description: 'Selâhaddin Eyyûbî komutasındaki İslam ordusu Haçlı ordusunu yenerek Kudüs’ün fethinin yolunu açtı.', category: 'islam' },
    { year: 1776, title: 'ABD Bağımsızlık Bildirgesi İlan Edildi', description: 'On üç koloni Büyük Britanya’dan ayrılarak bağımsızlığını duyurdu.', category: 'dunya' },
  ],
  '07-05': [
    { year: 1948, title: 'İngiltere’de Ulusal Sağlık Hizmeti (NHS) Kuruldu', description: 'Kamu sağlık sisteminin öncülerinden NHS hizmete başladı.', category: 'dunya' },
    { year: 1996, title: 'Koyun Dolly Doğdu', description: 'İskoçya’daki Roslin Enstitüsü’nde klonlanan koyun Dolly dünyaya geldi.', category: 'bilim' },
  ],
  '07-06': [
    { year: 1885, title: 'Kuduz Aşısı İlk Kez İnsanda Uygulandı', description: 'Louis Pasteur geliştirdiği kuduz aşısıyla dokuz yaşındaki Joseph Meister’ın hayatını kurtardı.', category: 'bilim' },
    { year: 1964, title: 'Malavi Bağımsızlığını Kazandı', description: 'Güneydoğu Afrika ülkesi Malavi bağımsız oldu.', category: 'dunya' },
  ],
  '07-07': [
    { year: 1937, title: 'Marco Polo Köprüsü Olayı', description: 'Uzak Doğu’da İkinci Çin-Japon Savaşı’nı başlatan askeri çatışma yaşandı.', category: 'dunya' },
    { year: 2005, title: 'Londra Metro Saldırıları', description: 'Londra toplu taşıma ağına yönelik terör saldırıları düzenlendi.', category: 'dunya' },
  ],
  '07-08': [
    { year: 1919, title: 'Mustafa Kemal Askerlikten İstifa Etti', description: 'Erzurum Kongresi öncesinde “Sine-i Millete” dönerek sivil bir önder olarak mücadeleyi sürdürme kararı aldı.', category: 'turk' },
    { year: 1937, title: 'Sadabat Paktı İmzalandı', description: 'Türkiye, İran, Irak ve Afganistan arasında Tahran’da Sadabat Paktı imzalandı.', category: 'turk' },
  ],
  '07-09': [
    { year: 1816, title: 'Arjantin Bağımsızlığını İlan Etti', description: 'Tucumán Kongresi’nde Arjantin’in bağımsızlığı kabul edildi.', category: 'dunya' },
    { year: 2011, title: 'Güney Sudan Bağımsız Oldu', description: 'Referandum sonrası Güney Sudan dünyanın en genç ülkelerinden biri olarak kuruldu.', category: 'dunya' },
  ],
  '07-10': [
    { year: 1856, title: 'Nikola Tesla Doğdu', description: 'Alternatif akım sisteminin öncüsü mucit ve elektrik mühendisi Nikola Tesla doğdu.', category: 'bilim' },
    { year: 1962, title: 'Telstar 1 Uydusu Fırlatıldı', description: 'Kıtalararası canlı televizyon yayını sağlayan ilk aktif iletişim uydusu uzaya gönderildi.', category: 'bilim' },
  ],
  '07-11': [
    { year: 1995, title: 'Srebrenitsa Soykırımı Başladı', description: 'Bosna-Hersek’in Srebrenitsa kentinde 8 binden fazla Boşnak Müslüman sivil katledildi; insanlık tarihinin kara lekesidir.', category: 'islam' },
    { year: 1979, title: 'Skylab Uzay İstasyonu Düştü', description: 'ABD’nin ilk uzay istasyonu Skylab kontrollü biçimde atmosfere girerek parçalandı.', category: 'bilim' },
  ],
  '07-12': [
    { year: 1932, title: 'Türk Dil Kurumu Kuruldu', description: 'Türk Dili Tetkik Cemiyeti adıyla Türkçenin araştırılması ve geliştirilmesi amacıyla TDK kuruldu.', category: 'turk' },
    { year: 1962, title: 'The Rolling Stones İlk Konserini Verdi', description: 'Müzik tarihinin uzun soluklu gruplarından Rolling Stones Londra’da sahneye çıktı.', category: 'dunya' },
  ],
  '07-13': [
    { year: 1878, title: 'Berlin Antlaşması İmzalandı', description: '93 Harbi sonrası Osmanlı Devleti ve Balkan sınırlarını yeniden çizen Berlin Antlaşması imzalandı.', category: 'turk' },
    { year: 1930, title: 'İlk FIFA Dünya Kupası Başladı', description: 'Uruguay’da düzenlenen ilk Dünya Kupası futbol turnuvası başladı.', category: 'dunya' },
  ],
  '07-14': [
    { year: 1789, title: 'Bastille Baskını (Fransız İhtilali)', description: 'Paris’te Bastille Kalesi’nin ele geçirilmesiyle Fransız İhtilali başladı.', category: 'dunya' },
    { year: 2015, title: 'New Horizons Plüton’a Ulaştı', description: 'NASA’nın New Horizons uzay aracı Plüton’un yanından geçerek ilk yakın plan fotoğrafları gönderdi.', category: 'bilim' },
  ],
  '07-15': [
    { year: 1099, title: 'Kudüs Haçlıların Eline Geçti', description: 'I. Haçlı Seferi sonucunda Kudüs işgal edildi ve şehirde büyük bir katliam yaşandı.', category: 'islam' },
    { year: 2016, title: '15 Temmuz Demokrasi ve Millî Birlik Günü', description: 'Türk milleti, darbe girişimine karşı sokaklarda ve meydanlarda demokrasi ve iradesini korudu.', category: 'turk' },
  ],
  '07-16': [
    { year: 622, title: 'Hicrî Takvimin Başlangıç Günü (1 Muharrem H.1)', description: 'Astronomik hesaplamada Hicri Kameri takvimin birinci yılı 16 Temmuz 622 Cuma günü kabul edilmiştir.', category: 'islam' },
    { year: 1969, title: 'Apollo 11 Ay Yolculuğu İçin Fırlatıldı', description: 'Neil Armstrong, Buzz Aldrin ve Michael Collins’i taşıyan Saturn V roketi Kennedy Uzay Merkezi’nden fırlatıldı.', category: 'bilim' },
  ],
  '07-17': [
    { year: 1945, title: 'Potsdam Konferansı Başladı', description: 'Savaş sonrası Avrupa’nın geleceğinin görüşüldüğü Potsdam Konferansı toplandı.', category: 'dunya' },
    { year: 1975, title: 'Apollo-Soyuz Uzay Kenetlenmesi Gerçekleşti', description: 'ABD ve Sovyet uzay araçları Dünya yörüngesinde kenetlenerek uzayda ilk uluslararası iş birliğini yaptı.', category: 'bilim' },
  ],
  '07-18': [
    { year: 1918, title: 'Nelson Mandela Doğdu', description: 'Güney Afrika’nın eşitlik mücadelesi lideri ve Nobel Barış Ödülü sahibi Nelson Mandela doğdu.', category: 'dunya' },
    { year: 1925, title: 'Nusaybin ve Güney Sınırı Düzenlemeleri', description: 'Genç Cumhuriyet döneminde güney sınır güvenliği ve imar çalışmaları sürdü.', category: 'turk' },
  ],
  '07-19': [
    { year: 711, title: 'Vadilekke (Guadalete) Savaşı Kazanıldı', description: 'Târık bin Ziyâd komutasındaki İslam ordusu Endülüs’ün kapılarını İslam medeniyetine açtı.', category: 'islam' },
    { year: 1949, title: 'Laos Bağımsız Oldu', description: 'Güneydoğu Asya ülkesi Laos Fransa’dan ayrılarak bağımsızlığını kazandı.', category: 'dunya' },
  ],
  '07-20': [
    { year: 1969, title: 'İnsanoğlu Ay’a İlk Kez Ayak Bastı', description: 'Apollo 11 astronotu Neil Armstrong Ay yüzeyine adım atarak “İnsan için küçük, insanlık için dev bir adım” dedi.', category: 'bilim' },
    { year: 1974, title: 'Kıbrıs Barış Harekâtı Başladı', description: 'Türkiye, Kıbrıs Türklerinin can güvenliğini ve adada barışı sağlamak için Kıbrıs Barış Harekâtı’nı başlattı.', category: 'turk' },
  ],
  '07-21': [
    { year: 1969, title: 'Ay’dan Dönüş Hazırlıkları Tamamlandı', description: 'Apollo 11 mürettebatı Ay’da topladıkları kaya örnekleriyle komuta modülüne dönmek üzere havalandı.', category: 'bilim' },
    { year: 1970, title: 'Asvan Yüksek Barajı Tamamlandı', description: 'Mısır’da Nil Nehri üzerindeki dev Asvan Barajı tamamlanarak tarım ve enerjiye hizmet etmeye başladı.', category: 'islam' },
  ],
  '07-22': [
    { year: 1913, title: 'Edirne Bulgar İşgalinden Kurtarıldı', description: 'II. Balkan Savaşı sırasında Osmanlı birlikleri Edirne’yi yeniden geri aldı.', category: 'turk' },
    { year: 1933, title: 'İlk Tek Başınıza Dünya Turu Uçuşu', description: 'Wiley Post tek başına uçakla dünya çevresini dolaşarak rekor kırdı.', category: 'bilim' },
  ],
  '07-23': [
    { year: 1908, title: 'II. Meşrutiyet İlan Edildi', description: 'Osmanlı Devleti’nde Kanun-ı Esasi yeniden yürürlüğe girdi ve Meclis açıldı.', category: 'turk' },
    { year: 1919, title: 'Erzurum Kongresi Başladı', description: 'Millî sınırlar içinde vatanın bölünmez bütünlüğünü vurgulayan Erzurum Kongresi toplandı.', category: 'turk' },
  ],
  '07-24': [
    { year: 1923, title: 'Lozan Barış Antlaşması İmzalandı', description: 'Türkiye Cumhuriyeti’nin tam bağımsızlığını ve egemenliğini tescilleyen Lozan Antlaşması İsviçre’de imzalandı.', category: 'turk' },
    { year: 1908, title: 'Basında Sansür Kaldırıldı', description: 'İstanbul gazeteleri sansür memurlarına gönderilmeden yayımlanmaya başlandı (24 Temmuz Gazeteciler ve Basın Bayramı).', category: 'turk' },
  ],
  '07-25': [
    { year: 1978, title: 'İlk Tüp Bebek (IVF) Dünyaya Geldi', description: 'Tıp tarihinde in vitro fertilizasyon yöntemiyle Louise Brown İngiltere’de doğdu.', category: 'bilim' },
    { year: 1957, title: 'Tunus Cumhuriyeti İlan Edildi', description: 'Tunus’ta beylik yönetimi sona erdi ve cumhuriyet kuruldu.', category: 'islam' },
  ],
  '07-26': [
    { year: 1956, title: 'Süveyş Kanalı Millîleştirildi', description: 'Mısır Cumhurbaşkanı Cemal Abdünnasır Süveyş Kanalı’nı millîleştirdiğini açıkladı.', category: 'islam' },
    { year: 1963, title: 'Üsküp Depremi Yaşandı', description: 'Makedonya’nın Üsküp kentinde meydana gelen büyük depremde tarihi Osmanlı eserleri de zarar gördü.', category: 'dunya' },
  ],
  '07-27': [
    { year: 1299, title: 'Osmanlı Beyliği’nin Geleneksel Kuruluş Günü', description: 'Osman Gazi’nin hutbe okuttuğu ve bağımsızlık alametlerini tesis ettiği kuruluş yıl dönümü olarak anılır.', category: 'turk' },
    { year: 1953, title: 'Kore Savaşı Ateşkesi İmzalandı', description: 'Panmunjom’da imzalanan ateşkes antlaşmasıyla Kore Savaşı’ndaki çatışmalar durdu.', category: 'dunya' },
  ],
  '07-28': [
    { year: 1402, title: 'Ankara Savaşı Yapıldı', description: 'Yıldırım Bayezid ile Timur arasında gerçekleşen Ankara Savaşı sonrası Osmanlı’da Fetret Devri başladı.', category: 'turk' },
    { year: 1914, title: 'I. Dünya Savaşı Başladı', description: 'Avusturya-Macaristan’ın Sırbistan’a savaş ilan etmesiyle I. Dünya Savaşı resmen başladı.', category: 'dunya' },
  ],
  '07-29': [
    { year: 1958, title: 'NASA Kuruldu', description: 'ABD Ulusal Havacılık ve Uzay Dairesi (NASA) kanunla resmen kuruldu.', category: 'bilim' },
    { year: 1981, title: 'Prens Charles ve Diana Evlendi', description: 'Londra Aziz Paul Katedrali’ndeki töreni dünya genelinde milyonlarca kişi takip etti.', category: 'dunya' },
  ],
  '07-30': [
    { year: 1930, title: 'İlk Dünya Kupası Finali Oynandı', description: 'Ev sahibi Uruguay, Arjantin’i yenerek ilk FIFA Dünya Kupası’nı kazandı.', category: 'dunya' },
    { year: 1971, title: 'Apollo 15 Ay Yüzeyine İndi', description: 'Ay yüzeyinde ilk kez elektrikli Ay aracı (Lunar Rover) kullanan Apollo 15 görevi Ay’a ulaştı.', category: 'bilim' },
  ],
  '07-31': [
    { year: 1932, title: 'Keriman Halis ve Cumhuriyet Dönemi Kültür Etkinlikleri', description: 'Türkiye’nin uluslararası kültür ve spor temsilleri artmaya başladı.', category: 'turk' },
    { year: 1964, title: 'Ranger 7 Ay’ın Yakın Çekim Fotoğraflarını Çekti', description: 'NASA’nın Ranger 7 aracı Ay’a çarpmadan önce binlerce net fotoğraf gönderdi.', category: 'bilim' },
  ],
  '08-01': [
    { year: 1571, title: 'Kıbrıs’ın Fethi Tamamlandı', description: 'Lala Mustafa Paşa komutasındaki Osmanlı ordusu Mağusa’yı alarak Kıbrıs’ın fethini tamamladı.', category: 'turk' },
    { year: 1966, title: 'Yükseköğretim ve Kültür Reformları', description: 'Dünya genelinde birçok Afrika ülkesi bağımsızlık yıldönümünü kutlamaya başladı (1 Ağustos Benin Bağımsızlık Günü).', category: 'dunya' },
  ],
  '08-02': [
    { year: 1934, title: 'Hindenburg Öldü ve Almanya’da Otoriterleşme Arttı', description: 'Paul von Hindenburg’un ölümü sonrası Adolf Hitler tüm yetkileri kendinde topladı.', category: 'dunya' },
    { year: 1990, title: 'Körfez Krizi Başladı', description: 'Irak ordusunun Kuveyt’i işgal etmesiyle Körfez Savaşı’na giden süreç başladı.', category: 'dunya' },
  ],
  '08-03': [
    { year: 1492, title: 'Kristof Kolomb İlk Keşif Seferine Çıktı', description: 'Kolomb, Atlantik’i geçmek üzere İspanya’nın Palos limanından demir aldı.', category: 'dunya' },
    { year: 1960, title: 'Nijer Bağımsızlığını Kazandı', description: 'Batı Afrika İslam ülkesi Nijer bağımsızlığına kavuştu.', category: 'islam' },
  ],
  '08-04': [
    { year: 1914, title: 'İngiltere Almanya’ya Savaş İlan Etti', description: 'Belçika’nın işgali üzerine Birleşik Krallık I. Dünya Savaşı’na girdi.', category: 'dunya' },
    { year: 2020, title: 'Beyrut Limanı Patlaması Yaşandı', description: 'Lübnan’ın başkenti Beyrut’taki limanda büyük bir patlama meydana geldi.', category: 'dunya' },
  ],
  '08-05': [
    { year: 1962, title: 'Nelson Mandela Tutuklandı', description: 'Güney Afrika’da özgürlük mücadelesi yürüten Nelson Mandela yakalanarak 27 yıllık hapis süreci başladı.', category: 'dunya' },
    { year: 2012, title: 'Curiosity Mars’a İndi', description: 'NASA’nın Curiosity keşif aracı Mars’taki Gale Krateri’ne başarılı iniş gerçekleştirdi.', category: 'bilim' },
  ],
  '08-06': [
    { year: 1945, title: 'Hiroşima’ya Atom Bombası Atıldı', description: 'Tarihte savaşta kullanılan ilk nükleer silah Japonya’nın Hiroşima kentine atıldı.', category: 'dunya' },
    { year: 1991, title: 'İlk Web Sitesi Yayına Girdi', description: 'Tim Berners-Lee, World Wide Web projesini anlatan dünyanın ilk web sayfasını yayımladı.', category: 'bilim' },
  ],
  '08-07': [
    { year: 1960, title: 'Fildişi Sahili Bağımsız Oldu', description: 'Batı Afrika ülkesi Fildişi Sahili Fransa’dan ayrılarak bağımsızlığını ilan etti.', category: 'dunya' },
    { year: 1974, title: 'Philippe Petit İkiz Kuleler Arasında Yürüdü', description: 'Fransız cambaz New York’taki Dünya Ticaret Merkezi kuleleri arasında gerilen ip üzerinde yürüdü.', category: 'dunya' },
  ],
  '08-08': [
    { year: 1915, title: 'Anafartalar Zaferi İçin Tarihî Atama', description: 'Mustafa Kemal Bey Anafartalar Grubu Komutanlığına atanarak Çanakkale’de düşmanı durdurdu.', category: 'turk' },
    { year: 1967, title: 'ASEAN Kuruldu', description: 'Güneydoğu Asya Uluslar Birliği (ASEAN) Bangkok’ta kuruldu.', category: 'dunya' },
  ],
  '08-09': [
    { year: 1945, title: 'Nagazaki’ye Atom Bombası Atıldı', description: 'Japonya’nın Nagazaki kentine atılan ikinci atom bombasının ardından Japonya teslim olma sürecine girdi.', category: 'dunya' },
    { year: 1965, title: 'Singapur Bağımsız Oldu', description: 'Singapur Malezya Federasyonu’ndan ayrılarak bağımsız bir şehir devleti oldu.', category: 'dunya' },
  ],
  '08-10': [
    { year: 1915, title: 'Conkbayırı Süngü Hücumu Zaferi', description: 'Anafartalar Grup Komutanı Mustafa Kemal, Conkbayırı’nda şarapnel parçası göğsündeki saate isabet ederek kurtuldu ve zafer kazanıldı.', category: 'turk' },
    { year: 1920, title: 'Sevr Antlaşması Taslağı İmzalandı (Ölü Doğmuş Antlaşma)', description: 'TBMM tarafından reddedilen ve hiçbir zaman yürürlüğe girmeyen Sevr belgesi imzalandı.', category: 'turk' },
  ],
  '08-11': [
    { year: 1473, title: 'Otlukbeli Muharebesi Kazanıldı', description: 'Fatih Sultan Mehmed komutasındaki Osmanlı ordusu Akkoyunlu hükümdarı Uzun Hasan’ı yendi.', category: 'turk' },
    { year: 1960, title: 'Çad Bağımsızlığını İlan Etti', description: 'Orta Afrika İslam ülkesi Çad bağımsızlığına kavuştu.', category: 'islam' },
  ],
  '08-12': [
    { year: 1981, title: 'IBM PC Piyasaya Çıktı', description: 'Kişisel bilgisayarların yaygınlaşmasında dönüm noktası olan IBM 5150 tanıtıldı.', category: 'bilim' },
    { year: 2000, title: 'Kursk Denizaltısı Kazası', description: 'Rusya’ya ait nükleer denizaltı Kursk Barents Denizi’nde battı.', category: 'dunya' },
  ],
  '08-13': [
    { year: 1961, title: 'Berlin Duvarı İnşası Başladı', description: 'Doğu Almanya yönetimi Batı Berlin ile sınır boyunca dikenli tel ve duvar örmeye başladı.', category: 'dunya' },
    { year: 1913, title: 'Paslanmaz Çelik İcat Edildi', description: 'Harry Brearley Sheffield’da ilk korozyona dayanıklı paslanmaz çeliği üretti.', category: 'bilim' },
  ],
  '08-14': [
    { year: 1947, title: 'Pakistan Bağımsızlığını Kazandı', description: 'Muhammed Ali Cinnah önderliğinde Pakistan bağımsız devlet olarak kuruldu.', category: 'islam' },
    { year: 1945, title: 'Japonya’nın Teslimiyeti Açıklandı', description: 'Japonya İmparatoru Müttefiklerin koşulsuz teslim şartlarını kabul etti.', category: 'dunya' },
  ],
  '08-15': [
    { year: 1461, title: 'Trabzon Osmanlı Topraklarına Katıldı', description: 'Fatih Sultan Mehmed Trabzon seferiyle Karadeniz kıyılarındaki Osmanlı birliğini tamamladı.', category: 'turk' },
    { year: 1947, title: 'Hindistan Bağımsızlığını Kazandı', description: 'İngiliz sömürge yönetiminin sona ermesiyle Hindistan bağımsız oldu.', category: 'dunya' },
  ],
  '08-16': [
    { year: 1960, title: 'Kıbrıs Cumhuriyeti Kuruldu', description: 'Zürih ve Londra antlaşmalarıyla Kıbrıs’ta iki toplumlu ortak cumhuriyet ilan edildi.', category: 'turk' },
    { year: 1977, title: 'Elvis Presley Vefat Etti', description: 'Müzik tarihinin en çok tanınan sanatçılarından Elvis Presley Memphis’te hayatını kaybetti.', category: 'dunya' },
  ],
  '08-17': [
    { year: 1945, title: 'Endonezya Bağımsızlığını İlan Etti', description: 'Dünyanın en kalabalık Müslüman ülkesi Endonezya, Sukarno liderliğinde bağımsızlığını duyurdu.', category: 'islam' },
    { year: 1999, title: '17 Ağustos Marmara Depremi Yaşandı', description: 'Kocaeli Gölcük merkezli 7,4 büyüklüğündeki deprem Marmara Bölgesi’nde büyük yıkıma ve can kaybına yol açtı.', category: 'turk' },
  ],
  '08-18': [
    { year: 1868, title: 'Helyum Elementi Keşfedildi', description: 'Gökbilimci Pierre Janssen Güneş tutulması sırasında Güneş tayfında helyumun izini tespit etti.', category: 'bilim' },
    { year: 1920, title: 'ABD’de Kadınlara Oy Hakkı Onaylandı', description: 'Anayasanın 19. Ek Maddesi onaylanarak kadınlara seçimlerde oy hakkı tanındı.', category: 'dunya' },
  ],
  '08-19': [
    { year: 1919, title: 'Afganistan Bağımsızlığını Kazandı', description: 'Afganistan dış politikada da tam bağımsızlığını elde etti.', category: 'islam' },
    { year: 1960, title: 'Sputnik 5 Uzaya Fırlatıldı', description: 'Belka ve Strelka adlı köpekleri taşıyan Sputnik 5 yörüngeye çıktı ve canlı olarak geri döndü.', category: 'bilim' },
  ],
  '08-20': [
    { year: 1977, title: 'Voyager 2 Uzaya Fırlatıldı', description: 'Güneş sisteminin dış gezegenlerini inceleyen Voyager 2 uzay aracı fırlatıldı.', category: 'bilim' },
    { year: 1968, title: 'Prag Baharı Müdahalesi', description: 'Varşova Paktı kuvvetleri Çekoslovakya’daki reform sürecini durdurmak üzere Prag’a girdi.', category: 'dunya' },
  ],
  '08-21': [
    { year: 1959, title: 'Hawaii ABD’nin 50. Eyaleti Oldu', description: 'Pasifik’teki Hawaii adaları ABD’nin 50. eyaleti olarak birliğe katıldı.', category: 'dunya' },
    { year: 1969, title: 'Mescid-i Aksâ Kundaklama Girişimi', description: 'Kudüs’teki Mescid-i Aksâ’da çıkan yangın üzerine İslam İşbirliği Teşkilatı’nın kurulmasına giden süreç başladı.', category: 'islam' },
  ],
  '08-22': [
    { year: 1864, title: 'İlk Cenevre Sözleşmesi İmzalandı', description: 'Savaş yaralılarının korunması ve Kızılhaç/Kızılay ilkelerinin uluslararası hukuka girişi sağlandı.', category: 'dunya' },
    { year: 1911, title: 'Mona Lisa Çalındı', description: 'Leonardo da Vinci’nin tablosu Mona Lisa Louvre Müzesi’nden çalındı (iki yıl sonra bulundu).', category: 'dunya' },
  ],
  '08-23': [
    { year: 1514, title: 'Çaldıran Muharebesi Kazanıldı', description: 'Yavuz Sultan Selim komutasındaki Osmanlı ordusu Doğu Anadolu’da stratejik zafer elde etti.', category: 'turk' },
    { year: 1921, title: 'Sakarya Meydan Muharebesi Başladı', description: '22 gün 22 gece sürecek olan Sakarya Savaşı başladı; “Hattı müdafaa yoktur, sathı müdafaa vardır.”', category: 'turk' },
  ],
  '08-24': [
    { year: 1516, title: 'Mercidabık Muharebesi Kazanıldı', description: 'Yavuz Sultan Selim komutasındaki Osmanlı ordusu Halep yakınlarında zafer kazanarak Suriye kapılarını açtı.', category: 'turk' },
    { year: 2016, title: 'Fırat Kalkanı Harekâtı Başladı', description: 'Türk Silahlı Kuvvetleri sınır güvenliğini sağlamak amacıyla harekât başlattı.', category: 'turk' },
  ],
  '08-25': [
    { year: 1944, title: 'Paris İşgalden Kurtarıldı', description: 'Müttefikler ve Fransız direniş güçleri Paris’in kontrolünü geri aldı.', category: 'dunya' },
    { year: 2012, title: 'Neil Armstrong Vefat Etti', description: 'Ay’a ayak basan ilk insan Neil Armstrong 82 yaşında hayatını kaybetti.', category: 'bilim' },
  ],
  '08-26': [
    { year: 1071, title: 'Malazgirt Zaferi İle Anadolu’nun Kapıları Açıldı', description: 'Büyük Selçuklu Sultanı Alparslan, Bizans ordusunu yenerek Anadolu’yu Türk ve İslam yurdu haline getirdi.', category: 'islam' },
    { year: 1922, title: 'Büyük Taarruz Başladı', description: 'Kocatepe’den verilen emirle Türk ordusunun kurtuluş için başlattığı Büyük Taarruz harekâtı başladı.', category: 'turk' },
  ],
  '08-27': [
    { year: 1922, title: 'Afyonkarahisar Kurtarıldı', description: 'Büyük Taarruz’un ikinci gününde Türk süvari ve piyade birlikleri Afyonkarahisar’ı geri aldı.', category: 'turk' },
    { year: 1883, title: 'Krakatoa Yanardağı Patlaması', description: 'Endonezya’daki Krakatoa Yanardağı tarihin kaydedilen en gürültülü volkanik patlamasını gerçekleştirdi.', category: 'bilim' },
  ],
  '08-28': [
    { year: 1963, title: '“Bir Hayalim Var” Konuşması Yapıldı', description: 'Martin Luther King Jr. Washington’da 250 bin kişiye eşitlik çağrısı yapan tarihî konuşmasını yaptı.', category: 'dunya' },
    { year: 2007, title: 'Abdullah Gül 11. Cumhurbaşkanı Seçildi', description: 'TBMM’de yapılan seçimle Abdullah Gül Türkiye’nin 11. Cumhurbaşkanı oldu.', category: 'turk' },
  ],
  '08-29': [
    { year: 1521, title: 'Belgrad Osmanlı Topraklarına Katıldı', description: 'Kanuni Sultan Süleyman komutasındaki Osmanlı ordusu Belgrad kalesini fethetti.', category: 'turk' },
    { year: 1526, title: 'Mohaç Meydan Muharebesi Kazanıldı', description: 'Kanuni Sultan Süleyman komutasındaki Osmanlı ordusu iki saat içinde Mohaç Zaferi’ni kazandı.', category: 'turk' },
  ],
  '08-30': [
    { year: 1922, title: '30 Ağustos Zafer Bayramı (Büyük Zafer)', description: 'Dumlupınar Başkomutanlık Meydan Muharebesi’nde kazanılan kesin zaferle Anadolu’nun işgali son buldu.', category: 'turk' },
    { year: 1922, title: 'Kütahya’nın Kurtuluşu', description: 'Büyük Zafer gününde Kütahya düşman işgalinden kurtarıldı.', category: 'turk' },
  ],
  '08-31': [
    { year: 1876, title: 'Sultan II. Abdülhamid Tahta Çıktı', description: 'Osmanlı Padişahı Sultan II. Abdülhamid 33 yıl sürecek saltanatına başladı.', category: 'turk' },
    { year: 1991, title: 'Kırgızistan ve Özbekistan Bağımsızlık İlan Etti', description: 'Türk dünyasından iki kardeş cumhuriyet bağımsızlıklarını ilan etti.', category: 'turk' },
  ],
  '09-01': [
    { year: 1922, title: 'Uşak’ın Kurtuluşu ve “Ordular İlk Hedefiniz Akdeniz’dir” Emri', description: 'Başkomutan Mustafa Kemal Paşa, Uşak’ın kurtuluşunun ardından ordulara Akdeniz hedefini verdi.', category: 'turk' },
    { year: 1939, title: 'II. Dünya Savaşı Başladı', description: 'Almanya’nın Polonya’ya saldırmasıyla II. Dünya Savaşı başladı.', category: 'dunya' },
  ],
  '09-02': [
    { year: 1922, title: 'Eskişehir’in Kurtuluşu', description: 'Büyük Taarruz’u sürdüren Türk ordusu Eskişehir’i işgalden kurtardı.', category: 'turk' },
    { year: 1945, title: 'II. Dünya Savaşı Resmen Sona Erdi', description: 'Japonya’nın USS Missouri zırhlısında teslim belgesini imzalamasıyla savaş bitti.', category: 'dunya' },
  ],
  '09-03': [
    { year: 1971, title: 'Katar Bağımsızlığını Kazandı', description: 'Basra Körfezi ülkesi Katar bağımsız bir devlet oldu.', category: 'islam' },
    { year: 1976, title: 'Viking 2 Mars’a İndi', description: 'NASA’nın Viking 2 uzay aracı Mars yüzeyine başarılı iniş yaptı.', category: 'bilim' },
  ],
  '09-04': [
    { year: 1919, title: 'Sivas Kongresi Başladı', description: 'Tüm millî cemiyetlerin birleştirildiği ve manda/himayenin kesinlikle reddedildiği Sivas Kongresi toplandı.', category: 'turk' },
    { year: 1998, title: 'Google Kuruldu', description: 'Larry Page ve Sergey Brin arama motoru şirketi Google’ı kurdu.', category: 'bilim' },
  ],
  '09-05': [
    { year: 1922, title: 'Bilecik ve Nazilli’nin Kurtuluşu', description: 'İzmir’e ilerleyen Türk birlikleri Batı Anadolu şehirlerini birer birer kurtardı.', category: 'turk' },
    { year: 1977, title: 'Voyager 1 Uzaya Fırlatıldı', description: 'Günümüzde yıldızlararası uzaya ulaşmış olan en uzak insan yapımı araç Voyager 1 fırlatıldı.', category: 'bilim' },
  ],
  '09-06': [
    { year: 1566, title: 'Kanuni Sultan Süleyman Vefat Etti', description: '46 yıl boyunca Osmanlı tahtında kalan Kanuni Sultan Süleyman Zigetvar Seferi sırasında vefat etti.', category: 'turk' },
    { year: 1922, title: 'Balıkesir ve İnegöl’ün Kurtuluşu', description: 'Türk süvari birlikleri Balıkesir’e girerek şehri özgürlüğüne kavuşturdu.', category: 'turk' },
  ],
  '09-07': [
    { year: 1922, title: 'Aydın’ın Kurtuluşu', description: 'Ege’nin önemli merkezlerinden Aydın işgalden kurtarıldı.', category: 'turk' },
    { year: 1822, title: 'Brezilya Bağımsızlığını İlan Etti', description: 'Brezilya Portekiz’den ayrılarak bağımsızlığını duyurdu.', category: 'dunya' },
  ],
  '09-08': [
    { year: 1922, title: 'Manisa’nın Kurtuluşu', description: 'Manisa’nın kurtarılmasıyla Türk ordusu İzmir kapılarına dayandı.', category: 'turk' },
    { year: 1966, title: 'Uzay Yolu (Star Trek) Yayına Başladı', description: 'Bilim kurgu televizyon tarihinin klasik dizisi ilk kez yayımlandı.', category: 'dunya' },
  ],
  '09-09': [
    { year: 1922, title: 'İzmir’in Kurtuluşu', description: 'Türk süvarilerinin İzmir’e girmesi ve Hükûmet Konağı’na Türk bayrağının çekilmesiyle Millî Mücadele zaferle taçlandı.', category: 'turk' },
    { year: 1991, title: 'Tacikistan Bağımsızlığını İlan Etti', description: 'Orta Asya ülkesi Tacikistan bağımsız devlet oldu.', category: 'islam' },
  ],
  '09-10': [
    { year: 1977, title: 'Avrupa’da Giyotin Cezasına Son Verildi', description: 'Fransa’da idam yöntemlerinden biri tarih sahnesinden çekildi; 2008’de CERN Büyük Hadron Çarpıştırıcısı çalıştırıldı.', category: 'bilim' },
    { year: 2008, title: 'Büyük Hadron Çarpıştırıcısı (LHC) İlk Demeti Başlattı', description: 'CERN’de dünyanın en büyük parçacık fiziği laboratuvarı ilk kez çalıştırıldı.', category: 'bilim' },
  ],
  '09-11': [
    { year: 1922, title: 'Bursa’nın Kurtuluşu', description: 'Osmanlı’nın ilk başkenti Bursa düşman işgalinden kurtarıldı.', category: 'turk' },
    { year: 2001, title: '11 Eylül Saldırıları Yaşandı', description: 'ABD’de New York ve Washington’a yönelik hava saldırıları küresel siyaseti derinden etkiledi.', category: 'dunya' },
  ],
  '09-12': [
    { year: 1980, title: '12 Eylül Askerî Darbesi', description: 'Türk Silahlı Kuvvetleri ülke yönetimine el koydu.', category: 'turk' },
    { year: 1953, title: 'Nikita Kruşçev Sovyet Lideri Seçildi', description: 'Sovyetler Birliği Komünist Partisi Birinci Sekreterliğine Kruşçev getirildi.', category: 'dunya' },
  ],
  '09-13': [
    { year: 1921, title: 'Sakarya Meydan Muharebesi Zaferle Sona Erdi', description: '22 gün süren destansı savunma savaşı Türk ordusunun kesin zaferiyle bitti.', category: 'turk' },
    { year: 1993, title: 'Oslo Barış İlkeleri İmzalandı', description: 'Filistin-İsrail barış süreci çerçevesinde Washington’da imza töreni düzenlendi.', category: 'dunya' },
  ],
  '09-14': [
    { year: 1829, title: 'Edirne Antlaşması İmzalandı', description: 'Osmanlı-Rus savaşını bitiren Edirne Antlaşması imzalandı.', category: 'turk' },
    { year: 1960, title: 'OPEC Kuruldu', description: 'Petrol İhraç Eden Ülkeler Örgütü (OPEC) Bağdat’ta beş kurucu ülke tarafından kuruldu.', category: 'islam' },
  ],
  '09-15': [
    { year: 1918, title: 'Kafkas İslam Ordusu Bakü’yü Kurtardı', description: 'Nuri Paşa komutasındaki Kafkas İslam Ordusu, Azerbaycan’ın başkenti Bakü’yü işgalden kurtardı.', category: 'turk' },
    { year: 1928, title: 'Alexander Fleming Penisilini Keşfetti', description: 'Tıp tarihinde antibiyotik çağını başlatan penisilin küfü keşfedildi.', category: 'bilim' },
  ],
  '09-16': [
    { year: 1931, title: 'Ömer Muhtar İdam Edildi', description: 'Libya’da İtalyan sömürgeciliğine karşı direnen “Çöl Aslanı” Ömer Muhtar şehit edildi.', category: 'islam' },
    { year: 1987, title: 'Montreal Protokolü İmzalandı', description: 'Ozon tabakasını incelten maddelerin yasaklanması için uluslararası antlaşma imzalandı.', category: 'bilim' },
  ],
  '09-17': [
    { year: 1176, title: 'Miryokefalon Zaferi Kazanıldı', description: 'Anadolu Selçuklu Sultanı II. Kılıçarslan, Bizans ordusunu yenerek Anadolu’nun kesin Türk yurdu olduğunu belgeledi.', category: 'turk' },
    { year: 1961, title: 'Adnan Menderes İdam Edildi', description: 'Eski Başbakan Adnan Menderes Yassıada kararları sonrası İmralı’da idam edildi.', category: 'turk' },
  ],
  '09-18': [
    { year: 1922, title: 'Bandırma’nın Kurtuluşu ve Batı Anadolu’nun Özgürlüğü', description: 'Son düşman birliklerinin Bandırma’dan çekilmesiyle Batı Anadolu işgalden tamamen temizlendi.', category: 'turk' },
    { year: 1973, title: 'Almanya ve Bahamalar BM’ye Katıldı', description: 'İki Alman devleti Birleşmiş Milletler’e üye kabul edildi.', category: 'dunya' },
  ],
  '09-19': [
    { year: 1921, title: 'Atatürk’e Gazilik Unvanı ve Mareşal Rütbesi Verildi', description: 'Sakarya Zaferi’nin ardından TBMM tarafından Mustafa Kemal Paşa’ya Gazi ve Mareşal unvanları verildi (Gaziler Günü).', category: 'turk' },
    { year: 1890, title: 'Ertuğrul Fırkateyni Japonya’da Battı', description: 'Japonya’ya dostluk ziyareti yapan Osmanlı gemisi Ertuğrul Fırkateyni tayfunda battı; 500’den fazla denizcimiz şehit oldu.', category: 'turk' },
  ],
  '09-20': [
    { year: 1519, title: 'Macellan Dünya Turuna Çıktı', description: 'Ferdinand Macellan liderliğindeki filo İspanya’dan demir alarak dünyanın çevresini dolaşacak yolculuğa başladı.', category: 'dunya' },
    { year: 1946, title: 'İlk Cannes Film Festivali Başladı', description: 'Uluslararası sinema buluşmalarından Cannes Film Festivali açıldı.', category: 'dunya' },
  ],
  '09-21': [
    { year: 1937, title: 'The Hobbit Yayımlandı', description: 'J.R.R. Tolkien’in fantastik edebiyat klasiği yayımlandı.', category: 'dunya' },
    { year: 1991, title: 'Ermenistan Referandumla Bağımsızlık Kararı Aldı', description: 'Sovyetler Birliği’nin dağılma sürecinde bağımsızlık kararı onaylandı.', category: 'dunya' },
  ],
  '09-22': [
    { year: 1920, title: 'Bakü’de Doğu Halkları Kurultayı ve Kars Hazırlıkları', description: 'Anadolu ve Kafkaslarda istiklal mücadelesi dayanışması pekişti.', category: 'turk' },
    { year: 1960, title: 'Mali Bağımsızlığını Kazandı', description: 'Batı Afrika İslam ülkesi Mali Cumhuriyeti bağımsızlığını ilan etti.', category: 'islam' },
  ],
  '09-23': [
    { year: 1846, title: 'Neptün Gezegeni Keşfedildi', description: 'Matematiksel hesaplarla öngörülen Neptün gezegeni Berlin Gözlemevi’nde gözlemlendi.', category: 'bilim' },
    { year: 1932, title: 'Suudi Arabistan Krallığı Kuruldu', description: 'Hicaz ve Necid bölgeleri birleşerek Suudi Arabistan adını aldı.', category: 'islam' },
  ],
  '09-24': [
    { year: 622, title: 'Peygamber Efendimiz (s.a.v.) Medine’ye Ulaştı (Kubâ)', description: 'Hicret yolculuğunun ardından Resûlullah (s.a.v.) Medine yakınındaki Kubâ’ya ulaştı ve ilk mescidin temelini attı.', category: 'islam' },
    { year: 1957, title: 'Keban ve Anadolu Altyapı Yatırımları', description: 'Türkiye’de baraj, karayolu ve haberleşme projeleri hız kazandı.', category: 'turk' },
  ],
  '09-25': [
    { year: 1396, title: 'Niğbolu Zaferi Kazanıldı', description: 'Yıldırım Bayezid komutasındaki Osmanlı ordusu büyük Haçlı ordusunu Niğbolu’da kesin yenilgiye uğrattı.', category: 'islam' },
    { year: 1969, title: 'İslam İşbirliği Teşkilatı (İİT) Kuruldu', description: 'Rabat Zirvesi’nde İslam ülkelerinin ortak dayanışma teşkilatı olan İİT kuruldu.', category: 'islam' },
  ],
  '09-26': [
    { year: 1932, title: 'Birinci Türk Dil Kurultayı Toplandı (Dil Bayramı)', description: 'Dolmabahçe Sarayı’nda düzenlenen kurultay nedeniyle 26 Eylül Türk Dil Bayramı olarak kutlanır.', category: 'turk' },
    { year: 1960, title: 'İlk Televizyon Seçim Tartışması Yapıldı', description: 'John F. Kennedy ve Richard Nixon canlı yayında karşı karşıya geldi.', category: 'dunya' },
  ],
  '09-27': [
    { year: 1538, title: 'Preveze Deniz Zaferi Kazanıldı', description: 'Barbaros Hayreddin Paşa komutasındaki Osmanlı donanması Haçlı donanmasını yenerek Akdeniz’de Türk hâkimiyetini kurdu.', category: 'turk' },
    { year: 1825, title: 'İlk Yolcu Taşıyan Buharlı Tren Seferi Yapıldı', description: 'George Stephenson’ın lokomotifi İngiltere’de ilk demiryolu yolcu seferini gerçekleştirdi.', category: 'bilim' },
  ],
  '09-28': [
    { year: 1538, title: 'Akdeniz’in Türk Gölü İlan Edilişi (Preveze’nin Ertesi)', description: 'Preveze Zaferi’nin sonuçları Osmanlı denizcilik tarihinde Deniz Kuvvetleri Günü olarak yerini aldı.', category: 'turk' },
    { year: 1895, title: 'Louis Pasteur Vefat Etti', description: 'Mikrobiyoloji ve pastörizasyonun öncüsü Fransız bilim insanı Louis Pasteur hayatını kaybetti.', category: 'bilim' },
  ],
  '09-29': [
    { year: 1911, title: 'Trablusgarp Savaşı Başladı', description: 'İtalya’nın Osmanlı toprağı Trablusgarp’a saldırmasıyla savaş başladı; Mustafa Kemal ve Enver Bey gönüllü olarak cepheye gitti.', category: 'turk' },
    { year: 1954, title: 'CERN Kuruldu', description: 'Avrupa Nükleer Araştırma Merkezi (CERN) Cenevre’de 12 ülkenin imzasıyla kuruldu.', category: 'bilim' },
  ],
  '09-30': [
    { year: 1207, title: 'Mevlânâ Celâleddîn-i Rûmî Doğdu', description: 'Büyük İslam mutasavvıfı ve Mesnevî’nin müellifi Mevlânâ Celâleddîn-i Rûmî Belh’te dünyaya geldi.', category: 'islam' },
    { year: 1966, title: 'Botsvana Bağımsızlığını Kazandı', description: 'Güney Afrika ülkesi Botsvana bağımsız bir cumhuriyet oldu.', category: 'dunya' },
  ],
  '10-01': [
    { year: 1949, title: 'Çin Halk Cumhuriyeti İlan Edildi', description: 'Pekin’deki Tiananmen Meydanı’nda Çin Halk Cumhuriyeti’nin kuruluşu ilan edildi.', category: 'dunya' },
    { year: 1960, title: 'Nijerya Bağımsızlığını Kazandı', description: 'Afrika’nın en kalabalık ülkesi Nijerya bağımsızlığına kavuştu.', category: 'islam' },
  ],
  '10-02': [
    { year: 1187, title: 'Selâhaddin Eyyûbî Kudüs’ü Fethetti', description: '88 yıllık Haçlı işgalinin ardından Kudüs fethedildi; Mescid-i Aksâ yeniden ibadete açıldı ve halka emniyet verildi.', category: 'islam' },
    { year: 1869, title: 'Mahatma Gandhi Doğdu', description: 'Hindistan bağımsızlık hareketinin önderi Gandhi dünyaya geldi.', category: 'dunya' },
  ],
  '10-03': [
    { year: 1932, title: 'Irak Milletler Cemiyetine Üye Oldu', description: 'İngiliz mandasının sona ermesiyle Irak bağımsız bir devlet olarak uluslararası topluma katıldı.', category: 'islam' },
    { year: 1990, title: 'İki Almanya Resmen Birleşti', description: 'Doğu ve Batı Almanya tek bayrak altında birleşerek Alman Birliği sağlandı.', category: 'dunya' },
  ],
  '10-04': [
    { year: 1957, title: 'Sputnik 1 Uzaya Fırlatıldı', description: 'Dünya yörüngesine oturan ilk yapay uydu Sputnik 1 uzay çağını başlattı.', category: 'bilim' },
    { year: 1926, title: 'Türk Medeni Kanunu Yürürlüğe Girdi', description: 'Modern hukuk düzenlemesini getiren Türk Medeni Kanunu ülke genelinde uygulanmaya başladı.', category: 'turk' },
  ],
  '10-05': [
    { year: 1908, title: 'Bulgaristan Bağımsızlığını İlan Etti', description: 'Osmanlı’ya bağlı Bulgaristan Prensliği tam bağımsız krallık olduğunu duyurdu.', category: 'turk' },
    { year: 2011, title: 'Steve Jobs Vefat Etti', description: 'Apple’ın kurucularından teknoloji öncüsü Steve Jobs hayatını kaybetti.', category: 'bilim' },
  ],
  '10-06': [
    { year: 1923, title: 'İstanbul’un Kurtuluşu', description: 'Şükrü Naili Paşa komutasındaki Türk ordusu İstanbul’a girerek beş yıl süren işgale son verdi.', category: 'turk' },
    { year: 1973, title: 'Yom Kippur (Ramazan) Savaşı Başladı', description: 'Mısır ve Suriye ordularının Süveyş ve Golan’a harekâtıyla 1973 Savaşı başladı.', category: 'islam' },
  ],
  '10-07': [
    { year: 1571, title: 'İnebahtı Deniz Savaşı Yapıldı', description: 'Osmanlı donanması ile Kutsal İttifak donanması arasında tarihin büyük kadırga savaşlarından biri yaşandı.', category: 'turk' },
    { year: 1885, title: 'Niels Bohr Doğdu', description: 'Atom yapısı ve kuantum fiziğine öncülük eden Nobel ödüllü fizikçi Niels Bohr doğdu.', category: 'bilim' },
  ],
  '10-08': [
    { year: 1912, title: 'Birinci Balkan Savaşı Başladı', description: 'Karadağ’ın Osmanlı Devleti’ne savaş ilan etmesiyle Balkan Savaşları başladı.', category: 'turk' },
    { year: 1967, title: 'Che Guevara Bolivya’da Yakalandı', description: 'Latin Amerika devrim hareketinin tanınmış figürü Ernesto Che Guevara yakalandı.', category: 'dunya' },
  ],
  '10-09': [
    { year: 1874, title: 'Dünya Posta Birliği (UPU) Kuruldu', description: 'Ülkeler arası posta ulaşımını düzenleyen Bern Antlaşması imzalandı.', category: 'dunya' },
    { year: 1962, title: 'Uganda Bağımsızlığını Kazandı', description: 'Doğu Afrika ülkesi Uganda Birleşik Krallık’tan bağımsızlığını aldı.', category: 'dunya' },
  ],
  '10-10': [
    { year: 680, title: 'Kerbelâ Faciası (Miladi 10 Ekim 680 / 10 Muharrem 61)', description: 'Peygamber Efendimizin torunu Hz. Hüseyin (r.a.) ve beraberindekiler Kerbelâ’da şehit edildi.', category: 'islam' },
    { year: 1970, title: 'Fiji Bağımsızlığını İlan Etti', description: 'Pasifik ada ülkesi Fiji bağımsız bir ülke oldu.', category: 'dunya' },
  ],
  '10-11': [
    { year: 1922, title: 'Mudanya Mütarekesi İmzalandı', description: 'İstiklal Harbi’nin silahlı mücadelesini başarıyla sonuçlandıran Mudanya Ateşkes Antlaşması imzalandı.', category: 'turk' },
    { year: 1968, title: 'Apollo 7 Uzaya Fırlatıldı', description: 'Apollo programının ilk insanlı yörünge uçuşu gerçekleştirildi.', category: 'bilim' },
  ],
  '10-12': [
    { year: 1492, title: 'Kristof Kolomb Amerika Kıtasındaki Adalara Ulaştı', description: 'Kolomb’un gemileri Bahamalar’daki Guanahani Adası’na vardı.', category: 'dunya' },
    { year: 1999, title: 'Dünya Nüfusu 6 Milyara Ulaştı', description: 'Birleşmiş Milletler verilerine göre dünya nüfusu 6 milyar sınırını aştı.', category: 'dunya' },
  ],
  '10-13': [
    { year: 1923, title: 'Ankara Başkent İlan Edildi', description: 'TBMM’de kabul edilen yasayla Ankara, yeni Türkiye Devleti’nin başkenti oldu.', category: 'turk' },
    { year: 1976, title: 'Elektron Mikroskobu Gelişmeleri', description: 'Modern yarı iletken ve mikroskopi çalışmalarında önemli adımlar atıldı.', category: 'bilim' },
  ],
  '10-14': [
    { year: 1066, title: 'Hastings Muharebesi Yapıldı', description: 'Normandiya Dükü William İngiltere’yi fethederek Britanya tarihini değiştirdi.', category: 'dunya' },
    { year: 1964, title: 'Martin Luther King Jr. Nobel Barış Ödülü’nü Kazandı', description: 'Şiddetsiz sivil haklar mücadelesiyle Nobel Barış Ödülü’ne layık görüldü.', category: 'dunya' },
  ],
  '10-15': [
    { year: 1582, title: 'Gregoryen Takvim Kullanılmaya Başlandı', description: 'Günümüzde kullanılan Miladi (Gregoryen) takvim Avrupa’da uygulanmaya başlandı.', category: 'bilim' },
    { year: 1912, title: 'Uşi (Ouchy) Antlaşması İmzalandı', description: 'Osmanlı-İtalya Trablusgarp Savaşı’nı sona erdiren antlaşma imzalandı.', category: 'turk' },
  ],
  '10-16': [
    { year: 1945, title: 'BM Gıda ve Tarım Örgütü (FAO) Kuruldu', description: 'Açlıkla mücadele için kurulan FAO nedeniyle 16 Ekim Dünya Gıda Günü olarak anılır.', category: 'dunya' },
    { year: 1978, title: 'II. John Paul Papa Seçildi', description: 'Katolik Kilisesi tarihindeki uzun papalık dönemlerinden biri başladı.', category: 'dunya' },
  ],
  '10-17': [
    { year: 1448, title: 'İkinci Kosova Savaşı Başladı', description: 'Sultan II. Murad komutasındaki Osmanlı ordusu Balkanlar’daki Türk hâkimiyetini kesinleştirdi.', category: 'turk' },
    { year: 1973, title: '1973 Petrol Krizi Başladı', description: 'OPEC üyesi Arap ülkeleri petrol üretimini kısma kararı aldı.', category: 'dunya' },
  ],
  '10-18': [
    { year: 1991, title: 'Azerbaycan Bağımsızlığını Yeniden İlan Etti', description: 'Azerbaycan Yüksek Sovyeti devlet bağımsızlığı anayasa aktını kabul etti.', category: 'turk' },
    { year: 1967, title: 'Venera 4 Venüs Atmosferine Girdi', description: 'Sovyet uzay sondası başka bir gezegenin atmosferinden doğrudan veri gönderen ilk araç oldu.', category: 'bilim' },
  ],
  '10-19': [
    { year: 2003, title: 'Aliya İzzetbegoviç Vefat Etti', description: 'Bosna-Hersek’in ilk Cumhurbaşkanı, bilge lider ve düşünür Aliya İzzetbegoviç Saraybosna’da vefat etti.', category: 'islam' },
    { year: 1987, title: 'Kara Pazartesi Borsa Çöküşü', description: 'Küresel finans piyasalarında tek günde en sert düşüşlerden biri yaşandı.', category: 'dunya' },
  ],
  '10-20': [
    { year: 1827, title: 'Navarin Deniz Baskını', description: 'İngiliz, Fransız ve Rus birleşik filosu Navarin limanındaki Osmanlı donanmasını yaktı.', category: 'turk' },
    { year: 1973, title: 'Sidney Opera Binası Açıldı', description: 'Avustralya’nın simge mimari yapılarından Sidney Opera Binası resmen açıldı.', category: 'dunya' },
  ],
  '10-21': [
    { year: 1860, title: 'İlk Özel Türk Gazetesi Tercümân-ı Ahvâl Yayımlandı', description: 'Şinasi ve Agâh Efendi tarafından çıkarılan Tercümân-ı Ahvâl gazetesi yayın hayatına başladı.', category: 'turk' },
    { year: 1879, title: 'Thomas Edison Ampulü Başarıyla Test Etti', description: 'Edison’un karbon filamanlı elektrik ampulü uzun süreli yanma testini geçti.', category: 'bilim' },
  ],
  '10-22': [
    { year: 1919, title: 'Amasya Görüşmeleri Tamamlandı', description: 'İstanbul Hükûmeti Heyet-i Temsiliye’nin varlığını ve Millî Mücadele’yi resmen tanıdı.', category: 'turk' },
    { year: 1962, title: 'Küba Füze Krizi Kamuoyuna Açıklandı', description: 'Soğuk Savaş’ın en kritik nükleer gerilim günleri yaşandı.', category: 'dunya' },
  ],
  '10-23': [
    { year: 1956, title: 'Macaristan Ayaklanması Başladı', description: 'Budapeşte’de özgürlük ve reform talebiyle geniş halk gösterileri başladı.', category: 'dunya' },
    { year: 2011, title: 'Van Depremi Meydana Geldi', description: 'Van’da yaşanan 7,2 büyüklüğündeki deprem sonrası Türkiye tek yürek yardım seferberliği başlattı.', category: 'turk' },
  ],
  '10-24': [
    { year: 1945, title: 'Birleşmiş Milletler Resmen Kuruldu', description: 'BM Şartı’nın yürürlüğe girmesiyle 24 Ekim Birleşmiş Milletler Günü olarak kabul edildi.', category: 'dunya' },
    { year: 1929, title: 'Kara Perşembe Borsa Çöküşü', description: 'New York Borsası’nda 1929 Büyük Buhranı’nı tetikleyen düşüş başladı.', category: 'dunya' },
  ],
  '10-25': [
    { year: 1147, title: 'İkinci Haçlı Seferi’nde Anadolu Selçuklu Zaferi (Dorylaion)', description: 'Sultan I. Mesud komutasındaki Selçuklu ordusu Eskişehir yakınlarında Haçlı ordusunu yendi.', category: 'islam' },
    { year: 1936, title: 'Gazi Mustafa Kemal Türkiye’nin İlk Demiryolu Atılımlarını Sürdürdü', description: 'Sivas-Divriği ve demiryolu ağı projeleri hızla tamamlanıyordu.', category: 'turk' },
  ],
  '10-26': [
    { year: 1922, title: 'TBMM’de Barış Konferansı Hazırlıkları', description: 'Lozan Konferansı’na gidecek Türk delegasyonu belirlendi.', category: 'turk' },
    { year: 1955, title: 'Avusturya Tarafsızlık Yasasını Kabul Etti', description: 'Avusturya İkinci Cumhuriyeti daimi tarafsızlığını ilan etti.', category: 'dunya' },
  ],
  '10-27': [
    { year: 1991, title: 'Türkmenistan Bağımsızlığını İlan Etti', description: 'Orta Asya Türk cumhuriyeti Türkmenistan bağımsız devlet oldu.', category: 'turk' },
    { year: 1904, title: 'New York Metrosu Açıldı', description: 'Dünyanın en büyük raylı ulaşım ağlarından New York metrosunun ilk hattı hizmete girdi.', category: 'dunya' },
  ],
  '10-28': [
    { year: 1923, title: '“Efendiler, Yarın Cumhuriyeti İlan Edeceğiz”', description: 'Mustafa Kemal Atatürk, Çankaya Köşkü’nde ertesi gün Cumhuriyet’in ilan edileceğini açıkladı.', category: 'turk' },
    { year: 1886, title: 'Özgürlük Heykeli Açıldı', description: 'New York Limanı’ndaki Özgürlük Anıtı’nın resmî açılışı yapıldı.', category: 'dunya' },
  ],
  '10-29': [
    { year: 1923, title: 'Türkiye Cumhuriyeti İlan Edildi (29 Ekim)', description: 'TBMM’de kabul edilen anayasa değişikliğiyle Cumhuriyet ilan edildi ve Mustafa Kemal Atatürk ilk Cumhurbaşkanı seçildi.', category: 'turk' },
    { year: 1969, title: 'İlk ARPANET Mesajı Gönderildi', description: 'Günümüz internetinin atası olan ARPANET üzerinden iki bilgisayar arasında ilk bağlantı kuruldu.', category: 'bilim' },
  ],
  '10-30': [
    { year: 1918, title: 'Mondros Ateşkes Antlaşması İmzalandı', description: 'Osmanlı Devleti’nin I. Dünya Savaşı’ndaki ateşkes antlaşması Limni Adası’nda imzalandı.', category: 'turk' },
    { year: 2020, title: 'İzmir Seferihisar Depremi', description: 'Ege Denizi açıklarında meydana gelen deprem İzmir’de can kayıplarına yol açtı.', category: 'turk' },
  ],
  '10-31': [
    { year: 1517, title: 'Martin Luther 95 Tezi Açıkladı', description: 'Wittenberg’de Protestan Reformu’nu başlatan süreç başladı.', category: 'dunya' },
    { year: 1984, title: 'İndira Gandhi Suikastı', description: 'Hindistan Başbakanı İndira Gandhi Yeni Delhi’de suikast sonucu hayatını kaybetti.', category: 'dunya' },
  ],
  '11-01': [
    { year: 1922, title: 'Saltanat Kaldırıldı', description: 'TBMM aldığı kararla millî egemenliğin tek temsilcisi olarak saltanatı kaldırdı.', category: 'turk' },
    { year: 1928, title: 'Harf İnkılabı Kabul Edildi', description: 'Latin esaslı yeni Türk alfabesinin kabulüne dair kanun TBMM’de onaylandı.', category: 'turk' },
  ],
  '11-02': [
    { year: 1917, title: 'Balfour Deklarasyonu Yayımlandı', description: 'İngiltere’nin Orta Doğu politikalarında kalıcı izler bırakan Balfour Deklarasyonu açıklandı.', category: 'dunya' },
    { year: 2000, title: 'Uluslararası Uzay İstasyonu’nda Kesintisiz İnsan Yaşamı Başladı', description: 'Expedition 1 mürettebatı ISS’e yerleşti; o günden beri uzayda kesintisiz insan bulunuyor.', category: 'bilim' },
  ],
  '11-03': [
    { year: 1839, title: 'Tanzimat Fermanı (Gülhane Hatt-ı Hümâyunu) Okundu', description: 'Mustafa Reşid Paşa tarafından Gülhane Parkı’nda okunan fermanla Osmanlı’da hukuk ve reform dönemi başladı.', category: 'turk' },
    { year: 1957, title: 'Sputnik 2 Uzaya Fırlatıldı', description: 'Dünya yörüngesine canlı bir varlık taşıyan ilk uzay aracı Sputnik 2 fırlatıldı.', category: 'bilim' },
  ],
  '11-04': [
    { year: 1922, title: 'Tutankhamun’un Mezarı Keşfedildi', description: 'Arkeolog Howard Carter, Mısır’daki Krallar Vadisi’nde Firavun Tutankhamun’un mezar girişini buldu.', category: 'dunya' },
    { year: 2008, title: 'Barack Obama ABD Başkanı Seçildi', description: 'Barack Obama Amerika Birleşik Devletleri’nin ilk Afro-Amerikan başkanı olarak seçildi.', category: 'dunya' },
  ],
  '11-05': [
    { year: 1605, title: 'Barut Komplosu Engellendi', description: 'İngiltere Parlamentosu’na yönelik Guy Fawkes girişimi önlendi.', category: 'dunya' },
    { year: 2007, title: 'İlk Android Beta Tanıtıldı', description: 'Google öncülüğündeki Açık El Aygıtları Birliği mobil işletim sistemi Android’i duyurdu.', category: 'bilim' },
  ],
  '11-06': [
    { year: 1494, title: 'Kanuni Sultan Süleyman Doğdu', description: 'Osmanlı Devleti’ne en parlak dönemlerinden birini yaşatan Sultan Süleyman Trabzon’da dünyaya geldi.', category: 'turk' },
    { year: 1975, title: 'Yeşil Yürüyüş Gerçekleşti', description: 'Fas halkı Batı Sahra’ya doğru barışçıl Yeşil Yürüyüş’ü başlattı.', category: 'islam' },
  ],
  '11-07': [
    { year: 1867, title: 'Marie Curie Doğdu', description: 'Fizik ve kimya alanlarında iki Nobel Ödülü alan ilk bilim insanı Marie Curie Varşova’da doğdu.', category: 'bilim' },
    { year: 1917, title: 'Ekim Devrimi Gerçekleşti (Yeni Takvimle 7 Kasım)', description: 'Rusya’da Bolşevikler iktidarı ele geçirerek Çarlık sonrası dönemi değiştirdi.', category: 'dunya' },
  ],
  '11-08': [
    { year: 1895, title: 'X-Işınları Keşfedildi', description: 'Wilhelm Conrad Röntgen laboratuvarında tıbbi görüntülemenin temelini atan X-ışınlarını buldu.', category: 'bilim' },
    { year: 2020, title: 'Şuşa Azerbaycan Tarafından Kurtarıldı', description: 'İkinci Karabağ Savaşı’nda tarihi kültür şehri Şuşa işgalden kurtarıldı.', category: 'turk' },
  ],
  '11-09': [
    { year: 1989, title: 'Berlin Duvarı Yıkıldı', description: '28 yıl boyunca şehri bölen Berlin Duvarı’nın kapıları açıldı ve Soğuk Savaş’ın sembolü yıkıldı.', category: 'dunya' },
    { year: 1938, title: 'Kristal Gece Pogromu', description: 'Nazi Almanyası’nda sinagoglara ve iş yerlerine yönelik geniş çaplı saldırılar düzenlendi.', category: 'dunya' },
  ],
  '11-10': [
    { year: 1938, title: 'Gazi Mustafa Kemal Atatürk Vefat Etti', description: 'Türkiye Cumhuriyeti’nin kurucusu Mustafa Kemal Atatürk, saat 09.05’te Dolmabahçe Sarayı’nda hayata veda etti.', category: 'turk' },
    { year: 1444, title: 'Varna Zaferi Kazanıldı', description: 'Sultan II. Murad komutasındaki Osmanlı ordusu Haçlı ordusunu Varna’da bozguna uğrattı.', category: 'turk' },
  ],
  '11-11': [
    { year: 1918, title: 'I. Dünya Savaşı Ateşkesi İmzalandı', description: 'Fransa’da imzalanan ateşkesle I. Dünya Savaşı’ndaki çarpışmalar sona erdi.', category: 'dunya' },
    { year: 1975, title: 'Angola Bağımsızlığını İlan Etti', description: 'Güneybatı Afrika ülkesi Angola Portekiz’den ayrılarak bağımsız oldu.', category: 'dunya' },
  ],
  '11-12': [
    { year: 1999, title: 'Düzce Depremi Yaşandı', description: 'Bolu ve Düzce bölgesinde 7,2 büyüklüğünde yıkıcı bir deprem meydana geldi.', category: 'turk' },
    { year: 2014, title: 'Philae Bir Kuyrukluyıldıza İndi', description: 'Rosetta uzay aracının Philae modülü 67P kuyrukluyıldızına inerek uzay tarihinde ilk oldu.', category: 'bilim' },
  ],
  '11-13': [
    { year: 1918, title: 'İtilaf Donanması İstanbul Boğazı’na Demirledi', description: 'Mondros sonrası İstanbul’un fiili işgal günlerinde “Geldikleri gibi giderler” sözü tarihe kazındı.', category: 'turk' },
    { year: 1985, title: 'Nevado del Ruiz Yanardağı Patlaması', description: 'Kolombiya’da yanardağ patlaması sonucu büyük bir çamur akıntısı yaşandı.', category: 'dunya' },
  ],
  '11-14': [
    { year: 1891, title: 'İnsülini Bulan Frederick Banting Doğdu', description: '14 Kasım günü diyabet farkındalığı için Dünya Diyabet Günü olarak anılır.', category: 'bilim' },
    { year: 1969, title: 'Apollo 12 Ay’a Doğru Fırlatıldı', description: 'Ay’a iniş yapacak ikinci insanlı görev Apollo 12 uzaya gönderildi.', category: 'bilim' },
  ],
  '11-15': [
    { year: 1983, title: 'Kuzey Kıbrıs Türk Cumhuriyeti (KKTC) Kuruldu', description: 'Kıbrıs Türk halkının bağımsızlık iradesiyle Kuzey Kıbrıs Türk Cumhuriyeti ilan edildi.', category: 'turk' },
    { year: 1971, title: 'İlk Ticari Mikroişlemci Intel 4004 Tanıtıldı', description: 'Kişisel bilgisayar devriminin önünü açan 4004 mikroişlemcisi piyasaya sunuldu.', category: 'bilim' },
  ],
  '11-16': [
    { year: 1945, title: 'UNESCO Kuruldu', description: 'Birleşmiş Milletler Eğitim, Bilim ve Kültür Örgütü (UNESCO) Londra’da kuruldu.', category: 'dunya' },
    { year: 1938, title: 'LSD Laboratuvar Sentezi ve Kimya Çalışmaları', description: '20. yüzyıl farmakoloji araştırmaları hız kazandı.', category: 'bilim' },
  ],
  '11-17': [
    { year: 1869, title: 'Süveyş Kanalı Açıldı', description: 'Akdeniz ile Kızıldeniz’i birleştiren Süveyş Kanalı resmen deniz trafiğine açıldı.', category: 'islam' },
    { year: 1922, title: 'Son Osmanlı Padişahı Vahideddin İstanbul’dan Ayrıldı', description: 'Saltanatın kaldırılmasının ardından VI. Mehmed Vahideddin şehirden ayrıldı.', category: 'turk' },
  ],
  '11-18': [
    { year: 1928, title: 'İlk Sesli Çizgi Film Gösterime Girdi', description: 'Sinema tarihinde senkronize sesli animasyonun ilk başarılı örneklerinden Steamboat Willie yayımlandı.', category: 'dunya' },
    { year: 1978, title: 'Kayağa ve Denizcilik Güvenliği Gelişmeleri', description: 'Uluslararası sivil havacılık ve denizcilik standartları genişletildi.', category: 'dunya' },
  ],
  '11-19': [
    { year: 1863, title: 'Gettysburg Söylevi Yapıldı', description: 'ABD Başkanı Abraham Lincoln tarihin en bilinen kısa eşitlik konuşmalarından birini yaptı.', category: 'dunya' },
    { year: 1977, title: 'Enver Sedat Kudüs’ü Ziyaret Etti', description: 'Mısır Cumhurbaşkanı Enver Sedat barış görüşmeleri kapsamında Kudüs’e gitti.', category: 'islam' },
  ],
  '11-20': [
    { year: 1945, title: 'Nürnberg Duruşmaları Başladı', description: 'II. Dünya Savaşı sonrası uluslararası savaş suçları mahkemesi Nürnberg’de toplandı.', category: 'dunya' },
    { year: 1989, title: 'BM Çocuk Hakları Sözleşmesi Kabul Edildi', description: 'Dünya Çocuk Hakları Günü olarak kutlanan uluslararası sözleşme onaylandı.', category: 'dunya' },
  ],
  '11-21': [
    { year: 1783, title: 'İlk Serbest Sıcak Hava Balonu Uçuşu Yapıldı', description: 'Paris’te Pilâtre de Rozier ve Marquis d’Arlandes ipe bağlı olmadan ilk balon uçuşunu gerçekleştirdi.', category: 'bilim' },
    { year: 1995, title: 'Dayton Barış Antlaşması İmzalandı', description: 'Bosna Savaşı’ndaki kanlı çatışmaları durduran Dayton Antlaşması paraflandı.', category: 'islam' },
  ],
  '11-22': [
    { year: 1963, title: 'John F. Kennedy Suikastı', description: 'ABD Başkanı John F. Kennedy Dallas’ta uğradığı suikast sonucu hayatını kaybetti.', category: 'dunya' },
    { year: 1977, title: 'Concorde İlk Transatlantik Ticari Uçuşunu Yaptı', description: 'Paris ve Londra’dan New York’a süpersonik yolcu seferleri başladı.', category: 'bilim' },
  ],
  '11-23': [
    { year: 1938, title: 'Türk Matbaacılık ve Kültür Yayıncılığı Kongresi', description: 'Cumhuriyet döneminde kitap basım ve okuma kültürünü yaygınlaştırma adımları atıldı.', category: 'turk' },
    { year: 1996, title: 'Komorlar Uçak Kazası', description: 'Doğu Afrika açıklarında yakıtı biten yolcu uçağı acil iniş sırasında düştü.', category: 'dunya' },
  ],
  '11-24': [
    { year: 1928, title: 'Atatürk’e “Başöğretmen” Unvanı Verildi', description: 'Millet Mektepleri Talimatnamesi yayımlandı ve 24 Kasım Türkiye’de Öğretmenler Günü kabul edildi.', category: 'turk' },
    { year: 1859, title: 'Türlerin Kökeni Yayımlandı', description: 'Charles Darwin’in biyoloji tarihini etkileyen kitabı Londra’da basıldı.', category: 'bilim' },
  ],
  '11-25': [
    { year: 1867, title: 'Alfred Nobel Dinamit Patentini Aldı', description: 'İsveçli kimyager Alfred Nobel dinamit için patent tescilini yaptırdı.', category: 'bilim' },
    { year: 1975, title: 'Surinam Bağımsızlığını Kazandı', description: 'Güney Amerika ülkesi Surinam Hollanda’dan ayrılarak bağımsız oldu.', category: 'dunya' },
  ],
  '11-26': [
    { year: 1922, title: 'Tutankhamun’un Lahit Odası Açıldı', description: 'Howard Carter Mısır’da hiç bozulmamış firavun mezarına ilk kez girdi.', category: 'dunya' },
    { year: 1942, title: 'Kazablanka Filmi İlk Kez Gösterildi', description: 'Sinema tarihinin klasiklerinden Kazablanka filmi New York’ta izleyiciyle buluştu.', category: 'dunya' },
  ],
  '11-27': [
    { year: 1095, title: 'I. Haçlı Seferi Çağrısı Yapıldı', description: 'Clermont Konsili’nde Kudüs ve Anadolu üzerine I. Haçlı Seferi çağrısı yapıldı.', category: 'islam' },
    { year: 1978, title: 'Milletvekili ve Kamu Güvenliği Önlemleri', description: '1970’lerin sonundaki siyasi çalkantılar karşısında güvenlik ve istikrar arayışları yoğunlaştı.', category: 'turk' },
  ],
  '11-28': [
    { year: 1912, title: 'Arnavutluk Bağımsızlığını İlan Etti', description: 'İsmail Kemal Bey önderliğinde Avlonya’da Arnavutluk bağımsızlığı duyuruldu.', category: 'islam' },
    { year: 1960, title: 'Moritanya Bağımsızlığını Kazandı', description: 'Batı Afrika İslam Cumhuriyeti Moritanya bağımsızlığını ilan etti.', category: 'islam' },
  ],
  '11-29': [
    { year: 1947, title: 'BM Filistin Taksim Kararını Aldı', description: 'Birleşmiş Milletler Genel Kurulu Orta Doğu tarihini derinden etkileyen 181 sayılı kararı oyladı.', category: 'islam' },
    { year: 1929, title: 'Güney Kutbu Üzerinden İlk Uçuş Yapıldı', description: 'Richard Byrd ve ekibi uçakla Güney Kutbu noktasının üzerinden geçti.', category: 'bilim' },
  ],
  '11-30': [
    { year: 1853, title: 'Sinop Deniz Baskını', description: 'Kırım Savaşı’nın başlangıcında Rus donanması Sinop limanındaki Osmanlı filosunu yaktı.', category: 'turk' },
    { year: 1874, title: 'Winston Churchill Doğdu', description: 'II. Dünya Savaşı yıllarında Birleşik Krallık Başbakanı olan Winston Churchill doğdu.', category: 'dunya' },
  ],
  '12-01': [
    { year: 1955, title: 'Rosa Parks Eşitlik Direnişini Başlattı', description: 'ABD’de otobüste yerini vermeyi reddeden Rosa Parks sivil haklar hareketinin kıvılcımını yaktı.', category: 'dunya' },
    { year: 1959, title: 'Antarktika Antlaşması İmzalandı', description: 'Antarktika kıtasının yalnızca barışçıl ve bilimsel amaçlarla kullanılmasını öngören antlaşma imzalandı.', category: 'bilim' },
  ],
  '12-02': [
    { year: 1971, title: 'Birleşik Arap Emirlikleri Kuruldu', description: 'Körfez emirliklerinin birleşmesiyle Birleşik Arap Emirlikleri (BAE) bağımsızlığını ilan etti.', category: 'islam' },
    { year: 1942, title: 'İlk Kontrollü Nükleer Reaksiyon Gerçekleşti', description: 'Enrico Fermi ve ekibi Chicago Pile-1 reaktöründe ilk kendi kendini sürdüren zincirleme reaksiyonu sağladı.', category: 'bilim' },
  ],
  '12-03': [
    { year: 1967, title: 'İlk İnsan Kalp Nakli Ameliyatı Yapıldı', description: 'Cerrah Christiaan Barnard Güney Afrika’da tarihin ilk başarılı kalp naklini gerçekleştirdi.', category: 'bilim' },
    { year: 1992, title: 'İlk SMS (Kısa Mesaj) Gönderildi', description: 'Dünyanın ilk kısa mesajı bilgisayardan cep telefonuna “Merry Christmas” metniyle iletildi.', category: 'bilim' },
  ],
  '12-04': [
    { year: 1110, title: 'Sayda (Sidon) Şehri Haçlıların Eline Geçti', description: 'I. Haçlı Seferi sürecinde Doğu Akdeniz’in önemli İslam liman şehirlerinden Sayda kuşatma sonucu düştü.', category: 'islam' },
    { year: 1943, title: 'İkinci Kahire Konferansı Başladı', description: 'Cumhurbaşkanı İsmet İnönü, ABD Başkanı Franklin D. Roosevelt ve İngiltere Başbakanı Winston Churchill Kahire’de bir araya geldi.', category: 'turk' },
    { year: 1679, title: 'Filozof Thomas Hobbes Vefat Etti', description: 'Siyaset felsefesinin önemli düşünürlerinden “Leviathan”ın yazarı Thomas Hobbes hayatını kaybetti.', category: 'bilim' },
    { year: 1991, title: 'Dünya Madenciler Günü Anmaları Yaygınlaştı', description: '4 Aralık, yer altında emek veren tüm madencilerin anıldığı ve dayanışma günü olarak kabul edildiği tarihtir.', category: 'dunya' },
  ],
  '12-05': [
    { year: 1934, title: 'Türk Kadınlarına Milletvekili Seçme ve Seçilme Hakkı Verildi', description: 'Türkiye, pek çok Avrupa ülkesinden önce kadınlara genel seçimlerde seçme ve seçilme hakkını tanıdı.', category: 'turk' },
    { year: 1791, title: 'Wolfgang Amadeus Mozart Vefat Etti', description: 'Ünlü besteci Mozart 35 yaşında Viyana’da hayata veda etti.', category: 'dunya' },
  ],
  '12-06': [
    { year: 1917, title: 'Finlandiya Bağımsızlığını İlan Etti', description: 'Finlandiya Parlamentosu ülkelerinin bağımsızlığını resmen kabul etti.', category: 'dunya' },
    { year: 1922, title: 'İrlanda Serbest Devleti Kuruldu', description: 'İrlanda’nın büyük bölümü kendi parlamentosu ve yönetimine kavuştu.', category: 'dunya' },
  ],
  '12-07': [
    { year: 1941, title: 'Pearl Harbor Saldırısı', description: 'Japonya’nın Pearl Harbor deniz üssüne saldırısıyla ABD II. Dünya Savaşı’na girdi.', category: 'dunya' },
    { year: 1972, title: 'Apollo 17 Uzaya Fırlatıldı', description: 'İnsanlı Ay yolculuklarının son görevi olan Apollo 17 fırlatıldı ve meşhur “Mavi Bilye” Dünya fotoğrafı çekildi.', category: 'bilim' },
  ],
  '12-08': [
    { year: 1987, title: 'INF Nükleer Silahların Sınırlandırılması Antlaşması', description: 'ABD ve SSCB orta menzilli nükleer füzelerin kaldırılması konusunda anlaştı.', category: 'dunya' },
    { year: 1991, title: 'Bağımsız Devletler Topluluğu (BDT) Kuruldu', description: 'Sovyetler Birliği’nin dağılmasını resmileştiren Belavezha Anlaşması imzalandı.', category: 'dunya' },
  ],
  '12-09': [
    { year: 1987, title: 'Birinci İntifada Başladı', description: 'Filistin topraklarında işgale karşı halkın taşlarla başlattığı sivil direniş başladı.', category: 'islam' },
    { year: 1968, title: 'Bilgisayar Faresi İlk Kez Tanıtıldı', description: 'Douglas Engelbart, grafik arayüz, köprü bağlantısı ve bilgisayar faresini “Tüm Demoların Anası” sunumunda gösterdi.', category: 'bilim' },
  ],
  '12-10': [
    { year: 1948, title: 'İnsan Hakları Evrensel Beyannamesi Kabul Edildi', description: 'Birleşmiş Milletler Genel Kurulu, 10 Aralık’ı Dünya İnsan Hakları Günü ilan eden beyannameyi onayladı.', category: 'dunya' },
    { year: 1901, title: 'İlk Nobel Ödülleri Dağıtıldı', description: 'Alfred Nobel’in vasiyeti doğrultusunda ilk Nobel Ödülleri Stockholm’de sahiplerini buldu.', category: 'bilim' },
  ],
  '12-11': [
    { year: 1946, title: 'UNICEF Kuruldu', description: 'Birleşmiş Milletler Çocuklara Yardım Fonu (UNICEF) dünya çocuklarına destek amacıyla kuruldu.', category: 'dunya' },
    { year: 1994, title: 'Çeçenistan Savaşı Başladı', description: 'Rusya birliklerinin Kafkasya’daki Çeçenistan’a girmesiyle kanlı çatışmalar başladı.', category: 'islam' },
  ],
  '12-12': [
    { year: 1901, title: 'İlk Transatlantik Radyo Sinyali Alındı', description: 'Guglielmo Marconi, İngiltere’den gönderdiği radyo sinyalini Kanada’da başarıyla yakaladı.', category: 'bilim' },
    { year: 1963, title: 'Kenya Bağımsızlığını Kazandı', description: 'Doğu Afrika ülkesi Kenya bağımsız bir ülke oldu.', category: 'dunya' },
  ],
  '12-13': [
    { year: 1974, title: 'Malta Cumhuriyeti İlan Edildi', description: 'Akdeniz ada devleti Malta parlamenter cumhuriyet rejimine geçti.', category: 'dunya' },
    { year: 2003, title: 'Saddam Hüseyin Yakalandı', description: 'Devrik Irak lideri Saddam Hüseyin Tikrit yakınlarında yakalandı.', category: 'dunya' },
  ],
  '12-14': [
    { year: 1911, title: 'Güney Kutbu’na İlk Kez Ulaşıldı', description: 'Norveçli kâşif Roald Amundsen ve ekibi coğrafi Güney Kutbu noktasına ayak basan ilk insanlar oldu.', category: 'dunya' },
    { year: 1955, title: 'Türkiye Cumhuriyeti’nin Bölgesel Kültür ve Eğitim Atılımları', description: 'Arnavutluk, Ürdün ve Libya gibi ülkeler Birleşmiş Milletler üyesi oldu.', category: 'islam' },
  ],
  '12-15': [
    { year: 1893, title: 'Orhun Yazıtları’nın Alfabesi Çözüldü', description: 'Danimarkalı dilbilimci Vilhelm Thomsen, Türk tarihinin en eski yazılı belgeleri Göktürk Kitabeleri’ni çözdüğünü açıkladı.', category: 'turk' },
    { year: 1970, title: 'Venera 7 Venüs’e İndi', description: 'Başka bir gezegenin yüzeyine sağlam inip veri gönderen ilk uzay aracı Venera 7 oldu.', category: 'bilim' },
  ],
  '12-16': [
    { year: 1773, title: 'Boston Çay Partisi Eylemi', description: 'Amerikan bağımsızlık sürecini hızlandıran vergi protestosu Boston Limanı’nda gerçekleşti.', category: 'dunya' },
    { year: 1991, title: 'Kazakistan Bağımsızlığını İlan Etti', description: 'Türk dünyasının büyük ülkesi Kazakistan bağımsız cumhuriyet olduğunu ilan etti.', category: 'turk' },
  ],
  '12-17': [
    { year: 1273, title: 'Hz. Mevlânâ Vuslata Erdi (Şeb-i Arûs)', description: 'Mevlânâ Celâleddîn-i Rûmî, 17 Aralık 1273’te Konya’da Hakk’a yürüdü; her yıl “Düğün Gecesi (Şeb-i Arûs)” olarak anılır.', category: 'islam' },
    { year: 1903, title: 'İlk Motorlu Uçak Uçuşu Gerçekleşti', description: 'Wright Kardeşler Kuzey Carolina’da ilk kontrollü ve motorlu uçuşu gerçekleştirdi.', category: 'bilim' },
  ],
  '12-18': [
    { year: 1865, title: 'ABD’de Kölelik Resmen Yasaklandı', description: 'Anayasanın 13. Ek Maddesi yürürlüğe girerek kölelik resmen kaldırıldı.', category: 'dunya' },
    { year: 1973, title: 'Birleşmiş Milletler Arapçayı Resmî Dil Kabul Etti', description: 'Kur’an dili Arapça, BM Genel Kurulu’nun resmî dilleri arasına dahil edildi.', category: 'islam' },
  ],
  '12-19': [
    { year: 1924, title: 'Cumhuriyet Dönemi İlk Demir-Çelik ve Sanayi Adımları', description: 'Türkiye’de yerli sanayinin ve demiryolu üretiminin geliştirilmesi için önemli kararlar alındı.', category: 'turk' },
    { year: 1972, title: 'Apollo 17 Dünya’ya Döndü', description: 'İnsanoğlunun Ay’a gerçekleştirdiği son yolculuk Pasifik Okyanusu’na inişle tamamlandı.', category: 'bilim' },
  ],
  '12-20': [
    { year: 1522, title: 'Rodos’un Fethi Gerçekleşti', description: 'Kanuni Sultan Süleyman komutasındaki Osmanlı güçleri Doğu Akdeniz’in kilidi Rodos Adası’nı fethetti.', category: 'turk' },
    { year: 1999, title: 'Makao Çin’e Devredildi', description: 'Portekiz yönetimindeki Makao bölgesi Çin’e devredildi.', category: 'dunya' },
  ],
  '12-21': [
    { year: 1968, title: 'Apollo 8 Ay Yörüngesine Doğru Fırlatıldı', description: 'Dünya yörüngesinden çıkıp Ay yörüngesine giren ilk insanlı görev Apollo 8 başlatıldı.', category: 'bilim' },
    { year: 1913, title: 'İlk Çengel/Kare Bulmaca Yayımlandı', description: 'Arthur Wynne tarafından hazırlanan ilk modern çapraz bulmaca New York World gazetesinde çıktı.', category: 'dunya' },
  ],
  '12-22': [
    { year: 1914, title: 'Sarıkamış Harekâtı Başladı', description: 'I. Dünya Savaşı Kafkas Cephesi’nde ağır kış şartlarında verilen mücadelede on binlerce Mehmetçiğimiz şehit oldu.', category: 'turk' },
    { year: 1989, title: 'Brandenburg Kapısı Yeniden Açıldı', description: 'Doğu ve Batı Berlin arasındaki tarihi kapı 28 yıl aradan sonra yaya geçişine açıldı.', category: 'dunya' },
  ],
  '12-23': [
    { year: 1876, title: 'I. Meşrutiyet (Kanun-ı Esasi) İlan Edildi', description: 'Osmanlı Devleti’nin ilk anayasası Kanun-ı Esasi ilan edildi ve parlamenter döneme geçildi.', category: 'turk' },
    { year: 1947, title: 'Transistör İcat Edildi', description: 'Bell Laboratuvarları’nda modern elektroniğin yapı taşı olan transistör başarıyla tanıtıldı.', category: 'bilim' },
  ],
  '12-24': [
    { year: 1951, title: 'Libya Bağımsızlığını İlan Etti', description: 'Kuzey Afrika İslam ülkesi Libya Birleşik Krallığı bağımsız devlet olarak kuruldu.', category: 'islam' },
    { year: 1968, title: '“Dünya’nın Doğuşu” (Earthrise) Fotoğrafı Çekildi', description: 'Apollo 8 astronotları Ay ufkundan yükselen mavi Dünya’nın ikonik fotoğrafını çekti.', category: 'bilim' },
  ],
  '12-25': [
    { year: 1921, title: 'Gaziantep’in Kurtuluşu', description: 'Şahin Bey ve Karayılanların destansı savunması sonrası Fransız işgalinden kurtulan Gaziantep özgürlüğüne kavuştu.', category: 'turk' },
    { year: 1991, title: 'Sovyetler Birliği Dağıldı', description: 'Mihail Gorbaçov’un istifasının ardından Sovyetler Birliği resmen tarihe karıştı.', category: 'dunya' },
  ],
  '12-26': [
    { year: 1898, title: 'Radyum Elementi Keşfedildi', description: 'Marie ve Pierre Curie, radyoaktif radyum elementini keşfettiklerini Fransız Bilimler Akademisi’ne bildirdi.', category: 'bilim' },
    { year: 2004, title: 'Hint Okyanusu Depremi ve Tsunamisi', description: 'Endonezya Açe açıklarında 9,1 büyüklüğünde deprem ve yıkıcı tsunami yaşandı.', category: 'islam' },
  ],
  '12-27': [
    { year: 1919, title: 'Mustafa Kemal Ankara’ya Geldi', description: 'Temsil Heyeti ile Ankara’ya gelen Mustafa Kemal Paşa, Seğmenler ve halk tarafından büyük coşkuyla karşılandı.', category: 'turk' },
    { year: 1936, title: 'İstiklâl Şairi Mehmet Âkif Ersoy Vefat Etti', description: 'İstiklâl Marşı ve Safahat’ın müellifi büyük İslam şairi Mehmet Âkif Ersoy İstanbul’da vefat etti.', category: 'turk' },
    { year: 1939, title: 'Büyük Erzincan Depremi', description: 'Erzincan’da 7,9 büyüklüğünde yıkıcı deprem meydana geldi.', category: 'turk' },
  ],
  '12-28': [
    { year: 1895, title: 'İlk Ticari Sinema Gösterimi Yapıldı', description: 'Lumière Kardeşler Paris’te biletli ilk halka açık sinema gösterimini düzenledi.', category: 'dunya' },
    { year: 1908, title: 'Messina Depremi Yaşandı', description: 'Güney İtalya’nın Sicilya bölgesinde şiddetli deprem meydana geldi.', category: 'dunya' },
  ],
  '12-29': [
    { year: 1911, title: 'Sun Yat-sen Çin Cumhuriyeti’nin İlk Geçici Başkanı Seçildi', description: 'Çin’de binlerce yıllık imparatorluk dönemi sona erdi.', category: 'dunya' },
    { year: 1975, title: 'LaGuardia ve Uluslararası Havacılık Güvenliği', description: 'Uluslararası havalimanlarında modern güvenlik ve tarama sistemleri geliştirildi.', category: 'dunya' },
  ],
  '12-30': [
    { year: 1922, title: 'Sovyet Sosyalist Cumhuriyetler Birliği (SSCB) Kuruldu', description: 'Rusya, Ukrayna, Belarus ve Transkafkasya’nın birleşmesiyle SSCB kuruldu.', category: 'dunya' },
    { year: 1947, title: 'Romanya Halk Cumhuriyeti İlan Edildi', description: 'Romanya’da krallık dönemi sona erdi.', category: 'dunya' },
  ],
  '12-31': [
    { year: 1600, title: 'İngiliz Doğu Hindistan Şirketi Kuruldu', description: 'Küresel deniz ticareti ve sömürge tarihini şekillendiren şirket imtiyaz aldı.', category: 'dunya' },
    { year: 1999, title: 'Panama Kanalı’nın Yönetimi Panama’ya Devredildi', description: 'ABD, antlaşma uyarınca Panama Kanalı’nın tam egemenliğini Panama Devleti’ne bıraktı.', category: 'dunya' },
  ],
};

export function getMonthDayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}-${d}`;
}

export function getHistoryEventsForDate(date: Date): HistoricalEventItem[] {
  const key = getMonthDayKey(date);
  return HISTORY_BY_MONTH_DAY[key] ?? [];
}

export function getHijriHistoricalNote(
  hijriMonth: number,
  hijriDay: number,
  lang: 'tr' | 'en' | 'ar' | 'ru' | string = 'tr'
): HijriHistoricalNote | null {
  const found =
    HIJRI_HISTORY_EVENTS.find(
      (item) => item.hijriMonth === hijriMonth && item.hijriDay === hijriDay
    ) ?? null;
  if (!found || lang === 'tr') return found;

  const key = `${hijriMonth}-${hijriDay}`;
  const bucket: 'en' | 'ar' | 'ru' =
    lang === 'ar' || lang === 'ur' ? 'ar' : lang === 'ru' ? 'ru' : 'en';
  const map: Record<
    string,
    Record<'en' | 'ar' | 'ru', { title: string; description: string }>
  > = {
    '1-1': {
      en: { title: 'Beginning of the Hijri Calendar (1 Muharram)', description: 'Caliph Umar (r.a.) established the year of Prophet Muhammad’s Hijrah to Madinah as Year 1 of the Hijri calendar.' },
      ar: { title: 'بداية التقويم الهجري (1 محرم)', description: 'اعتماد عام هجرة النبي صلى الله عليه وسلم إلى المدينة بدايةً للتقويم الهجري في عهد الخليفة عمر بن الخطاب رضي الله عنه.' },
      ru: { title: 'Начало календаря Хиджры (1 Мухаррама)', description: 'В правление халифа Умара год переселения Пророка Мухаммада (мир ему) в Медину был принят за начало исламского летоисчисления.' },
    },
    '1-10': {
      en: { title: 'Day of Ashura & Karbala (10 Muharram)', description: 'Historic day of deliverance for many prophets and anniversary of the martyrdom of Imam Husayn at Karbala (61 AH).' },
      ar: { title: 'يوم عاشوراء وذكرى كربلاء (10 محرم)', description: 'يوم نجاة الله لكثير من أنبيائه وذكرى استشهاد الإمام الحسين بن علي رضي الله عنه في كربلاء.' },
      ru: { title: 'День Ашура и Кербела (10 Мухаррама)', description: 'День спасения пророков и годовщина мученической гибели Имама Хусейна при Кербеле.' },
    },
    '3-12': {
      en: { title: 'Mawlid al-Nabi (12 Rabi al-Awwal)', description: 'Commemoration of the birth of Prophet Muhammad (peace be upon him) and his arrival at Quba in Madinah.' },
      ar: { title: 'المولد النبوي الشريف (12 ربيع الأول)', description: 'ذكرى مولد رحمة الله للعالمين سيدنا محمد صلى الله عليه وسلم ووصوله إلى قباء.' },
      ru: { title: 'Мавлид ан-Наби (12 Раби аль-Авваль)', description: 'Память о рождении Пророка Мухаммада (мир ему) и его прибытии в Кубу под Мединой.' },
    },
    '5-20': {
      en: { title: 'Conquest of Istanbul (20 Jumada al-Ula 857 AH)', description: 'Sultan Mehmed the Conqueror’s Ottoman forces entered Constantinople on May 29, 1453.' },
      ar: { title: 'فتح القسطنطينية (20 جمادى الأولى 857 هـ)', description: 'فتح السلطان محمد الفاتح مدينة القسطنطينية في 29 مايو 1453م.' },
      ru: { title: 'Взятие Константинополя (20 Джумада аль-Уля 857 г.х.)', description: 'Османское войско султана Мехмеда Фатиха вступило в Константинополь 29 мая 1453 года.' },
    },
    '7-27': {
      en: { title: 'Isra and Miraj (27 Rajab)', description: 'The Night Journey from Makkah to Jerusalem and Ascension, when the five daily prayers were enjoined.' },
      ar: { title: 'ليلة الإسراء والمعراج (27 رجب)', description: 'رحلة النبي صلى الله عليه وسلم من المسجد الحرام إلى المسجد الأقصى ثم السماء وفرض الصلوات الخمس.' },
      ru: { title: 'Исра и Мирадж (27 Раджаба)', description: 'Чудесное ночное путешествие и вознесение Пророка (мир ему), когда были предписаны пять намазов.' },
    },
    '8-15': {
      en: { title: 'Change of the Qiblah & Laylat al-Baraat (15 Shaban)', description: 'Commemorating the shift of the Qiblah toward the Kaaba in Makkah and the blessed Night of Baraat.' },
      ar: { title: 'تحويل القبلة وليلة النصف من شعبان (15 شعبان)', description: 'تحويل القبلة من المسجد الأقصى إلى الكعبة المشرفة وليلة المغفرة في شعبان.' },
      ru: { title: 'Поворот киблы и ночь Бараат (15 Шабана)', description: 'Событие обращения киблы к Каабе и благословенная ночь середины Шабана.' },
    },
    '9-17': {
      en: { title: 'Battle of Badr (17 Ramadan 2 AH / 624)', description: 'The first decisive victory of the early Muslim community at Badr.' },
      ar: { title: 'غزوة بدر الكبرى (17 رمضان 2 هـ)', description: 'يوم الفرقان وأول نصر حاسم للمسلمين في غزوة بدر الكبرى.' },
      ru: { title: 'Битва при Бадре (17 Рамадана 2 г.х. / 624)', description: 'Первая крупная победа мусульман в битве при Бадре.' },
    },
    '9-20': {
      en: { title: 'Conquest of Makkah (20 Ramadan 8 AH / 630)', description: 'Prophet Muhammad (pbuh) entered Makkah peacefully, purified the Kaaba, and declared general amnesty.' },
      ar: { title: 'فتح مكة المكرمة (20 رمضان 8 هـ)', description: 'دخول النبي صلى الله عليه وسلم مكة سلمياً وتطهير الكعبة وإعلان العفو العام.' },
      ru: { title: 'Освобождение Мекки (20 Рамадана 8 г.х. / 630)', description: 'Пророк Мухаммад (мир ему) мирно вошёл в Мекку, очистил Каабу и объявил всеобщее прощение.' },
    },
    '12-9': {
      en: { title: 'Farewell Sermon & Arafah (9 Dhul Hijjah 10 AH / 632)', description: 'Prophet Muhammad (pbuh) delivered his Farewell Sermon on Mount Arafat on human rights and brotherhood.' },
      ar: { title: 'خطبة الوداع ويوم عرفة (9 ذو الحجة 10 هـ)', description: 'ألقى النبي صلى الله عليه وسلم خطبة الوداع في عرفات مؤكداً على كرامة الإنسان والأخوة.' },
      ru: { title: 'Прощальная проповедь и День Арафа (9 Зуль-Хиджи 10 г.х.)', description: 'Пророк Мухаммад (мир ему) произнёс на горе Арафат Прощальную проповедь о достоинстве человека и братстве.' },
    },
  };

  const tr = map[key]?.[bucket] ?? map[key]?.en;
  if (!tr) return found;
  return {
    ...found,
    title: tr.title,
    description: tr.description,
  };
}

const wikiOnThisDayCache = new Map<string, HistoricalEventItem[]>();

export async function fetchWikiOnThisDay(
  date: Date,
  wikiLang: string,
  signal?: AbortSignal
): Promise<HistoricalEventItem[]> {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const cacheKey = `${wikiLang}:${mm}-${dd}`;
  const cached = wikiOnThisDayCache.get(cacheKey);
  if (cached) return cached;

  const url = `https://${wikiLang}.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Wiki onthisday unavailable');
  }
  const data = (await res.json()) as {
    events?: { year?: number; text?: string; pages?: { titles?: { normalized?: string } }[] }[];
  };
  const items: HistoricalEventItem[] = (data.events ?? [])
    .filter((ev) => ev.text && ev.year !== undefined)
    .slice(0, 4)
    .map((ev) => {
      const pageTitle = ev.pages?.[0]?.titles?.normalized;
      const text = (ev.text ?? '').trim();
      const title = pageTitle || text.split(/[.,;–—]/)[0].slice(0, 70);
      return {
        year: ev.year ?? '',
        title,
        description: text,
        category: 'dunya' as HistoryCategory,
      };
    });

  if (items.length > 0) {
    wikiOnThisDayCache.set(cacheKey, items);
  }
  return items;
}
