export interface AyetItem {
  id: number;
  arabic: string;
  turkish: string;
  reference: string;
  topic: string;
}

export interface HadisItem {
  id: number;
  textTr: string;
  source: string;
  topic: string;
}

export const AYET_COLLECTION: AyetItem[] = [
  {
    id: 1,
    arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ',
    turkish: 'Öyleyse siz beni (ibadetle) anın ki ben de sizi anayım. Bana şükredin; sakın bana nankörlük etmeyin!',
    reference: 'Bakara Suresi, 152. Ayet',
    topic: 'Zikir ve Şükür',
  },
  {
    id: 2,
    arabic: 'إِنَّ ٱلصَّلَوٰةَ تَنْهَىٰ عَنِ ٱلْفَحْشَآءِ وَٱلْمُنكَرِ',
    turkish: 'Muhakkak ki namaz, hayâsızlıktan ve kötülükten alıkoyar.',
    reference: 'Ankebût Suresi, 45. Ayet',
    topic: 'Namaz',
  },
  {
    id: 3,
    arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    turkish: 'Şüphesiz güçlükle beraber bir kolaylık vardır. Gerçekten, güçlükle beraber bir kolaylık vardır.',
    reference: 'İnşirâh Suresi, 5-6. Ayetler',
    topic: 'Sabır ve Ümit',
  },
  {
    id: 4,
    arabic: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ۚ وَٱللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ',
    turkish: 'Nerede olursanız olun, O sizinle beraberdir. Allah, yaptıklarınızı hakkıyla görendir.',
    reference: 'Hadîd Suresi, 4. Ayet',
    topic: 'Tevekkül',
  },
  {
    id: 5,
    arabic: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    turkish: 'Bilesiniz ki kalpler ancak Allah’ı anmakla huzur bulur.',
    reference: 'Ra’d Suresi, 28. Ayet',
    topic: 'Kalp Huzuru',
  },
  {
    id: 6,
    arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    turkish: 'Allah hiç kimseye gücünün yeteceğinden fazlasını yüklemez.',
    reference: 'Bakara Suresi, 286. Ayet',
    topic: 'Rahmet',
  },
  {
    id: 7,
    arabic: 'رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْءَاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
    turkish: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
    reference: 'Bakara Suresi, 201. Ayet',
    topic: 'Dua',
  },
  {
    id: 8,
    arabic: 'وَقُولُوا۟ لِلنَّاسِ حُسْنًا وَأَقِيمُوا۟ ٱلصَّلَوٰةَ وَءَاتُوا۟ ٱلزَّكَوٰةَ',
    turkish: 'İnsanlara güzel söz söyleyin, namazı dosdoğru kılın, zekâtı verin.',
    reference: 'Bakara Suresi, 83. Ayet',
    topic: 'Güzel Ahlak',
  },
  {
    id: 9,
    arabic: 'إِنَّ ٱللَّهَ يَأْمُرُ بِٱلْعَدْلِ وَٱلْإِحْسَٰنِ وَإِيتَآئِ ذِى ٱلْقُرْبَىٰ',
    turkish: 'Şüphesiz Allah adaleti, iyilik yapmayı ve yakınlara yardım etmeyi emreder.',
    reference: 'Nahl Suresi, 90. Ayet',
    topic: 'Adalet ve İhsan',
  },
  {
    id: 10,
    arabic: 'وَٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ',
    turkish: 'Sabır ve namazla yardım dileyin. Şüphesiz Allah sabredenlerle beraberdir.',
    reference: 'Bakara Suresi, 153. Ayet',
    topic: 'Namaz ve Sabır',
  },
  {
    id: 11,
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    turkish: 'Eğer şükrederseniz, elbette size (nimetimi) artırırım.',
    reference: 'İbrâhîm Suresi, 7. Ayet',
    topic: 'Şükür',
  },
  {
    id: 12,
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥ',
    turkish: 'Kim Allah’a tevekkül ederse, O kendisine yeter.',
    reference: 'Talâk Suresi, 3. Ayet',
    topic: 'Tevekkül',
  },
  {
    id: 13,
    arabic: 'إِنَّ أَكْرَمَكُمْ عِندَ ٱللَّهِ أَتْقَىٰكُمْ',
    turkish: 'Şüphesiz Allah katında en değerli olanınız, O’na karşı gelmekten en çok sakınanızdır.',
    reference: 'Hucurât Suresi, 13. Ayet',
    topic: 'Takva',
  },
  {
    id: 14,
    arabic: 'وَقُل رَّبِّ زِدْنِى عِلْمًا',
    turkish: 'Ve de ki: Rabbim, ilmimi artır!',
    reference: 'Tâhâ Suresi, 114. Ayet',
    topic: 'İlim',
  },
];

export const HADIS_COLLECTION: HadisItem[] = [
  {
    id: 1,
    textTr: 'Ameller niyetlere göredir. Herkese ancak niyet ettiği şey vardır.',
    source: 'Buhârî, Bed’ü’l-Vahy, 1; Müslim, İmâre, 155',
    topic: 'Niyet ve İhlas',
  },
  {
    id: 2,
    textTr: 'Sizin en hayırlınız, Kur’an’ı öğrenen ve öğreteninizdir.',
    source: 'Buhârî, Fedâilü’l-Kur’ân, 21',
    topic: 'Kur’an-ı Kerim',
  },
  {
    id: 3,
    textTr: 'Kulun Rabbine en yakın olduğu an secde halidir; o hâlde iken çokça dua edin.',
    source: 'Müslim, Salât, 215',
    topic: 'Namaz ve Dua',
  },
  {
    id: 4,
    textTr: 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.',
    source: 'Buhârî, İlim, 11; Müslim, Cihâd, 6',
    topic: 'Rahmet ve Kolaylık',
  },
  {
    id: 5,
    textTr: 'İnsanlara merhamet etmeyene Allah da merhamet etmez.',
    source: 'Buhârî, Tevhîd, 2; Müslim, Fedâil, 66',
    topic: 'Merhamet',
  },
  {
    id: 6,
    textTr: 'Mümin, kendisiyle ülfet edilen (iyi geçinilen) kimsedir. İnsanlarla iyi geçinmeyen ve kendisiyle geçinilmeyen kimsede hayır yoktur.',
    source: 'Ahmed b. Hanbel, Müsned, II, 400',
    topic: 'Güzel Ahlak',
  },
  {
    id: 7,
    textTr: 'Müslüman, elinden ve dilinden diğer Müslümanların güven içinde olduğu kimsedir.',
    source: 'Buhârî, Îmân, 4; Müslim, Îmân, 64',
    topic: 'Kardeşlik',
  },
  {
    id: 8,
    textTr: 'Güzel söz sadakadır.',
    source: 'Buhârî, Edeb, 34; Müslim, Zekât, 56',
    topic: 'Sadaka ve Ahlak',
  },
  {
    id: 9,
    textTr: 'Beş vakit namaz, birinizin kapısının önünden akıp giden ve her gün içinde beş defa yıkandığı bol sulu bir ırmağa benzer.',
    source: 'Buhârî, Mevâkît, 6; Müslim, Mesâcid, 283',
    topic: 'Namaz',
  },
  {
    id: 10,
    textTr: 'Müminin durumu ne hoştur! Her hâli kendisi için hayırlıdır: Sevinecek bir şeyle karşılaşırsa şükreder, bu onun için hayır olur; başına bir sıkıntı gelirse sabreder, bu da onun için hayır olur.',
    source: 'Müslim, Zühd, 64',
    topic: 'Şükür ve Sabır',
  },
  {
    id: 11,
    textTr: 'Kim Allah’a ve ahiret gününe iman ediyorsa ya hayır söylesin ya da sussun.',
    source: 'Buhârî, Edeb, 31; Müslim, Îmân, 74',
    topic: 'Söz Ahlakı',
  },
  {
    id: 12,
    textTr: 'Temizlik imanın yarısıdır.',
    source: 'Müslim, Tahâret, 1',
    topic: 'Temizlik',
  },
  {
    id: 13,
    textTr: 'Kişi sevdiği ile beraberdir.',
    source: 'Buhârî, Edeb, 96; Müslim, Birr, 165',
    topic: 'Muhabbet',
  },
  {
    id: 14,
    textTr: 'Veren el, alan elden hayırlıdır.',
    source: 'Buhârî, Zekât, 18; Müslim, Zekât, 94',
    topic: 'Cömertlik',
  },
];

export function getDayOfYearIndex(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000));
}

import { AppLanguage } from '../i18n/languages';

type DailyLocBucket = 'en' | 'ar' | 'ru';

const AYET_LOC: Record<
  number,
  Record<DailyLocBucket, { text: string; reference: string; topic: string }>
> = {
  1: {
    en: {
      text: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
      reference: 'Surah Al-Baqarah, 2:152',
      topic: 'Remembrance & Gratitude',
    },
    ar: {
      text: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
      reference: 'سورة البقرة، الآية 152',
      topic: 'الذكر والشكر',
    },
    ru: {
      text: 'Поминайте Меня, и Я буду помнить о вас. Благодарите Меня и не будьте неблагодарны Мне.',
      reference: 'Сура аль-Бакара, аят 152',
      topic: 'Поминание и благодарность',
    },
  },
  2: {
    en: {
      text: 'Indeed, prayer prohibits immorality and wrongdoing.',
      reference: 'Surah Al-Ankabut, 29:45',
      topic: 'Prayer',
    },
    ar: {
      text: 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ',
      reference: 'سورة العنكبوت، الآية 45',
      topic: 'الصلاة',
    },
    ru: {
      text: 'Воистину, намаз оберегает от мерзости и предосудительного.',
      reference: 'Сура аль-Анкабут, аят 45',
      topic: 'Намаз',
    },
  },
  3: {
    en: {
      text: 'For indeed, with hardship will be ease. Indeed, with hardship will be ease.',
      reference: 'Surah Ash-Sharh, 94:5–6',
      topic: 'Patience & Hope',
    },
    ar: {
      text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
      reference: 'سورة الشرح، الآيتان 5-6',
      topic: 'الصبر والفرج',
    },
    ru: {
      text: 'Воистину, за каждой тягостью наступает облегчение. За каждой тягостью наступает облегчение.',
      reference: 'Сура аш-Шарх, аяты 5–6',
      topic: 'Терпение и надежда',
    },
  },
  4: {
    en: {
      text: 'And He is with you wherever you are. And Allah, of what you do, is Seeing.',
      reference: 'Surah Al-Hadid, 57:4',
      topic: 'Trust in Allah',
    },
    ar: {
      text: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ',
      reference: 'سورة الحديد، الآية 4',
      topic: 'المعية والتوكل',
    },
    ru: {
      text: 'Он с вами, где бы вы ни были. Аллах видит всё, что вы совершаете.',
      reference: 'Сура аль-Хадид, аят 4',
      topic: 'Упование на Аллаха',
    },
  },
  5: {
    en: {
      text: 'Unquestionably, by the remembrance of Allah hearts are assured.',
      reference: 'Surah Ar-Rad, 13:28',
      topic: 'Peace of Heart',
    },
    ar: {
      text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
      reference: 'سورة الرعد، الآية 28',
      topic: 'طمأنينة القلب',
    },
    ru: {
      text: 'Разве не поминанием Аллаха утешаются сердца?',
      reference: 'Сура ар-Рад, аят 28',
      topic: 'Покой сердца',
    },
  },
  6: {
    en: {
      text: 'Allah does not charge a soul except with that within its capacity.',
      reference: 'Surah Al-Baqarah, 2:286',
      topic: 'Mercy',
    },
    ar: {
      text: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
      reference: 'سورة البقرة، الآية 286',
      topic: 'الرحمة',
    },
    ru: {
      text: 'Аллах не возлагает на человека сверх его возможностей.',
      reference: 'Сура аль-Бакара, аят 286',
      topic: 'Милость',
    },
  },
  7: {
    en: {
      text: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.',
      reference: 'Surah Al-Baqarah, 2:201',
      topic: 'Supplication',
    },
    ar: {
      text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      reference: 'سورة البقرة، الآية 201',
      topic: 'الدعاء',
    },
    ru: {
      text: 'Господь наш! Даруй нам добро в этом мире и добро в Последней жизни и защити нас от мучений в Огне.',
      reference: 'Сура аль-Бакара, аят 201',
      topic: 'Мольба (Дуа)',
    },
  },
  8: {
    en: {
      text: 'And speak to people good words and establish prayer and give zakah.',
      reference: 'Surah Al-Baqarah, 2:83',
      topic: 'Noble Character',
    },
    ar: {
      text: 'وَقُولُوا لِلنَّاسِ حُسْنًا وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ',
      reference: 'سورة البقرة، الآية 83',
      topic: 'حسن الخلق',
    },
    ru: {
      text: 'Говорите людям прекрасные слова, совершайте намаз и выплачивайте закят.',
      reference: 'Сура аль-Бакара, аят 83',
      topic: 'Благой нрав',
    },
  },
  9: {
    en: {
      text: 'Indeed, Allah orders justice and good conduct and giving to relatives.',
      reference: 'Surah An-Nahl, 16:90',
      topic: 'Justice & Excellence',
    },
    ar: {
      text: 'إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ وَإِيتَاءِ ذِي الْقُرْبَىٰ',
      reference: 'سورة النحل، الآية 90',
      topic: 'العدل والإحسان',
    },
    ru: {
      text: 'Воистину, Аллах повелевает творить справедливость, совершать добро и одаривать близких.',
      reference: 'Сура ан-Нахль, аят 90',
      topic: 'Справедливость и добро',
    },
  },
  10: {
    en: {
      text: 'Seek help through patience and prayer. Indeed, Allah is with the patient.',
      reference: 'Surah Al-Baqarah, 2:153',
      topic: 'Prayer & Patience',
    },
    ar: {
      text: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
      reference: 'سورة البقرة، الآية 153',
      topic: 'الصبر والصلاة',
    },
    ru: {
      text: 'Обращайтесь за помощью к терпению и намазу. Воистину, Аллах — с терпеливыми.',
      reference: 'Сура аль-Бакара, аят 153',
      topic: 'Намаз и терпение',
    },
  },
  11: {
    en: {
      text: 'If you are grateful, I will surely increase you in favor.',
      reference: 'Surah Ibrahim, 14:7',
      topic: 'Gratitude',
    },
    ar: {
      text: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
      reference: 'سورة إبراهيم، الآية 7',
      topic: 'الشكر',
    },
    ru: {
      text: 'Если вы будете благодарны, то Я непременно одарю вас ещё большим.',
      reference: 'Сура Ибрахим, аят 7',
      topic: 'Благодарность',
    },
  },
  12: {
    en: {
      text: 'And whoever relies upon Allah – then He is sufficient for him.',
      reference: 'Surah At-Talaq, 65:3',
      topic: 'Reliance on Allah',
    },
    ar: {
      text: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
      reference: 'سورة الطلاق، الآية 3',
      topic: 'التوكل',
    },
    ru: {
      text: 'Тому, кто уповает на Аллаха, достаточно Его.',
      reference: 'Сура ат-Талак, аят 3',
      topic: 'Упование (Таваккуль)',
    },
  },
  13: {
    en: {
      text: 'Indeed, the most noble of you in the sight of Allah is the most righteous of you.',
      reference: 'Surah Al-Hujurat, 49:13',
      topic: 'Piety (Taqwa)',
    },
    ar: {
      text: 'إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ',
      reference: 'سورة الحجرات، الآية 13',
      topic: 'التقوى',
    },
    ru: {
      text: 'Самый почитаемый перед Аллахом среди вас — наиболее богобоязненный.',
      reference: 'Сура аль-Худжурат, аят 13',
      topic: 'Богобоязненность',
    },
  },
  14: {
    en: {
      text: 'And say: "My Lord, increase me in knowledge."',
      reference: 'Surah Ta-Ha, 20:114',
      topic: 'Knowledge',
    },
    ar: {
      text: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
      reference: 'سورة طه، الآية 114',
      topic: 'العلم',
    },
    ru: {
      text: 'И скажи: «Господи! Приумножь мои знания».',
      reference: 'Сура Та Ха, аят 114',
      topic: 'Знание',
    },
  },
};

const HADIS_LOC: Record<
  number,
  Record<DailyLocBucket, { text: string; source: string; topic: string }>
> = {
  1: {
    en: {
      text: 'Actions are judged by intentions, and every person will have only what they intended.',
      source: 'Sahih al-Bukhari, 1; Sahih Muslim, 1907',
      topic: 'Intention & Sincerity',
    },
    ar: {
      text: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.',
      source: 'رواه البخاري ومسلم',
      topic: 'النية والإخلاص',
    },
    ru: {
      text: 'Поистине, дела оцениваются по намерениям, и каждому человеку достанется лишь то, что он намеревался обрести.',
      source: 'Аль-Бухари, 1; Муслим, 1907',
      topic: 'Намерение и искренность',
    },
  },
  2: {
    en: {
      text: 'The best among you are those who learn the Quran and teach it.',
      source: 'Sahih al-Bukhari, 5027',
      topic: 'The Holy Quran',
    },
    ar: {
      text: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
      source: 'رواه البخاري',
      topic: 'القرآن الكريم',
    },
    ru: {
      text: 'Лучший из вас тот, кто изучает Коран и обучает ему других.',
      source: 'Аль-Бухари, 5027',
      topic: 'Священный Коран',
    },
  },
  3: {
    en: {
      text: 'The closest a servant comes to his Lord is while prostrating, so increase your supplication therein.',
      source: 'Sahih Muslim, 482',
      topic: 'Prayer & Dua',
    },
    ar: {
      text: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ.',
      source: 'رواه مسلم',
      topic: 'الصلاة والدعاء',
    },
    ru: {
      text: 'Ближе всего раб к своему Господу во время земного поклона, так чаще же обращайтесь к Нему с мольбами.',
      source: 'Муслим, 482',
      topic: 'Намаз и дуа',
    },
  },
  4: {
    en: {
      text: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.',
      source: 'Sahih al-Bukhari, 69; Sahih Muslim, 1734',
      topic: 'Mercy & Ease',
    },
    ar: {
      text: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا.',
      source: 'متفق عليه',
      topic: 'الرفق والتيسير',
    },
    ru: {
      text: 'Облегчайте, а не усложняйте; радуйте добрыми вестями, а не отталкивайте.',
      source: 'Аль-Бухари, 69; Муслим, 1734',
      topic: 'Милость и лёгкость',
    },
  },
  5: {
    en: {
      text: 'Allah will not show mercy to one who does not show mercy to people.',
      source: 'Sahih al-Bukhari, 7376; Sahih Muslim, 2319',
      topic: 'Compassion',
    },
    ar: {
      text: 'لَا يَرْحَمُ اللَّهُ مَنْ لَا يَرْحَمُ النَّاسَ.',
      source: 'متفق عليه',
      topic: 'الرحمة',
    },
    ru: {
      text: 'Аллах не проявит милости к тому, кто не проявляет милости к людям.',
      source: 'Аль-Бухари, 7376; Муслим, 2319',
      topic: 'Милосердие',
    },
  },
  6: {
    en: {
      text: 'The believer is friendly and approachable; there is no good in one who neither befriends nor is befriended.',
      source: 'Musnad Ahmad, II, 400',
      topic: 'Good Character',
    },
    ar: {
      text: 'الْمُؤْمِنُ يَأْلَفُ وَيُؤْلَفُ، وَلَا خَيْرَ فِيمَنْ لَا يَأْلَفُ وَلَا يُؤْلَفُ.',
      source: 'مسند أحمد',
      topic: 'حسن الخلق',
    },
    ru: {
      text: 'Верующий дружелюбен и с ним легко ужиться; нет блага в том, кто не сближается с людьми.',
      source: 'Ахмад, Муснад, II, 400',
      topic: 'Благой нрав',
    },
  },
  7: {
    en: {
      text: 'A Muslim is one from whose tongue and hand other Muslims are safe.',
      source: 'Sahih al-Bukhari, 10; Sahih Muslim, 40',
      topic: 'Brotherhood',
    },
    ar: {
      text: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ.',
      source: 'متفق عليه',
      topic: 'الأخوة والأمان',
    },
    ru: {
      text: 'Мусульманин — это тот, от чьего языка и рук не страдают другие мусульмане.',
      source: 'Аль-Бухари, 10; Муслим, 40',
      topic: 'Братство',
    },
  },
  8: {
    en: {
      text: 'A good word is charity (sadaqah).',
      source: 'Sahih al-Bukhari, 2989; Sahih Muslim, 1009',
      topic: 'Charity & Speech',
    },
    ar: {
      text: 'وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ.',
      source: 'متفق عليه',
      topic: 'الصدقة والأخلاق',
    },
    ru: {
      text: 'Доброе слово — это тоже милостыня (садака).',
      source: 'Аль-Бухари, 2989; Муслим, 1009',
      topic: 'Садака и доброта',
    },
  },
  9: {
    en: {
      text: 'The five daily prayers are like an abundant river flowing past your door in which one bathes five times every day.',
      source: 'Sahih al-Bukhari, 528; Sahih Muslim, 667',
      topic: 'Five Daily Prayers',
    },
    ar: {
      text: 'مَثَلُ الصَّلَوَاتِ الْخَمْسِ كَمَثَلِ نَهْرٍ جَارٍ غَمْرٍ عَلَى بَابِ أَحَدِكُمْ يَغْتَسِلُ مِنْهُ كُلَّ يَوْمٍ خَمْسَ مَرَّاتٍ.',
      source: 'رواه البخاري ومسلم',
      topic: 'الصلوات الخمس',
    },
    ru: {
      text: 'Пять ежедневных намазов подобны полноводной реке у двери вашего дома, в которой вы омываетесь пять раз в день.',
      source: 'Аль-Бухари, 528; Муслим, 667',
      topic: 'Намаз',
    },
  },
  10: {
    en: {
      text: 'How wonderful is the affair of the believer! Everything for him is good: if joy reaches him he gives thanks, and if hardship befalls him he is patient.',
      source: 'Sahih Muslim, 2999',
      topic: 'Gratitude & Patience',
    },
    ar: {
      text: 'عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ؛ إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ.',
      source: 'رواه مسلم',
      topic: 'الشكر والصبر',
    },
    ru: {
      text: 'Удивительно положение верующего! Всё для него благо: если его постигает радость — он благодарит, и это благо; если трудность — он терпит, и это тоже благо.',
      source: 'Муслим, 2999',
      topic: 'Благодарность и терпение',
    },
  },
  11: {
    en: {
      text: 'Whoever believes in Allah and the Last Day should speak what is good or remain silent.',
      source: 'Sahih al-Bukhari, 6018; Sahih Muslim, 47',
      topic: 'Ethics of Speech',
    },
    ar: {
      text: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ.',
      source: 'متفق عليه',
      topic: 'حفظ اللسان',
    },
    ru: {
      text: 'Тот, кто верует в Аллаха и в Последний день, пусть говорит благое или молчит.',
      source: 'Аль-Бухари, 6018; Муслим, 47',
      topic: 'Этика речи',
    },
  },
  12: {
    en: {
      text: 'Cleanliness is half of faith.',
      source: 'Sahih Muslim, 223',
      topic: 'Purity',
    },
    ar: {
      text: 'الطُّهُورُ شَطْرُ الْإِيمَانِ.',
      source: 'رواه مسلم',
      topic: 'الطهارة',
    },
    ru: {
      text: 'Чистота — половина веры.',
      source: 'Муслим, 223',
      topic: 'Чистота',
    },
  },
  13: {
    en: {
      text: 'A person will be with those whom he loves.',
      source: 'Sahih al-Bukhari, 6168; Sahih Muslim, 2640',
      topic: 'Love & Companionship',
    },
    ar: {
      text: 'الْمَرْءُ مَعَ مَنْ أَحَبَّ.',
      source: 'متفق عليه',
      topic: 'المحبة في الله',
    },
    ru: {
      text: 'Человек будет с теми, кого он любит.',
      source: 'Аль-Бухари, 6168; Муслим, 2640',
      topic: 'Любовь и верность',
    },
  },
  14: {
    en: {
      text: 'The upper hand (the one that gives) is better than the lower hand (the one that receives).',
      source: 'Sahih al-Bukhari, 1427; Sahih Muslim, 1033',
      topic: 'Generosity',
    },
    ar: {
      text: 'الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى.',
      source: 'متفق عليه',
      topic: 'الجود والكرم',
    },
    ru: {
      text: 'Дающая рука лучше берущей руки.',
      source: 'Аль-Бухари, 1427; Муслим, 1033',
      topic: 'Щедрость',
    },
  },
};

export function getLocalizedAyet(item: AyetItem, lang: AppLanguage) {
  if (lang === 'tr') {
    return {
      arabic: item.arabic,
      translation: item.turkish,
      reference: item.reference,
      topic: item.topic,
    };
  }
  const bucket: DailyLocBucket =
    lang === 'ar' || lang === 'ur' ? 'ar' : lang === 'ru' ? 'ru' : 'en';
  const loc = AYET_LOC[item.id]?.[bucket] ?? AYET_LOC[item.id]?.en;
  return {
    arabic: item.arabic,
    translation: loc?.text ?? item.turkish,
    reference: loc?.reference ?? item.reference,
    topic: loc?.topic ?? item.topic,
  };
}

export function getLocalizedHadis(item: HadisItem, lang: AppLanguage) {
  if (lang === 'tr') {
    return {
      text: item.textTr,
      source: item.source,
      topic: item.topic,
    };
  }
  const bucket: DailyLocBucket =
    lang === 'ar' || lang === 'ur' ? 'ar' : lang === 'ru' ? 'ru' : 'en';
  const loc = HADIS_LOC[item.id]?.[bucket] ?? HADIS_LOC[item.id]?.en;
  return {
    text: loc?.text ?? item.textTr,
    source: loc?.source ?? item.source,
    topic: loc?.topic ?? item.topic,
  };
}
