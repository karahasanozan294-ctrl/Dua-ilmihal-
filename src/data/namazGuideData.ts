import { AppLanguage } from '../i18n/languages';

export type GuideGender = 'male' | 'female';
export type GuideRuling = 'farz' | 'vacip' | 'sunnet';

export type PostureId =
  | 'niyet'
  | 'tekbir'
  | 'kiyam'
  | 'ruku'
  | 'kavme'
  | 'secde'
  | 'celse'
  | 'oturus'
  | 'kunut'
  | 'selam_sag'
  | 'selam_sol'
  | 'cenaze_kiyam';

export type PrayerGuideId =
  | 'sabah'
  | 'ogle'
  | 'ikindi'
  | 'aksam'
  | 'yatsi'
  | 'cuma'
  | 'bayram'
  | 'teravih'
  | 'cenaze';

export type GuideLang = 'tr' | 'en' | 'ar' | 'ru';

export function resolveGuideLang(lang: AppLanguage): GuideLang {
  if (lang === 'tr' || lang === 'az') return 'tr';
  if (lang === 'ar' || lang === 'ur') return 'ar';
  if (lang === 'ru' || lang === 'uz') return 'ru';
  return 'en';
}

export interface LocalizedText {
  tr: string;
  en: string;
  ar: string;
  ru: string;
}

export function pickLoc(text: LocalizedText, lang: AppLanguage): string {
  const gl = resolveGuideLang(lang);
  return text[gl] || text.en;
}

export interface AudioSpec {
  surah: number;
  startAyah: number;
  endAyah: number;
  includeBesmele?: boolean;
}

export interface PrayerStep {
  id: string;
  rakat: number; // 0 = Niyet, 1..4 = Rekat, 99 = Selam / Tesbihat
  posture: PostureId;
  ruling: GuideRuling;
  title: LocalizedText;
  actionMale: LocalizedText;
  actionFemale: LocalizedText;
  arabic?: string;
  transliteration?: string;
  meaning?: LocalizedText;
  repeatHint?: LocalizedText;
  audioSpec?: AudioSpec;
}

export interface PrayerUnit {
  id: string;
  label: LocalizedText;
  rakats: number;
  ruling: GuideRuling;
  summary: LocalizedText;
  intentionAr: string;
  intentionTr: LocalizedText;
  kind:
    | 'standard_sunnet_2'
    | 'standard_farz_2'
    | 'standard_farz_3'
    | 'standard_farz_4'
    | 'sunnet_muekked_4'
    | 'sunnet_gayri_4'
    | 'vitir_3'
    | 'bayram_2'
    | 'cenaze_4';
}

export interface PrayerDefinition {
  id: PrayerGuideId;
  name: LocalizedText;
  timeHint: LocalizedText;
  totalRakatsLabel: LocalizedText;
  units: PrayerUnit[];
}

export interface DuaOrSurahItem {
  id: string;
  category: 'dua' | 'surah';
  title: LocalizedText;
  usage: LocalizedText;
  arabic?: string;
  transliteration: string;
  meaning: LocalizedText;
  virtueNote?: LocalizedText;
  audioSpec?: AudioSpec;
}

export interface WuduStep {
  stepNo: number;
  iconKey: 'intent' | 'hands' | 'mouth' | 'nose' | 'face' | 'arms' | 'head' | 'ears' | 'neck' | 'feet';
  isFarz: boolean;
  title: LocalizedText;
  description: LocalizedText;
  repeatLabel: LocalizedText;
}

export interface FiqhRuleCard {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  items: LocalizedText[];
}

// ============================================================================
// CORE ARABIC TEXTS & RECITATIONS
// ============================================================================

const SUBHANEKE = {
  arabic:
    'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
  arabicWithJelle:
    'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَجَلَّ ثَنَاؤُكَ وَلَا إِلٰهَ غَيْرُكَ',
  translit:
    'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve lâ ilâhe ğayrük.',
  translitJelle:
    'Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve celle senâük ve lâ ilâhe ğayrük.',
  meaning: {
    tr: 'Allah’ım! Seni noksan sıfatlardan tenzih eder, hamdinle tesbih ederim. Senin ismin mübarektir, şanın yücedir, Senden başka ilâh yoktur.',
    en: 'Glory be to You, O Allah, and praise be to You. Blessed is Your Name, exalted is Your Majesty, and there is no deity worthy of worship except You.',
    ar: 'سبحانك اللهم وبحمدك وتبارك اسمك وتعالى جدك ولا إله غيرك.',
    ru: 'Свят Ты, о Аллах, и хвала Тебе! Благословенно имя Твоё, превыше всего величие Твоё, и нет божества, кроме Тебя.',
  },
};

const EUZU_BESMELE = {
  arabic: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
  translit: 'Eûzü billâhi mineşşeytânirracîm. Bismillâhirrahmânirrahîm.',
  meaning: {
    tr: 'Kovulmuş şeytandan Allah’a sığınırım. Rahmân ve Rahîm olan Allah’ın adıyla.',
    en: 'I seek refuge in Allah from the accursed Satan. In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    ar: 'أعوذ بالله من الشيطان الرجيم. بسم الله الرحمن الرحيم.',
    ru: 'Прибегаю к защите Аллаха от проклятого шайтана. С именем Аллаха, Милостивого, Милосердного.',
  },
};

const FATIHA = {
  arabic:
    'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
  translit:
    'Elhamdü lillâhi rabbil âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke nestaîn. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril mağdûbi aleyhim veleddâllîn. (Âmîn)',
  meaning: {
    tr: 'Hamd, âlemlerin Rabbi Allah’a mahsustur. O Rahmân’dır, Rahîm’dir. Din (hesap) gününün sahibidir. Yalnız Sana ibadet eder ve yalnız Senden yardım dileriz. Bizi dosdoğru yola ilet; kendilerine nimet verdiklerinin yoluna; gazaba uğrayanların ve sapkınların yoluna değil.',
    en: 'All praise is due to Allah, Lord of the worlds. The Entirely Merciful, the Especially Merciful. Sovereign of the Day of Recompense. It is You we worship and You we ask for help. Guide us to the straight path — the path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.',
    ar: 'الفاتحة أم الكتاب — تُقرأ في كل ركعة من الصلاة.',
    ru: 'Хвала Аллаху, Господу миров, Милостивому, Милосердному, Властелину Дня воздаяния! Тебе одному мы поклоняемся и Тебя одного молим о помощи. Веди нас прямым путём...',
  },
};

const SHORT_ZAMMI_SURAHS = [
  {
    name: { tr: 'Kevser Suresi', en: 'Surah Al-Kawthar (108)', ar: 'سورة الكوثر', ru: 'Сура Аль-Каусар' },
    surah: 108,
    endAyah: 3,
    arabic:
      'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
    translit:
      'İnnâ a’taynâkel kevser. Fesalli lirabbike venhar. İnne şânieke hüvel ebter.',
    meaning: {
      tr: 'Şüphesiz biz sana Kevser’i verdik. Öyleyse Rabbin için namaz kıl ve kurban kes. Doğrusu sana buğzeden, soyu kesik olanın ta kendisidir.',
      en: 'Indeed, We have granted you Al-Kawthar. So pray to your Lord and sacrifice. Indeed, your enemy is the one cut off.',
      ar: 'إنا أعطيناك الكوثر * فصل لربك وانحر * إن شانئك هو الأبتر.',
      ru: 'Мы даровали тебе Аль-Каусар (изобилие). Посему совершай намаз ради своего Господа и закалывай жертву. Воистину, твой ненавистник сам окажется бездетным.',
    },
  },
  {
    name: { tr: 'İhlâs Suresi', en: 'Surah Al-Ikhlas (112)', ar: 'سورة الإخلاص', ru: 'Сура Аль-Ихлас' },
    surah: 112,
    endAyah: 4,
    arabic:
      'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    translit:
      'Kul hüvallâhu ehad. Allâhüssamed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
    meaning: {
      tr: 'De ki: O Allah birdir. Allah Samed’dir (her şey O’na muhtaçtır). Doğurmamış ve doğrulmamıştır. Hiçbir şey O’na denk değildir.',
      en: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.',
      ar: 'قل هو الله أحد * الله الصمد * لم يلد ولم يولد * ولم يكن له كفواً أحد.',
      ru: 'Скажи: «Он — Аллах Единый, Аллах Самодостаточный. Он не родил и не был рождён, и нет никого, равного Ему».',
    },
  },
  {
    name: { tr: 'Felak Suresi', en: 'Surah Al-Falaq (113)', ar: 'سورة الفلق', ru: 'Сура Аль-Фалак' },
    surah: 113,
    endAyah: 5,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    translit:
      'Kul eûzü birabbil felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin neffâsâti fil ukad. Ve min şerri hâsidin izâ hased.',
    meaning: {
      tr: 'De ki: Yaratılmışların şerrinden, karanlığı çöken gecenin şerrinden, düğümlere üfleyenlerin ve haset edenin şerrinden sabahın Rabbine sığınırım.',
      en: 'Say: I seek refuge in the Lord of daybreak from the evil of what He created, from the evil of darkness when it settles, from the blowers in knots, and from an envier when he envies.',
      ar: 'قل أعوذ برب الفلق...',
      ru: 'Скажи: «Прибегаю к защите Господа рассвета от зла того, что Он сотворил...»',
    },
  },
  {
    name: { tr: 'Nâs Suresi', en: 'Surah An-Nas (114)', ar: 'سورة الناس', ru: 'Сура Ан-Нас' },
    surah: 114,
    endAyah: 6,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    translit:
      'Kul eûzü birabbin nâs. Melikin nâs. İlâhin nâs. Min şerril vesvâsil hannâs. Ellezî yüvesvisü fî sudûrin nâs. Minel cinneti ven nâs.',
    meaning: {
      tr: 'De ki: İnsanların Rabbine, insanların Melikine, insanların İlâhına sığınırım; o sinsi vesvesecinin şerrinden; ki o insanların göğüslerine vesvese verir; gerek cinlerden gerek insanlardan.',
      en: 'Say: I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind, from among the jinn and mankind.',
      ar: 'قل أعوذ برب الناس...',
      ru: 'Скажи: «Прибегаю к защите Господа людей, Царя людей, Бога людей, от зла искусителя отступающего...»',
    },
  },
];

const TAHIYYAT = {
  arabic:
    'التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
  translit:
    'Ettehiyyâtü lillâhi vessalevâtü vettayyibât. Esselâmü aleyke eyyühennebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhissâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve resûlüh.',
  meaning: {
    tr: 'Bütün dil, beden ve mal ile yapılan ibadetler Allah’a mahsustur. Ey Nebî! Allah’ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah’ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah’tan başka ilâh yoktur ve yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.',
    en: 'All compliments, prayers, and good things are due to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity except Allah, and I bear witness that Muhammad is His servant and Messenger.',
    ar: 'التحيات لله والصلوات والطيبات، السلام عليك أيها النبي ورحمة الله وبركاته...',
    ru: 'Приветствия Аллаху, молитвы и благие слова! Мир тебе, о Пророк, милость Аллаха и Его благословения! Мир нам и всем праведным рабам Аллаха. Свидетельствую, что нет божества, кроме Аллаха, и свидетельствую, что Мухаммад — Его раб и Посланник.',
  },
};

const SALLI_BARIK = {
  arabic:
    'اللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ ۝ اللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
  translit:
    'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed, kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd. Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed, kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
  meaning: {
    tr: 'Allah’ım! İbrahim’e ve İbrahim’in ailesine rahmet ettiğin gibi Muhammed’e ve Muhammed’in ailesine de rahmet et. İbrahim’e ve ailesine bereket verdiğin gibi Muhammed’e ve ailesine de bereket ihsan et. Şüphesiz Sen hamde layık ve yücesin.',
    en: 'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Abraham and the family of Abraham; indeed, You are Praiseworthy and Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Abraham and the family of Abraham; indeed, You are Praiseworthy and Glorious.',
    ar: 'اللهم صل على محمد وعلى آل محمد كما صليت على إبراهيم... اللهم بارك على محمد...',
    ru: 'О Аллах, благослови Мухаммада и семейство Мухаммада, как Ты благословил Ибрахима и семейство Ибрахима, поистине Ты — Достойный хвалы, Славный! О Аллах, ниспошли благодать Мухаммаду и семейству Мухаммада...',
  },
};

const RABBENA = {
  arabic:
    'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
  translit:
    'Rabbenâ âtinâ fiddünyâ haseneten ve fil âhireti haseneten ve kınâ azâbennâr. Rabbenâğfir lî ve li vâlideyye ve lil mü’minîne yevme yekûmül hisâb.',
  meaning: {
    tr: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru. Rabbimiz! Hesap görüleceği gün beni, anne-babamı ve bütün müminleri bağışla.',
    en: 'Our Lord, give us in this world good and in the Hereafter good and protect us from the punishment of the Fire. Our Lord, forgive me and my parents and the believers on the Day the account is established.',
    ar: 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار، ربنا اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب.',
    ru: 'Господь наш! Одари нас добром в этом мире и добром в Последней жизни и защити нас от мучений в Огне. Господь наш! Прости меня, моих родителей и верующих в День расчёта.',
  },
};

const KUNUT = {
  arabic:
    'اللّٰهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ ۝ اللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعٰى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
  translit:
    'Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk. Ve nü’minü bike ve netûbü ileyk. Ve netevekkelü aleyk ve nüsnî aleykel hayra küllehû neşkürüke ve lâ nekfürük ve nahleu ve netrükü men yefcüruk. Allâhümme iyyâke na’büdü ve leke nüsallî ve nescüdü ve ileyke nes’â ve nahfidü nercû rahmeteke ve nahşâ azâbeke inne azâbeke bilküffâri mülhik.',
  meaning: {
    tr: 'Allah’ım! Senden yardım, bağışlanma ve hidayet dileriz. Sana inanır, Sana tövbe eder ve Sana güveniriz. Seni hayırla över, şükrederiz; nankörlük etmeyiz. Sana isyan edenden uzaklaşırız. Allah’ım! Yalnız Sana ibadet eder, yalnız Senin için namaz kılar ve secde ederiz. Rahmetini umar, azabından korkarız.',
    en: 'O Allah, we seek Your help, Your forgiveness, and Your guidance; we believe in You, repent to You, and rely upon You. We praise You with all good, thank You and are not ungrateful, and we forsake whoever disobeys You. O Allah, You alone we worship, to You we pray and prostrate, hoping for Your mercy and fearing Your punishment.',
    ar: 'دعاء القنوت في الركعة الثالثة من صلاة الوتر بعد التكبير.',
    ru: 'О Аллах! Мы просим Тебя о помощи, прощении и наставлении, веруем в Тебя, каемся и уповаем на Тебя... О Аллах! Тебе одному мы поклоняемся, Тебе совершаем намаз и земной поклон...',
  },
};

// ============================================================================
// PRAYER DEFINITIONS (ALL 9 PRAYERS & THEIR UNITS)
// ============================================================================

export const PRAYER_DEFINITIONS: PrayerDefinition[] = [
  {
    id: 'sabah',
    name: { tr: 'Sabah Namazı', en: 'Fajr Prayer', ar: 'صلاة الفجر', ru: 'Утренний намаз (Фаджр)' },
    timeHint: { tr: 'İmsak ile Güneş arası', en: 'Between dawn and sunrise', ar: 'من الفجر إلى الشروق', ru: 'От рассвета до восхода' },
    totalRakatsLabel: { tr: '4 Rekat (2 Sünnet + 2 Farz)', en: '4 Rakats (2 Sunnah + 2 Fard)', ar: '٤ ركعات (٢ سنة + ٢ فرض)', ru: '4 ракаата (2 Сунна + 2 Фард)' },
    units: [
      {
        id: 'sabah-sunnet',
        label: { tr: '2 Rekat Sünnet', en: '2 Rakats Sunnah', ar: 'ركعتان سنة الفجر', ru: '2 ракаата Сунна' },
        rakats: 2,
        ruling: 'sunnet',
        kind: 'standard_sunnet_2',
        summary: {
          tr: 'Sabah namazının müekked sünnetidir. Her iki rekatta da Fatiha ve Zammi Sure okunur.',
          en: 'Confirmed Sunnah of Fajr. Both rakats include Al-Fatiha and an additional Surah.',
          ar: 'سنة الفجر المؤكدة، تُقرأ الفاتحة وسورة قصيرة في كلتا الركعتين.',
          ru: 'Подтверждённая сунна утреннего намаза. В обоих ракаатах читается Аль-Фатиха и дополнительная сура.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْفَجْرِ مُسْتَقْبِلَ الْقِبْلَةِ اللّٰهُ أَكْبَرُ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Sabah namazının sünnetini kılmaya.',
          en: 'I intend to pray the 2 rakats Sunnah of Fajr for the sake of Allah, facing the Qibla.',
          ar: 'نويت أن أصلي لله تعالى سنة صلاة الفجر مستقبلاً القبلة.',
          ru: 'Я намереваюсь совершить 2 ракаата сунны утреннего намаза ради Аллаха, обратившись к Кибле.',
        },
      },
      {
        id: 'sabah-farz',
        label: { tr: '2 Rekat Farz', en: '2 Rakats Fard', ar: 'ركعتان فرض الفجر', ru: '2 ракаата Фард' },
        rakats: 2,
        ruling: 'farz',
        kind: 'standard_farz_2',
        summary: {
          tr: 'Sabah namazının 2 rekat farzıdır. Erkekler için cemaat veya tek başına kamet getirildikten sonra kılınır.',
          en: 'Obligatory 2 rakats of Fajr. Men recite Iqamah before starting.',
          ar: 'فرض صلاة الفجر ركعتان، ويُسن للمنفرد والإمام الإقامة قبلها.',
          ru: 'Обязательные 2 ракаата Фаджра. Мужчинам перед фардом желательно прочитать Икамат.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الْفَجْرِ مُسْتَقْبِلَ الْقِبْلَةِ اللّٰهُ أَكْبَرُ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Sabah namazının farzını kılmaya.',
          en: 'I intend to pray the 2 rakats Fard of Fajr for the sake of Allah, facing the Qibla.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة الفجر مستقبلاً القبلة.',
          ru: 'Я намереваюсь совершить 2 ракаата фарда утреннего намаза ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'ogle',
    name: { tr: 'Öğle Namazı', en: 'Dhuhr Prayer', ar: 'صلاة الظهر', ru: 'Полуденный намаз (Зухр)' },
    timeHint: { tr: 'Güneş tepe noktasını geçince', en: 'After solar zenith until Asr', ar: 'من زوال الشمس إلى العصر', ru: 'После зенита до времени Аср' },
    totalRakatsLabel: { tr: '10 Rekat (4 İlk Sünnet + 4 Farz + 2 Son Sünnet)', en: '10 Rakats (4 Sunnah + 4 Fard + 2 Sunnah)', ar: '١٠ ركعات (٤ سنة + ٤ فرض + ٢ سنة)', ru: '10 ракаатов (4 Сунна + 4 Фард + 2 Сунна)' },
    units: [
      {
        id: 'ogle-ilk-sunnet',
        label: { tr: '4 Rekat İlk Sünnet', en: '4 Rakats First Sunnah', ar: '٤ ركعات السنة القبلية', ru: '4 ракаата первая Сунна' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_muekked_4',
        summary: {
          tr: 'Müekked 4 rekat sünnettir. İlk oturuşta yalnızca Tahiyyat okunur; 3. ve 4. rekatlarda da Fatiha ile Zammi Sure okunur.',
          en: '4 rakats Sunnah Muakkadah. First sitting recites only Tashahhud; rakats 3 & 4 also include an additional Surah.',
          ar: 'أربع ركعات سنة مؤكدة، يُقرأ في الأولى والثالثة والرابعة الفاتحة وسورة، وفي القعدة الأولى التشهد فقط.',
          ru: '4 ракаата подтверждённой сунны. В первом сидении читается только Ат-Тахият; в 3-м и 4-м ракаатах также читается дополнительная сура.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الظُّهْرِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Öğle namazının ilk sünnetini kılmaya.',
          en: 'I intend to pray the 4 rakats First Sunnah of Dhuhr for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة الظهر القبلية.',
          ru: 'Я намереваюсь совершить 4 ракаата первой сунны полуденного намаза ради Аллаха.',
        },
      },
      {
        id: 'ogle-farz',
        label: { tr: '4 Rekat Farz', en: '4 Rakats Fard', ar: '٤ ركعات الفرض', ru: '4 ракаата Фард' },
        rakats: 4,
        ruling: 'farz',
        kind: 'standard_farz_4',
        summary: {
          tr: '4 rekat farzdır. 1. ve 2. rekatlarda Fatiha + Zammi Sure okunur; 3. ve 4. rekatlarda ise yalnızca Fatiha Suresi okunur.',
          en: '4 rakats Fard. Rakats 1 & 2 include Fatiha + Surah; rakats 3 & 4 recite Al-Fatiha only.',
          ar: 'أربع ركعات فرض، تُقرأ الفاتحة وسورة في الأوليين، والفاتحة فقط في الأخريين.',
          ru: '4 ракаата Фард. В 1-м и 2-м ракаатах читается Фатиха и сура; в 3-м и 4-м — только Аль-Фатиха.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الظُّهْرِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Öğle namazının farzını kılmaya.',
          en: 'I intend to pray the 4 rakats Fard of Dhuhr for Allah.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة الظهر.',
          ru: 'Я намереваюсь совершить 4 ракаата фарда полуденного намаза ради Аллаха.',
        },
      },
      {
        id: 'ogle-son-sunnet',
        label: { tr: '2 Rekat Son Sünnet', en: '2 Rakats Final Sunnah', ar: 'ركعتان السنة البعدية', ru: '2 ракаата заключительная Сунна' },
        rakats: 2,
        ruling: 'sunnet',
        kind: 'standard_sunnet_2',
        summary: {
          tr: 'Öğle farzından sonra kılınan 2 rekat müekked sünnettir. Sabah sünneti gibi kılınır.',
          en: '2 rakats Sunnah performed after Dhuhr Fard.',
          ar: 'ركعتان سنة مؤكدة بعد فرض الظهر.',
          ru: '2 ракаата сунны после фарда полуденного намаза.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الظُّهْرِ الْبَعْدِيَّةَ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Öğle namazının son sünnetini kılmaya.',
          en: 'I intend to pray the 2 rakats Final Sunnah of Dhuhr for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة الظهر البعدية.',
          ru: 'Я намереваюсь совершить 2 ракаата заключительной сунны полуденного намаза ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'ikindi',
    name: { tr: 'İkindi Namazı', en: 'Asr Prayer', ar: 'صلاة العصر', ru: 'Предвечерний намаз (Аср)' },
    timeHint: { tr: 'İkindi vaktinden Akşama kadar', en: 'Mid-afternoon until sunset', ar: 'من وقت العصر إلى الغروب', ru: 'От послеполуденного времени до заката' },
    totalRakatsLabel: { tr: '8 Rekat (4 Sünnet + 4 Farz)', en: '8 Rakats (4 Sunnah + 4 Fard)', ar: '٨ ركعات (٤ سنة + ٤ فرض)', ru: '8 ракаатов (4 Сунна + 4 Фард)' },
    units: [
      {
        id: 'ikindi-sunnet',
        label: { tr: '4 Rekat Sünnet', en: '4 Rakats Sunnah', ar: '٤ ركعات السنة القبلية', ru: '4 ракаата Сунна' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_gayri_4',
        summary: {
          tr: 'Gayri müekked sünnettir: İlk oturuşta Tahiyyat’tan sonra Salli-Bârik okunur; 3. rekata kalkınca Sübhaneke de okunur.',
          en: '4 rakats Sunnah Ghayr Muakkadah: First sitting adds Salawat (Salli-Barik) after Tashahhud, and Rakat 3 begins with Subhanaka.',
          ar: 'سنة غير مؤكدة: يُقرأ في القعدة الأولى التشهد والصلاة الإبراهيمية، وعند القيام للثالثة يُقرأ دعاء الاستفتاح.',
          ru: 'Сунна гайр-муаккада: в первом сидении после Тахията читается Салават, а в 3-м ракаате сначала читается Субханака.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْعَصْرِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü İkindi namazının sünnetini kılmaya.',
          en: 'I intend to pray the 4 rakats Sunnah of Asr for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة صلاة العصر.',
          ru: 'Я намереваюсь совершить 4 ракаата сунны намаза Аср ради Аллаха.',
        },
      },
      {
        id: 'ikindi-farz',
        label: { tr: '4 Rekat Farz', en: '4 Rakats Fard', ar: '٤ ركعات الفرض', ru: '4 ракаата Фард' },
        rakats: 4,
        ruling: 'farz',
        kind: 'standard_farz_4',
        summary: {
          tr: '4 rekat farzdır. 1. ve 2. rekatta Fatiha + Zammi Sure, 3. ve 4. rekatta sadece Fatiha okunur.',
          en: '4 rakats Fard. Rakats 1 & 2 include Fatiha + Surah; rakats 3 & 4 recite Al-Fatiha only.',
          ar: 'أربع ركعات فرض، الفاتحة وسورة في الأوليين والفاتحة فقط في الأخريين.',
          ru: '4 ракаата Фард: в 1-2 ракаатах Фатиха + сура, в 3-4 только Фатиха.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الْعَصْرِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü İkindi namazının farzını kılmaya.',
          en: 'I intend to pray the 4 rakats Fard of Asr for Allah.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة العصر.',
          ru: 'Я намереваюсь совершить 4 ракаата фарда намаза Аср ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'aksam',
    name: { tr: 'Akşam Namazı', en: 'Maghrib Prayer', ar: 'صلاة المغرب', ru: 'Вечерний намаз (Магриб)' },
    timeHint: { tr: 'Güneş battıktan Yatsıya kadar', en: 'After sunset until dusk fades', ar: 'من غروب الشمس إلى العشاء', ru: 'После заката до наступления ночи' },
    totalRakatsLabel: { tr: '5 Rekat (3 Farz + 2 Sünnet)', en: '5 Rakats (3 Fard + 2 Sunnah)', ar: '٥ ركعات (٣ فرض + ٢ سنة)', ru: '5 ракаатов (3 Фард + 2 Сунна)' },
    units: [
      {
        id: 'aksam-farz',
        label: { tr: '3 Rekat Farz', en: '3 Rakats Fard', ar: '٣ ركعات الفرض', ru: '3 ракаата Фард' },
        rakats: 3,
        ruling: 'farz',
        kind: 'standard_farz_3',
        summary: {
          tr: 'Akşam namazı önce 3 rekat farz ile başlar. 1. ve 2. rekatta Fatiha + Zammi Sure, 3. rekatta sadece Fatiha okunur.',
          en: 'Maghrib begins with 3 rakats Fard. Rakats 1 & 2 include Fatiha + Surah; Rakat 3 recites Al-Fatiha only.',
          ar: 'يبدأ المغرب بثلاث ركعات فرضاً؛ الفاتحة وسورة في الأوليين والفاتحة فقط في الثالثة.',
          ru: 'Магриб начинается с 3 ракаатов фарда. В 1-м и 2-м читается Фатиха и сура, в 3-м — только Фатиха.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الْمَغْرِبِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Akşam namazının farzını kılmaya.',
          en: 'I intend to pray the 3 rakats Fard of Maghrib for Allah.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة المغرب.',
          ru: 'Я намереваюсь совершить 3 ракаата фарда вечернего намаза ради Аллаха.',
        },
      },
      {
        id: 'aksam-sunnet',
        label: { tr: '2 Rekat Sünnet', en: '2 Rakats Sunnah', ar: 'ركعتان السنة البعدية', ru: '2 ракаата Сунна' },
        rakats: 2,
        ruling: 'sunnet',
        kind: 'standard_sunnet_2',
        summary: {
          tr: 'Farzdan sonra kılınan 2 rekat müekked sünnettir.',
          en: '2 rakats confirmed Sunnah prayed after Maghrib Fard.',
          ar: 'ركعتان سنة مؤكدة بعد فرض المغرب.',
          ru: '2 ракаата подтверждённой сунны после фарда Магриб.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْمَغْرِبِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Akşam namazının sünnetini kılmaya.',
          en: 'I intend to pray the 2 rakats Sunnah of Maghrib for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة صلاة المغرب.',
          ru: 'Я намереваюсь совершить 2 ракаата сунны вечернего намаза ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'yatsi',
    name: { tr: 'Yatsı ve Vitir Namazı', en: 'Isha & Witr Prayer', ar: 'صلاة العشاء والوتر', ru: 'Ночной намаз (Иша и Витр)' },
    timeHint: { tr: 'Akşam karanlığından İmsağa kadar', en: 'From nightfall until dawn', ar: 'من غيبوبة الشفق إلى الفجر', ru: 'От наступления темноты до рассвета' },
    totalRakatsLabel: { tr: '13 Rekat (4 İlk Sünnet + 4 Farz + 2 Son Sünnet + 3 Vitir)', en: '13 Rakats (4 Sunnah + 4 Fard + 2 Sunnah + 3 Witr)', ar: '١٣ ركعة (٤ سنة + ٤ فرض + ٢ سنة + ٣ وتر)', ru: '13 ракаатов (4 Сунна + 4 Фард + 2 Сунна + 3 Витр)' },
    units: [
      {
        id: 'yatsi-ilk-sunnet',
        label: { tr: '4 Rekat İlk Sünnet', en: '4 Rakats First Sunnah', ar: '٤ ركعات السنة القبلية', ru: '4 ракаата первая Сунна' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_gayri_4',
        summary: {
          tr: 'İkindi sünneti gibi gayri müekked sünnettir: 1. oturuşta Salli-Bârik, 3. rekat başında Sübhaneke okunur.',
          en: '4 rakats Sunnah Ghayr Muakkadah (same structure as Asr Sunnah).',
          ar: 'سنة غير مؤكدة، تُصلى كسنة العصر القبلية.',
          ru: '4 ракаата сунны гайр-муаккада (совершается как сунна Асра).',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْعِشَاءِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Yatsı namazının ilk sünnetini kılmaya.',
          en: 'I intend to pray the 4 rakats First Sunnah of Isha for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة العشاء القبلية.',
          ru: 'Я намереваюсь совершить 4 ракаата первой сунны ночного намаза ради Аллаха.',
        },
      },
      {
        id: 'yatsi-farz',
        label: { tr: '4 Rekat Farz', en: '4 Rakats Fard', ar: '٤ ركعات الفرض', ru: '4 ракаата Фард' },
        rakats: 4,
        ruling: 'farz',
        kind: 'standard_farz_4',
        summary: {
          tr: '4 rekat farzdır. 1. ve 2. rekatlarda Fatiha + Zammi Sure, 3. ve 4. rekatlarda sadece Fatiha okunur.',
          en: '4 rakats Fard of Isha.',
          ar: 'أربع ركعات فرض العشاء.',
          ru: '4 ракаата фарда ночного намаза.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الْعِشَاءِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Yatsı namazının farzını kılmaya.',
          en: 'I intend to pray the 4 rakats Fard of Isha for Allah.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة العشاء.',
          ru: 'Я намереваюсь совершить 4 ракаата фарда ночного намаза ради Аллаха.',
        },
      },
      {
        id: 'yatsi-son-sunnet',
        label: { tr: '2 Rekat Son Sünnet', en: '2 Rakats Final Sunnah', ar: 'ركعتان السنة البعدية', ru: '2 ракаата заключительная Сунна' },
        rakats: 2,
        ruling: 'sunnet',
        kind: 'standard_sunnet_2',
        summary: {
          tr: 'Yatsı farzından sonra kılınan 2 rekat müekked sünnettir.',
          en: '2 rakats confirmed Sunnah after Isha Fard.',
          ar: 'ركعتان سنة مؤكدة بعد فرض العشاء.',
          ru: '2 ракаата подтверждённой сунны после фарда Иша.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْعِشَاءِ الْبَعْدِيَّةَ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için bugünkü Yatsı namazının son sünnetini kılmaya.',
          en: 'I intend to pray the 2 rakats Final Sunnah of Isha for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة العشاء البعدية.',
          ru: 'Я намереваюсь совершить 2 ракаата заключительной сунны ночного намаза ради Аллаха.',
        },
      },
      {
        id: 'vitir-vacip',
        label: { tr: '3 Rekat Vitir (Vacip)', en: '3 Rakats Witr (Wajib)', ar: '٣ ركعات الوتر (واجب)', ru: '3 ракаата Витр (Ваджиб)' },
        rakats: 3,
        ruling: 'vacip',
        kind: 'vitir_3',
        summary: {
          tr: 'Yatsıdan sonra kılınan 3 rekat vacip namazdır. Her rekatta Fatiha + Zammi Sure okunur; 3. rekatta sure sonrası tekbir alınıp Kunut Duaları okunur.',
          en: '3 rakats Wajib after Isha. All 3 rakats include Fatiha + Surah; in Rakat 3 before Ruku, raise hands for Takbir and recite Dua al-Qunut.',
          ar: 'ثلاث ركعات واجبة: تُقرأ الفاتحة وسورة في جميع الركعات، وفي الثالثة بعد القراءة يُكبَّر ويُقرأ دعاء القنوت قبل الركوع.',
          ru: '3 ракаата Ваджиб. Во всех трёх ракаатах читается Фатиха и сура; в 3-м ракаате после суры произносится такбир и читается дуа Кунут.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى صَلَاةَ الْوِتْرِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Vitir namazını kılmaya.',
          en: 'I intend to pray the 3 rakats Witr prayer for Allah.',
          ar: 'نويت أن أصلي لله تعالى صلاة الوتر.',
          ru: 'Я намереваюсь совершить 3 ракаата намаза Витр ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'cuma',
    name: { tr: 'Cuma Namazı', en: 'Jumuah (Friday) Prayer', ar: 'صلاة الجمعة', ru: 'Пятничный намаз (Джума)' },
    timeHint: { tr: 'Cuma günü öğle vaktinde', en: 'Fridays at Dhuhr time with Khutbah', ar: 'يوم الجمعة وقت الظهر مع الخطبة', ru: 'В пятницу во время полуденного намаза' },
    totalRakatsLabel: { tr: '10 Rekat (4 İlk Sünnet + 2 Farz + 4 Son Sünnet)', en: '10 Rakats (4 Sunnah + 2 Fard + 4 Sunnah)', ar: '١٠ ركعات (٤ قبلية + ٢ فرض + ٤ بعدية)', ru: '10 ракаатов (4 Сунна + 2 Фард + 4 Сунна)' },
    units: [
      {
        id: 'cuma-ilk-sunnet',
        label: { tr: '4 Rekat İlk Sünnet', en: '4 Rakats First Sunnah', ar: '٤ ركعات السنة القبلية', ru: '4 ракаата первая Сунна' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_muekked_4',
        summary: {
          tr: 'Hutbeden önce kılınan 4 rekat müekked sünnettir. Öğle ilk sünneti gibi kılınır.',
          en: '4 rakats Sunnah performed before the Friday Khutbah.',
          ar: 'أربع ركعات قبل الخطبة، تُصلى كسنة الظهر القبلية.',
          ru: '4 ракаата сунны перед пятничной хутбой.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْجُمُعَةِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Cuma namazının ilk sünnetini kılmaya.',
          en: 'I intend to pray the 4 rakats First Sunnah of Jumuah for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة الجمعة القبلية.',
          ru: 'Я намереваюсь совершить 4 ракаата первой сунны пятничного намаза ради Аллаха.',
        },
      },
      {
        id: 'cuma-farz',
        label: { tr: '2 Rekat Farz (Cemaatle)', en: '2 Rakats Fard (Congregation)', ar: 'ركعتان فرض الجمعة (جماعة)', ru: '2 ракаата Фард (в джамаате)' },
        rakats: 2,
        ruling: 'farz',
        kind: 'standard_farz_2',
        summary: {
          tr: 'Hutbeden sonra imamın arkasında cemaatle 2 rekat kılınır. İmam açıktan okurken cemaat yalnızca Sübhaneke okur ve susup dinler.',
          en: '2 rakats Fard prayed in congregation after the Khutbah. Follow the Imam silently after Subhanaka.',
          ar: 'ركعتان فرضاً جماعة بعد الخطبة؛ يُنصت المأموم لقراءة الإمام الجهرية.',
          ru: '2 ракаата фарда совершаются коллективно за имамом после хутбы.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى فَرْضَ صَلَاةِ الْجُمُعَةِ اقْتَدَيْتُ بِهٰذَا الْإِمَامِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Cuma namazının farzını kılmaya, uydum hazır olan imama.',
          en: 'I intend to pray the 2 rakats Fard of Jumuah following this Imam.',
          ar: 'نويت أن أصلي لله تعالى فرض صلاة الجمعة مقتدياً بهذا الإمام.',
          ru: 'Я намереваюсь совершить 2 ракаата фарда пятничного намаза, следуя за этим имамом.',
        },
      },
      {
        id: 'cuma-son-sunnet',
        label: { tr: '4 Rekat Son Sünnet', en: '4 Rakats Final Sunnah', ar: '٤ ركعات السنة البعدية', ru: '4 ракаата заключительная Сунна' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_muekked_4',
        summary: {
          tr: 'Cuma farzından sonra kılınan 4 rekat müekked sünnettir.',
          en: '4 rakats confirmed Sunnah after Jumuah Fard.',
          ar: 'أربع ركعات سنة مؤكدة بعد فرض الجمعة.',
          ru: '4 ракаата сунны после фарда пятничного намаза.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى سُنَّةَ صَلَاةِ الْجُمُعَةِ الْبَعْدِيَّةَ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Cuma namazının son sünnetini kılmaya.',
          en: 'I intend to pray the 4 rakats Final Sunnah of Jumuah for Allah.',
          ar: 'نويت أن أصلي لله تعالى سنة الجمعة البعدية.',
          ru: 'Я намереваюсь совершить 4 ракаата заключительной сунны пятничного намаза ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'bayram',
    name: { tr: 'Bayram Namazı', en: 'Eid Prayer', ar: 'صلاة العيدين', ru: 'Праздничный намаз (Ид)' },
    timeHint: { tr: 'Ramazan & Kurban Bayramı sabahı (İşrak sonrası)', en: 'Eid morning after sunrise (Ishraq)', ar: 'صباح يوم العيد بعد شروق الشمس', ru: 'Утром в день праздника Ид после восхода' },
    totalRakatsLabel: { tr: '2 Rekat Vacip (Ek Tekbirli)', en: '2 Rakats Wajib (With Extra Takbirs)', ar: 'ركعتان واجبتان (مع التكبيرات الزوائد)', ru: '2 ракаата Ваджиб (с доп. такбирами)' },
    units: [
      {
        id: 'bayram-2',
        label: { tr: '2 Rekat Bayram Namazı', en: '2 Rakats Eid Prayer', ar: 'ركعتان صلاة العيد', ru: '2 ракаата Праздничный намаз' },
        rakats: 2,
        ruling: 'vacip',
        kind: 'bayram_2',
        summary: {
          tr: '1. rekatta Sübhaneke sonrası 3 ek tekbir alınır (ilk 2’de eller yana salınır, 3.’de bağlanır). 2. rekatta rükûdan önce 3 ek tekbir alınır, 4. tekbirle rükûya gidilir.',
          en: 'Rakat 1 has 3 extra takbirs after Subhanaka (hands drop at sides for 1st & 2nd, fold on 3rd). Rakat 2 has 3 extra takbirs after Quran recitation before Ruku.',
          ar: 'في الركعة الأولى ٣ تكبيرات زوائد بعد الاستفتاح، وفي الثانية ٣ تكبيرات زوائد بعد القراءة قبل الركوع.',
          ru: 'В 1-м ракаате 3 доп. такбира после Субханака; во 2-м ракаате 3 доп. такбира после чтения сур перед поясным поклоном.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى صَلَاةَ الْعِيدِ اقْتَدَيْتُ بِهٰذَا الْإِمَامِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Ramazan / Kurban Bayramı namazını kılmaya, uydum imama.',
          en: 'I intend to pray the 2 rakats Eid prayer for Allah, following the Imam.',
          ar: 'نويت أن أصلي لله تعالى صلاة العيد مقتدياً بهذا الإمام.',
          ru: 'Я намереваюсь совершить праздничный намаз Ид ради Аллаха, следуя за имамом.',
        },
      },
    ],
  },
  {
    id: 'teravih',
    name: { tr: 'Teravih Namazı', en: 'Tarawih Prayer', ar: 'صلاة التراويح', ru: 'Намаз Таравих' },
    timeHint: { tr: 'Ramazan geceleri Yatsı ile Vitir arası', en: 'Ramadan nights between Isha and Witr', ar: 'ليالي رمضان بين العشاء والوتر', ru: 'В ночи Рамадана между Иша и Витром' },
    totalRakatsLabel: { tr: '20 Rekat (2 veya 4 rekatlık selamlarla)', en: '20 Rakats (In sets of 2 or 4)', ar: '٢٠ ركعة (تُصلى مثنى مثنى أو أربعاً)', ru: '20 ракаатов (по 2 или 4 ракаата)' },
    units: [
      {
        id: 'teravih-2',
        label: { tr: '2 Rekat Bölümlerle Kılınışı', en: '2-Rakat Sets', ar: 'مثنى مثنى (ركعتان)', ru: 'По 2 ракаата' },
        rakats: 2,
        ruling: 'sunnet',
        kind: 'standard_sunnet_2',
        summary: {
          tr: 'Teravih namazı Ramazan’a özel 20 rekat müekked sünnettir. Her 2 rekatta bir selam verilerek 10 defa kılınır (4 rekatta bir de kılınabilir). Her 4 rekatta kısa istirahat ve salavat yapılır.',
          en: '20 rakats Sunnah in Ramadan, typically prayed in 10 sets of 2 rakats (or 5 sets of 4) with brief rest and Salawat after every 4 rakats.',
          ar: 'عشرون ركعة في ليالي رمضان، تُصلى ركعتين ركعتين عشر مرات أو أربعاً أربعاً خمس مرات.',
          ru: '20 ракаатов в ночи Рамадана, совершается по 2 ракаата 10 раз (или по 4 ракаата 5 раз) с небольшим отдыхом после каждых 4 ракаатов.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى صَلَاةَ التَّرَاوِيحِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için Teravih namazını kılmaya.',
          en: 'I intend to pray the Tarawih prayer for Allah.',
          ar: 'نويت أن أصلي لله تعالى صلاة التراويح.',
          ru: 'Я намереваюсь совершить намаз Таравих ради Аллаха.',
        },
      },
      {
        id: 'teravih-4',
        label: { tr: '4 Rekat Bölümlerle Kılınışı', en: '4-Rakat Sets', ar: 'أربعاً أربعاً (٤ ركعات)', ru: 'По 4 ракаата' },
        rakats: 4,
        ruling: 'sunnet',
        kind: 'sunnet_gayri_4',
        summary: {
          tr: '4 rekatlık setler halinde kılındığında İkindi sünneti gibi 1. oturuşta Salli-Bârik, 3. rekat başında Sübhaneke okunur.',
          en: 'When prayed in 4-rakat sets, follow the 4-rakat Sunnah structure (Salli-Barik in 1st sitting, Subhanaka at start of 3rd rakat).',
          ar: 'إذا صُليت أربعاً أربعاً فتُصلى كسنة العصر القبلية.',
          ru: 'При совершении по 4 ракаата выполняется так же, как 4-ракаатная сунна.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى صَلَاةَ التَّرَاوِيحِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için 4 rekat Teravih namazını kılmaya.',
          en: 'I intend to pray 4 rakats of Tarawih prayer for Allah.',
          ar: 'نويت أن أصلي لله تعالى أربع ركعات من التراويح.',
          ru: 'Я намереваюсь совершить 4 ракаата намаза Таравих ради Аллаха.',
        },
      },
    ],
  },
  {
    id: 'cenaze',
    name: { tr: 'Cenaze Namazı', en: 'Janazah (Funeral) Prayer', ar: 'صلاة الجنازة', ru: 'Погребальный намаз (Джаназа)' },
    timeHint: { tr: 'Rükû ve secdesiz · Farz-ı Kifâye', en: 'Standing only (No Ruku / Sujud) · Fard Kifayah', ar: 'أربع تكبيرات بلا ركوع ولا سجود (فرض كفاية)', ru: 'Стоя, без поясных и земных поклонов (Фард-кифая)' },
    totalRakatsLabel: { tr: '4 Tekbir · Ayakta Dua', en: '4 Takbirs · Standing Supplication', ar: '٤ تكبيرات · قيام ودعاء', ru: '4 такбира · Молитва стоя' },
    units: [
      {
        id: 'cenaze-4',
        label: { tr: '4 Tekbirli Kılınışı', en: '4-Takbir Structure', ar: 'صفة صلاة الجنازة (٤ تكبيرات)', ru: 'Порядок с 4 такбирами' },
        rakats: 1,
        ruling: 'farz',
        kind: 'cenaze_4',
        summary: {
          tr: 'Cenaze namazında rükû ve secde yoktur. Sadece 1. tekbirde eller kaldırılır; sonraki 3 tekbirde eller kaldırılmadan baş veya sesle tekbir getirilir.',
          en: 'No Ruku or Sujud. Hands are raised only on the 1st Takbir; remain standing with hands folded through all 4 Takbirs, then give Salam.',
          ar: 'لا ركوع فيها ولا سجود؛ تُرفع اليدان في التكبيرة الأولى فقط، ثم يُقرأ الثناء، فالصلاة على النبي، فالدعاء للميت، ثم السلام.',
          ru: 'В Джаназа-намазе нет руку и саджда. Руки поднимаются только на 1-м такбире; затем читаются Субханака, Салават, дуа за усопшего и салам.',
        },
        intentionAr: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالٰى صَلَاةَ الْجِنَازَةِ وَالدُّعَاءَ لِهٰذَا الْمَيِّتِ',
        intentionTr: {
          tr: 'Niyet ettim Allah rızası için namaza, meyyit için duaya, uydum hazır olan imama.',
          en: 'I intend to perform Janazah prayer for Allah and supplicate for the deceased, following the Imam.',
          ar: 'نويت أن أصلي لله تعالى صلاة الجنازة والدعاء لهذا الميت مقتدياً بالإمام.',
          ru: 'Я намереваюсь совершить намаз Джаназа ради Аллаха с мольбой за усопшего, следуя за имамом.',
        },
      },
    ],
  },
];

// ============================================================================
// STEP BUILDER FOR EVERY PRAYER & UNIT
// ============================================================================

export function buildPrayerSteps(unit: PrayerUnit, gender: GuideGender): PrayerStep[] {
  const steps: PrayerStep[] = [];
  const isFemale = gender === 'female';
  let seq = 0;
  const nextId = (tag: string) => `step-${++seq}-${tag}`;

  // Special case: Cenaze (4 Takbirs, standing)
  if (unit.kind === 'cenaze_4') {
    steps.push({
      id: nextId('cenaze-niyet'),
      rakat: 0,
      posture: 'niyet',
      ruling: 'farz',
      title: {
        tr: 'Kıbleye Yöneliş ve Niyet',
        en: 'Facing Qibla & Intention (Niyyah)',
        ar: 'استقبال القبلة والنية',
        ru: 'Обращение к Кибле и намерение (Ният)',
      },
      actionMale: {
        tr: 'Cenazenin göğüs hizasında Kıbleye dönerek ayakta durun ve niyet edin.',
        en: 'Stand facing the Qibla aligned with the chest of the deceased and make your intention.',
        ar: 'قف مستقبلاً القبلة وانوِ صلاة الجنازة والدعاء للميت.',
        ru: 'Встаньте лицом к Кибле напротив усопшего и сделайте намерение в сердце.',
      },
      actionFemale: {
        tr: 'Cenaze namazı kılınan alanda Kıbleye dönerek niyet edin.',
        en: 'Stand facing the Qibla in the prayer row and make your intention.',
        ar: 'قفي مستقبلةً القبلة وانوي صلاة الجنازة والدعاء للميت.',
        ru: 'Встаньте лицом к Кибле в женском ряду и сделайте намерение.',
      },
      arabic: unit.intentionAr,
      meaning: unit.intentionTr,
    });

    steps.push({
      id: nextId('cenaze-t1'),
      rakat: 1,
      posture: 'tekbir',
      ruling: 'farz',
      title: {
        tr: '1. Tekbir (İftitah Tekbiri)',
        en: '1st Takbir (Opening)',
        ar: 'التكبيرة الأولى',
        ru: '1-й такбир (вступительный)',
      },
      actionMale: {
        tr: 'Ellerinizi kulak yumuşağı hizasına kaldırıp “Allâhu Ekber” diyerek göbek altında bağlayın.',
        en: 'Raise hands to earlobes saying “Allahu Akbar”, then fold right hand over left below the navel.',
        ar: 'ارفع يديك إلى شحمتي الأذنين قائلاً «الله أكبر» ثم اعقد يديك تحت السرة.',
        ru: 'Поднимите руки до мочек ушей со словами «Аллаху Акбар» и сложите их ниже пупка.',
      },
      actionFemale: {
        tr: 'Ellerinizi omuz hizasına kaldırıp “Allâhu Ekber” diyerek göğüs üstüne bağlayın.',
        en: 'Raise hands to shoulder level saying “Allahu Akbar”, then place right hand over left on the chest.',
        ar: 'ارفعي يديك حذو المنكبين قائلةً «الله أكبر» ثم ضعي اليمنى على اليسرى على الصدر.',
        ru: 'Поднимите руки до уровня плеч со словами «Аллаху Акбар» и сложите их на груди.',
      },
      arabic: 'اللّٰهُ أَكْبَرُ',
      transliteration: 'Allâhu Ekber',
      meaning: { tr: 'Allah en büyüktür.', en: 'Allah is the Greatest.', ar: 'الله أكبر.', ru: 'Аллах Велик.' },
    });

    steps.push({
      id: nextId('cenaze-subhaneke'),
      rakat: 1,
      posture: 'cenaze_kiyam',
      ruling: 'sunnet',
      title: {
        tr: 'Sübhaneke (Ve Celle Senâük ile)',
        en: 'Recite Subhanaka (with Wa Jalla Thana-uk)',
        ar: 'قراءة دعاء الاستفتاح (مع وجل ثناؤك)',
        ru: 'Чтение Субханака (с «Ва джалля санаук»)',
      },
      actionMale: {
        tr: 'Kıyamda eller bağlıyken içten Sübhaneke duasını “ve celle senâük” ilavesiyle okuyun.',
        en: 'While standing, silently recite Subhanaka including “wa jalla thana-uk”.',
        ar: 'اقرأ دعاء الاستفتاح سراً مع زيادة «وجل ثناؤك».',
        ru: 'Стоя со сложенными руками, про себя прочитайте Субханака с добавлением «ва джалля санаук».',
      },
      actionFemale: {
        tr: 'Eller göğüs üstünde bağlıyken Sübhaneke duasını “ve celle senâük” ilavesiyle okuyun.',
        en: 'While standing with hands on chest, silently recite Subhanaka including “wa jalla thana-uk”.',
        ar: 'اقرئي دعاء الاستفتاح سراً مع زيادة «وجل ثناؤك».',
        ru: 'Стоя со сложенными руками, про себя прочитайте Субханака с добавлением «ва джалля санаук».',
      },
      arabic: SUBHANEKE.arabicWithJelle,
      transliteration: SUBHANEKE.translitJelle,
      meaning: SUBHANEKE.meaning,
    });

    steps.push({
      id: nextId('cenaze-t2'),
      rakat: 1,
      posture: 'cenaze_kiyam',
      ruling: 'farz',
      title: {
        tr: '2. Tekbir ve Salli-Bârik Duaları',
        en: '2nd Takbir & Salawat (Salli-Barik)',
        ar: 'التكبيرة الثانية والصلاة الإبراهيمية',
        ru: '2-й такбир и чтение Салавата',
      },
      actionMale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyip Allâhümme Salli ve Allâhümme Bârik dualarını okuyun.',
        en: 'Say “Allahu Akbar” without raising hands, then recite Salli & Barik silently.',
        ar: 'كبّر دون رفع اليدين ثم اقرأ الصلاة الإبراهيمية سراً.',
        ru: 'Произнесите «Аллаху Акбар», не поднимая рук, затем прочитайте Салават.',
      },
      actionFemale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyip Allâhümme Salli ve Allâhümme Bârik dualarını okuyun.',
        en: 'Say “Allahu Akbar” without raising hands, then recite Salli & Barik silently.',
        ar: 'كبّري دون رفع اليدين ثم اقرئي الصلاة الإبراهيمية سراً.',
        ru: 'Произнесите «Аллаху Акбар», не поднимая рук, затем прочитайте Салават.',
      },
      arabic: SALLI_BARIK.arabic,
      transliteration: SALLI_BARIK.translit,
      meaning: SALLI_BARIK.meaning,
    });

    steps.push({
      id: nextId('cenaze-t3'),
      rakat: 1,
      posture: 'cenaze_kiyam',
      ruling: 'farz',
      title: {
        tr: '3. Tekbir ve Cenaze Duası',
        en: '3rd Takbir & Funeral Supplication',
        ar: 'التكبيرة الثالثة والدعاء للميت',
        ru: '3-й такбир и дуа за усопшего',
      },
      actionMale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyip cenaze duasını okuyun (bilmeyenler Rabbenâ Âtinâ veya Fatiha niyetiyle dua okuyabilir).',
        en: 'Say “Allahu Akbar” without raising hands and recite the funeral dua for forgiveness.',
        ar: 'كبّر دون رفع اليدين وادعُ للميت بالمغفرة والرحمة.',
        ru: 'Произнесите «Аллаху Акбар» без поднятия рук и прочитайте молитву о прощении усопшего.',
      },
      actionFemale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyip cenaze duasını içten okuyun.',
        en: 'Say “Allahu Akbar” without raising hands and recite the funeral dua silently.',
        ar: 'كبّري دون رفع اليدين وادعي للميت بالمغفرة والرحمة.',
        ru: 'Произнесите «Аллаху Акбар» без поднятия рук и прочитайте молитву о прощении усопшего.',
      },
      arabic:
        'اللّٰهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَأُنْثَانَا',
      transliteration:
        'Allâhümmağfir li hayyinâ ve meyyitinâ ve şâhidinâ ve ğâibinâ ve sağîrinâ ve kebîrinâ ve zekerinâ ve ünsânâ.',
      meaning: {
        tr: 'Allah’ım! Dirimizi, ölümüzü, burada olanımızı, olmayanımızı, küçüğümüzü, büyüğümüzü, erkeğimizi ve kadınımızı bağışla.',
        en: 'O Allah, forgive our living and our dead, those present and absent, our young and old, our males and females.',
        ar: 'اللهم اغفر لحينا وميتنا وشاهدنا وغائبنا وصغيرنا وكبيرنا وذكرنا وأنثانا.',
        ru: 'О Аллах, прости нашим живым и усопшим, присутствующим и отсутствующим, молодым и старым, мужчинам и женщинам.',
      },
    });

    steps.push({
      id: nextId('cenaze-t4'),
      rakat: 1,
      posture: 'cenaze_kiyam',
      ruling: 'farz',
      title: {
        tr: '4. Tekbir',
        en: '4th Takbir',
        ar: 'التكبيرة الرابعة',
        ru: '4-й такбир',
      },
      actionMale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyin ve kısa bir duraksamanın ardından selam verin.',
        en: 'Say “Allahu Akbar” without raising hands, pause briefly, and prepare to conclude with Salam.',
        ar: 'كبّر دون رفع اليدين ثم استعد للسلام.',
        ru: 'Произнесите «Аллаху Акбар», не поднимая рук, и приготовьтесь к саламу.',
      },
      actionFemale: {
        tr: 'Elleri kaldırmadan “Allâhu Ekber” deyin ve selam verin.',
        en: 'Say “Allahu Akbar” without raising hands, then conclude with Salam.',
        ar: 'كبّري دون رفع اليدين ثم سلمي.',
        ru: 'Произнесите «Аллаху Акбар», не поднимая рук, и дайте салам.',
      },
      arabic: 'اللّٰهُ أَكْبَرُ',
      transliteration: 'Allâhu Ekber',
      meaning: { tr: 'Allah en büyüktür.', en: 'Allah is the Greatest.', ar: 'الله أكبر.', ru: 'Аллах Велик.' },
    });

    steps.push(...buildSelamSteps(99, nextId));
    return steps;
  }

  // Standard & Special Rakat Prayers
  // Step 0: Niyet
  steps.push({
    id: nextId('niyet'),
    rakat: 0,
    posture: 'niyet',
    ruling: 'farz',
    title: {
      tr: 'Kıbleye Yöneliş ve Niyet',
      en: 'Facing Qibla & Intention (Niyyah)',
      ar: 'استقبال القبلة والنية',
      ru: 'Обращение к Кибле и намерение (Ният)',
    },
    actionMale: {
      tr: 'Ayaklar arası yaklaşık dört parmak açıklıkta, parmak uçları Kıbleye dönük olarak dik durun. Kalben (veya hafifçe dil ile) namazın adını belirterek niyet edin.',
      en: 'Stand upright facing the Qibla with feet about four fingers apart. Form the intention in your heart for this prayer.',
      ar: 'قف مستقبلاً القبلة باعتدال مع تفريج القدمين قليلاً، وانوِ الصلاة بقلبك.',
      ru: 'Встаньте прямо лицом к Кибле, расставив стопы примерно на ширину четырёх пальцев, и утвердите намерение в сердце.',
    },
    actionFemale: {
      tr: 'Ayaklar birbirine yakın, parmak uçları Kıbleye dönük olarak edeple dik durun ve kılacağınız namaza niyet edin.',
      en: 'Stand upright facing the Qibla with feet close together and form the intention in your heart for this prayer.',
      ar: 'قفي مستقبلةً القبلة مع ضم القدمين، وانوي الصلاة بقلبك.',
      ru: 'Встаньте прямо лицом к Кибле, держа стопы ближе друг к другу, и сделайте намерение.',
    },
    arabic: unit.intentionAr,
    meaning: unit.intentionTr,
  });

  // Step 0b: İftitah Tekbiri
  steps.push({
    id: nextId('iftitah'),
    rakat: 1,
    posture: 'tekbir',
    ruling: 'farz',
    title: {
      tr: 'İftitah Tekbiri (Allâhu Ekber)',
      en: 'Opening Takbir (Takbiratul Ihram)',
      ar: 'تكبيرة الإحرام',
      ru: 'Вступительный такбир (Такбиратуль-ихрам)',
    },
    actionMale: {
      tr: 'Avuç içleri Kıbleye dönük, başparmaklar kulak yumuşağına değecek şekilde elleri kaldırıp “Allâhu Ekber” deyin ve elleri göbek altına bağlayın.',
      en: 'Raise open palms facing Qibla until thumbs touch the earlobes, say “Allahu Akbar”, then fold hands below the navel.',
      ar: 'ارفع يديك بحذو الأذنين والكفان للقبلة قائلاً «الله أكبر»، ثم اعقدهما تحت السرة.',
      ru: 'Поднимите ладони к Кибле так, чтобы большие пальцы коснулись мочек ушей, скажите «Аллаху Акбар» и сложите руки ниже пупка.',
    },
    actionFemale: {
      tr: 'Avuç içleri Kıbleye dönük, parmaklar omuz hizasında olacak şekilde elleri kaldırıp “Allâhu Ekber” deyin ve elleri göğüs üstüne koyun.',
      en: 'Raise hands to shoulder height with palms facing Qibla, say “Allahu Akbar”, then fold right hand over left on the chest.',
      ar: 'ارفعي يديك حذو المنكبين قائلةً «الله أكبر»، ثم ضعي اليمنى على اليسرى فوق الصدر.',
      ru: 'Поднимите руки до уровня плеч ладонями к Кибле, скажите «Аллаху Акбар» и сложите их на груди.',
    },
    arabic: 'اللّٰهُ أَكْبَرُ',
    transliteration: 'Allâhu Ekber',
    meaning: {
      tr: 'Allah en büyüktür. (Bu tekbirle namaza girilmiş olur.)',
      en: 'Allah is the Greatest. (This formally enters you into prayer.)',
      ar: 'الله أكبر.',
      ru: 'Аллах Велик. (Этим такбиром начинается намаз.)',
    },
  });

  for (let r = 1; r <= unit.rakats; r++) {
    const isFirstRakat = r === 1;
    const isLastRakat = r === unit.rakats;
    const zammi = SHORT_ZAMMI_SURAHS[(r - 1) % SHORT_ZAMMI_SURAHS.length];

    const needsSubhaneke =
      isFirstRakat || (unit.kind === 'sunnet_gayri_4' && r === 3);

    const needsZammiSure =
      r <= 2 ||
      unit.kind === 'sunnet_muekked_4' ||
      unit.kind === 'sunnet_gayri_4' ||
      unit.kind === 'vitir_3';

    if (!isFirstRakat) {
      steps.push({
        id: nextId(`r${r}-stand`),
        rakat: r,
        posture: 'kiyam',
        ruling: 'farz',
        title: {
          tr: `${r}. Rekata Kalkış (Kıyam)`,
          en: `Rise to Rakat ${r} (Qiyam)`,
          ar: `القيام للركعة ${r}`,
          ru: `Подъём на ${r}-й ракаат (Кыям)`,
        },
        actionMale: {
          tr: '2. secdeden “Allâhu Ekber” diyerek ayağa kalkın, sağ eli sol elin üzerine koyarak göbek altında bağlayın.',
          en: 'Stand up from the second prostration saying “Allahu Akbar” and fold hands below the navel.',
          ar: 'قم من السجدة الثانية قائلاً «الله أكبر» واعقد يديك تحت السرة.',
          ru: 'Поднимитесь со второго земного поклона со словами «Аллаху Акбар» и сложите руки ниже пупка.',
        },
        actionFemale: {
          tr: '2. secdeden “Allâhu Ekber” diyerek ayağa kalkın ve elleri göğüs üstünde bağlayın.',
          en: 'Stand up from the second prostration saying “Allahu Akbar” and fold hands on the chest.',
          ar: 'قومي من السجدة الثانية قائلةً «الله أكبر» وضعي يديك على الصدر.',
          ru: 'Поднимитесь со второго земного поклона со словами «Аллаху Акбар» и сложите руки на груди.',
        },
        arabic: 'اللّٰهُ أَكْبَرُ',
        transliteration: 'Allâhu Ekber',
        meaning: { tr: 'Allah en büyüktür.', en: 'Allah is the Greatest.', ar: 'الله أكبر.', ru: 'Аллах Велик.' },
      });
    }

    if (needsSubhaneke) {
      steps.push({
        id: nextId(`r${r}-subhaneke`),
        rakat: r,
        posture: 'kiyam',
        ruling: 'sunnet',
        title: {
          tr: `${r}. Rekat · Sübhaneke Duası`,
          en: `Rakat ${r} · Subhanaka Opening Supplication`,
          ar: `الركعة ${r} · دعاء الاستفتاح`,
          ru: `Ракаат ${r} · Молитва Субханака`,
        },
        actionMale: {
          tr: 'Gözler secde yerine bakarken, sağ elin baş ve serçe parmağı sol bileği kavrayarak göbek altında bağlı halde Sübhaneke okuyun.',
          en: 'Keep eyes fixed on the prostration spot with hands folded below the navel and recite Subhanaka silently.',
          ar: 'انظر إلى موضع السجود واقرأ دعاء الاستفتاح سراً.',
          ru: 'Смотрите на место земного поклона и прочитайте про себя Субханака.',
        },
        actionFemale: {
          tr: 'Gözler secde yerine bakarken, sağ el sol elin üzerinde göğüs üstünde durur halde Sübhaneke okuyun.',
          en: 'Keep eyes fixed on the prostration spot with hands on the chest and recite Subhanaka silently.',
          ar: 'انظري إلى موضع السجود واقرئي دعاء الاستفتاح سراً.',
          ru: 'Смотрите на место земного поклона и прочитайте про себя Субханака.',
        },
        arabic: SUBHANEKE.arabic,
        transliteration: SUBHANEKE.translit,
        meaning: SUBHANEKE.meaning,
      });
    }

    // Bayram 1st Rakat extra 3 takbirs after Subhaneke
    if (unit.kind === 'bayram_2' && r === 1) {
      steps.push({
        id: nextId('bayram-r1-ek'),
        rakat: 1,
        posture: 'tekbir',
        ruling: 'vacip',
        title: {
          tr: '1. Rekat · 3 Bayram Ek Tekbiri',
          en: 'Rakat 1 · 3 Extra Eid Takbirs',
          ar: 'الركعة ١ · ٣ تكبيرات زوائد',
          ru: 'Ракаат 1 · 3 дополнительных праздничных такбира',
        },
        actionMale: {
          tr: '1. ve 2. tekbirde elleri kulaklara kaldırıp yanlara salın; 3. tekbirde kulaklara kaldırıp göbek altında bağlayın.',
          en: 'Raise hands for 1st and 2nd takbirs and leave them at sides; on the 3rd takbir, fold hands below navel.',
          ar: 'ارفع يديك في التكبيرتين الأولى والثانية وأرسلهما، وفي الثالثة اعقدهما تحت السرة.',
          ru: 'На 1-м и 2-м такбире опустите руки по швам, а на 3-м — сложите их ниже пупка.',
        },
        actionFemale: {
          tr: '1. ve 2. tekbirde elleri omuz hizasına kaldırıp yanlara salın; 3. tekbirde göğüs üstüne bağlayın.',
          en: 'Raise hands to shoulders for 1st & 2nd takbirs and drop at sides; fold on chest on the 3rd.',
          ar: 'ارفعي يديك في الأولى والثانية وأرسليهما، وفي الثالثة ضعيهما على الصدر.',
          ru: 'На 1-м и 2-м такбире опустите руки, а на 3-м — сложите на груди.',
        },
        arabic: 'اللّٰهُ أَكْبَرُ × ٣',
        transliteration: 'Allâhu Ekber (3 kez / 3 times)',
        meaning: {
          tr: 'Her tekbir arasında bir Sübhanallah diyecek kadar beklenir.',
          en: 'Pause briefly between each takbir.',
          ar: 'يُؤتى بثلاث تكبيرات مع سكتة لطيفة بين كل تكبيرتين.',
          ru: 'Между такбирами делается короткая пауза.',
        },
      });
    }

    // Euzu-Besmele (only Rakat 1 or Rakat 3 of gayri muekked, otherwise Besmele)
    if (isFirstRakat || (unit.kind === 'sunnet_gayri_4' && r === 3)) {
      steps.push({
        id: nextId(`r${r}-euzu`),
        rakat: r,
        posture: 'kiyam',
        ruling: 'sunnet',
        title: {
          tr: `${r}. Rekat · Eûzü Besmele`,
          en: `Rakat ${r} · Ta'awwudh & Basmala`,
          ar: `الركعة ${r} · الاستعاذة والبسملة`,
          ru: `Ракаат ${r} · Тааввуз и Басмала`,
        },
        actionMale: {
          tr: 'Fatiha’ya başlamadan önce içten Eûzü-Besmele çekin.',
          en: 'Silently recite A’udhu billahi and Bismillah before Al-Fatiha.',
          ar: 'اقرأ الاستعاذة والبسملة سراً قبل الفاتحة.',
          ru: 'Про себя прочитайте А’узу биллах и Бисмиллях перед Аль-Фатихой.',
        },
        actionFemale: {
          tr: 'Fatiha’ya başlamadan önce içten Eûzü-Besmele çekin.',
          en: 'Silently recite A’udhu billahi and Bismillah before Al-Fatiha.',
          ar: 'اقرئي الاستعاذة والبسملة سراً قبل الفاتحة.',
          ru: 'Про себя прочитайте А’узу биллах и Бисмиллях перед Аль-Фатихой.',
        },
        arabic: EUZU_BESMELE.arabic,
        transliteration: EUZU_BESMELE.translit,
        meaning: EUZU_BESMELE.meaning,
      });
    }

    // Fatiha (Every Rakat)
    steps.push({
      id: nextId(`r${r}-fatiha`),
      rakat: r,
      posture: 'kiyam',
      ruling: 'vacip',
      title: {
        tr: `${r}. Rekat · Fatiha Suresi`,
        en: `Rakat ${r} · Surah Al-Fatiha`,
        ar: `الركعة ${r} · سورة الفاتحة`,
        ru: `Ракаат ${r} · Сура Аль-Фатиха`,
      },
      actionMale: {
        tr: 'Besmele ile Fatiha Suresini okuyun; sonunda gizlice “Âmîn” deyin.',
        en: 'Recite Surah Al-Fatiha beginning with Bismillah, and quietly say “Ameen” at the end.',
        ar: 'اقرأ الفاتحة بتدبر، وقل «آمين» سراً في نهايتها.',
        ru: 'Прочитайте суру Аль-Фатиха и тихо скажите в конце «Амин».',
      },
      actionFemale: {
        tr: 'Fatiha Suresini sessizce okuyun; sonunda gizlice “Âmîn” deyin.',
        en: 'Recite Surah Al-Fatiha quietly, ending with a silent “Ameen”.',
        ar: 'اقرئي الفاتحة سراً، وقولي «آمين» خفية في نهايتها.',
        ru: 'Прочитайте суру Аль-Фатиха негромко, завершив тихим «Амин».',
      },
      arabic: FATIHA.arabic,
      transliteration: FATIHA.translit,
      meaning: FATIHA.meaning,
      audioSpec: { surah: 1, startAyah: 1, endAyah: 7 },
    });

    // Zammi Sure (when applicable)
    if (needsZammiSure) {
      steps.push({
        id: nextId(`r${r}-zammi`),
        rakat: r,
        posture: 'kiyam',
        ruling: 'vacip',
        title: {
          tr: `${r}. Rekat · Zamm-ı Sure (${zammi.name.tr})`,
          en: `Rakat ${r} · Additional Surah (${zammi.name.en})`,
          ar: `الركعة ${r} · ضم سورة (${zammi.name.ar})`,
          ru: `Ракаат ${r} · Дополнительная сура (${zammi.name.ru})`,
        },
        actionMale: {
          tr: 'Fatiha’nın ardından kısa bir sure veya en az 3 kısa ayet miktarı Kur’an okuyun.',
          en: 'Recite a short Surah (such as the example below) after Al-Fatiha.',
          ar: 'اقرأ سورة قصيرة أو ثلاث آيات قصار بعد الفاتحة.',
          ru: 'После Аль-Фатихи прочитайте короткую суру или не менее трёх коротких аятов.',
        },
        actionFemale: {
          tr: 'Fatiha’nın ardından kısa bir sure veya en az 3 kısa ayet miktarı Kur’an okuyun.',
          en: 'Recite a short Surah after Al-Fatiha.',
          ar: 'اقرئي سورة قصيرة بعد الفاتحة.',
          ru: 'После Аль-Фатихи прочитайте короткую суру.',
        },
        arabic: zammi.arabic,
        transliteration: zammi.translit,
        meaning: zammi.meaning,
        audioSpec: {
          surah: zammi.surah,
          startAyah: 1,
          endAyah: zammi.endAyah,
          includeBesmele: true,
        },
      });
    }

    // Bayram 2nd Rakat extra 3 takbirs before Ruku
    if (unit.kind === 'bayram_2' && r === 2) {
      steps.push({
        id: nextId('bayram-r2-ek'),
        rakat: 2,
        posture: 'tekbir',
        ruling: 'vacip',
        title: {
          tr: '2. Rekat · Rükû Öncesi 3 Ek Tekbir',
          en: 'Rakat 2 · 3 Extra Takbirs Before Ruku',
          ar: 'الركعة ٢ · ٣ تكبيرات زوائد قبل الركوع',
          ru: 'Ракаат 2 · 3 дополнительных такбира перед руку',
        },
        actionMale: {
          tr: 'Zammi sureden sonra 3 defa elleri kulaklara kaldırıp yanlara salarak tekbir alın; 4. tekbirde elleri kaldırmadan rükûya eğilin.',
          en: 'After recitation, raise hands 3 times for Takbir leaving them at sides, then say the 4th Takbir into Ruku.',
          ar: 'بعد القراءة ارفع يديك ٣ مرات وأرسلهما، ثم كبّر الرابعة للركوع.',
          ru: 'После чтения суры трижды поднимите руки с такбиром и опустите по швам, а на 4-м такбире перейдите в поясной поклон.',
        },
        actionFemale: {
          tr: 'Zammi sureden sonra 3 defa elleri omuz hizasına kaldırıp yanlara salarak tekbir alın; 4. tekbirle rükûya eğilin.',
          en: 'Raise hands to shoulders 3 times leaving them at sides, then move into Ruku on the 4th Takbir.',
          ar: 'ارفعي يديك ٣ مرات حذو المنكبين، ثم كبّري الرابعة للركوع.',
          ru: 'Трижды поднимите руки до уровня плеч, затем на 4-м такбире перейдите в руку.',
        },
        arabic: 'اللّٰهُ أَكْبَرُ × ٣ → اللّٰهُ أَكْبَرُ (لِلرُّكُوعِ)',
        transliteration: 'Allâhu Ekber (3 kez) → Allâhu Ekber (Rükûya)',
        meaning: {
          tr: '3 ek tekbirden sonra 4. tekbirle rükûya gidilir.',
          en: '3 extra takbirs followed by the 4th Takbir into Ruku.',
          ar: 'ثلاث تكبيرات زوائد ثم تكبيرة الركوع.',
          ru: 'Три дополнительных такбира, затем четвёртый такбир для поясного поклона.',
        },
      });
    }

    // Vitir 3rd Rakat Kunut Tekbiri & Duası
    if (unit.kind === 'vitir_3' && r === 3) {
      steps.push({
        id: nextId('vitir-kunut'),
        rakat: 3,
        posture: 'kunut',
        ruling: 'vacip',
        title: {
          tr: '3. Rekat · Kunut Tekbiri ve Kunut Duaları',
          en: 'Rakat 3 · Qunut Takbir & Dua al-Qunut',
          ar: 'الركعة ٣ · تكبير القنوت ودعاء القنوت',
          ru: 'Ракаат 3 · Такбир Кунут и дуа Аль-Кунут',
        },
        actionMale: {
          tr: 'Sure bitince “Allâhu Ekber” deyip elleri kulaklara kaldırıp tekrar göbek altında bağlayın ve Kunut Dualarını okuyun.',
          en: 'After the Surah, raise hands saying “Allahu Akbar”, refold below the navel, and recite Dua al-Qunut silently.',
          ar: 'بعد السورة كبّر رافعاً يديك ثم اعقدهما واقرأ دعاء القنوت سراً.',
          ru: 'После суры поднимите руки с такбиром «Аллаху Акбар», снова сложите ниже пупка и прочитайте дуа Кунут.',
        },
        actionFemale: {
          tr: 'Sure bitince “Allâhu Ekber” deyip elleri omuz hizasına kaldırıp göğüs üstüne bağlayın ve Kunut Dualarını okuyun.',
          en: 'After the Surah, raise hands to shoulders saying “Allahu Akbar”, refold on chest, and recite Dua al-Qunut.',
          ar: 'بعد السورة كبّري رافعةً يديك ثم ضعيهما على الصدر واقرئي دعاء القنوت.',
          ru: 'После суры поднимите руки до плеч с такбиром «Аллаху Акбар», сложите на груди и прочитайте дуа Кунут.',
        },
        arabic: KUNUT.arabic,
        transliteration: KUNUT.translit,
        meaning: KUNUT.meaning,
      });
    }

    // Ruku
    steps.push({
      id: nextId(`r${r}-ruku`),
      rakat: r,
      posture: 'ruku',
      ruling: 'farz',
      title: {
        tr: `${r}. Rekat · Rükû`,
        en: `Rakat ${r} · Ruku (Bowing)`,
        ar: `الركعة ${r} · الركوع`,
        ru: `Ракаат ${r} · Руку (Поясной поклон)`,
      },
      actionMale: {
        tr: '“Allâhu Ekber” diyerek eğilin. Parmaklar açık olarak diz kapaklarını kavrayın; sırt ve baş dümdüz olsun. 3 kez “Sübhâne Rabbiye’l-Azîm” deyin.',
        en: 'Bow saying “Allahu Akbar”, grip knees firmly with fingers spread, keep back flat and level with head, and recite Subhana Rabbiyal-Azim 3 times.',
        ar: 'اركع قائلاً «الله أكبر» مع تسوية الظهر والقبض على الركبتين، وقل ٣ مرات «سبحان ربي العظيم».',
        ru: 'Наклонитесь со словами «Аллаху Акбар», обхватите колени, держите спину ровно и 3 раза произнесите «Субхана Раббияль-Азым».',
      },
      actionFemale: {
        tr: '“Allâhu Ekber” diyerek sırtı tam düzlemeden hafifçe eğilin; eller parmaklar bitişik olarak dizlere konur (dizler tutulmaz). 3 kez tesbih okuyun.',
        en: 'Bow slightly without fully flattening the back, place closed fingers gently on knees, and recite Subhana Rabbiyal-Azim 3 times.',
        ar: 'انحني قليلاً دون تسوية تامة مع وضع اليدين على الركبتين وضم الأصابع، وقولي ٣ مرات «سبحان ربي العظيم».',
        ru: 'Слегка наклонитесь, положив ладони со сжатыми пальцами на колени (не обхватывая их), и 3 раза скажите «Субхана Раббияль-Азым».',
      },
      arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
      transliteration: 'Sübhâne Rabbiye’l-Azîm (3x)',
      meaning: {
        tr: 'Yüce Rabbim her türlü noksanlıktan münezzehtir.',
        en: 'Glory be to my Lord, the Most Great.',
        ar: 'سبحان ربي العظيم (ثلاثاً).',
        ru: 'Пречист мой Великий Господь от всяких недостатков.',
      },
      repeatHint: { tr: '3 kez okunur', en: 'Recite 3 times', ar: '٣ مرات', ru: '3 раза' },
    });

    // Kavme (Rising from Ruku)
    steps.push({
      id: nextId(`r${r}-kavme`),
      rakat: r,
      posture: 'kavme',
      ruling: 'vacip',
      title: {
        tr: `${r}. Rekat · Kavme (Rükûdan Doğrulma)`,
        en: `Rakat ${r} · Qawmah (Standing After Ruku)`,
        ar: `الركعة ${r} · الرفع من الركوع (القومة)`,
        ru: `Ракаат ${r} · Кавма (Выпрямление после руку)`,
      },
      actionMale: {
        tr: '“Semiallâhu limen hamideh” diyerek tam doğrulun, eller yanlarda serbest kalsın ve “Rabbenâ leke’l-hamd” deyin.',
        en: 'Rise completely upright saying “Sami’Allahu liman hamidah” with arms at your sides, then say “Rabbana lakal-hamd”.',
        ar: 'اعتدل قائماً قائلاً «سمع الله لمن حمده» ثم «ربنا ولك الحمد».',
        ru: 'Полностью выпрямитесь со словами «Самиаллаху лиман хамидах», опустив руки по швам, и скажите «Раббана лякаль-хамд».',
      },
      actionFemale: {
        tr: '“Semiallâhu limen hamideh” diyerek tam doğrulun ve “Rabbenâ leke’l-hamd” deyin.',
        en: 'Rise completely upright saying “Sami’Allahu liman hamidah”, then say “Rabbana lakal-hamd”.',
        ar: 'اعتدلي قائمةً قائلةً «سمع الله لمن حمده» ثم «ربنا ولك الحمد».',
        ru: 'Выпрямитесь со словами «Самиаллаху лиман хамидах» и произнесите «Раббана лякаль-хамд».',
      },
      arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ',
      transliteration: 'Semiallâhu limen hamideh · Rabbenâ leke’l-hamd',
      meaning: {
        tr: 'Allah, kendisine hamd edeni işitir. Rabbimiz, hamd yalnızca Sanadır.',
        en: 'Allah hears whoever praises Him. Our Lord, to You belongs all praise.',
        ar: 'سمع الله لمن حمده، ربنا ولك الحمد.',
        ru: 'Аллах слышит того, кто воздаёт Ему хвалу. Господь наш, Тебе вся хвала.',
      },
    });

    // 1. Secde
    steps.push({
      id: nextId(`r${r}-secde1`),
      rakat: r,
      posture: 'secde',
      ruling: 'farz',
      title: {
        tr: `${r}. Rekat · 1. Secde`,
        en: `Rakat ${r} · 1st Sujud (Prostration)`,
        ar: `الركعة ${r} · السجدة الأولى`,
        ru: `Ракаат ${r} · 1-й земной поклон (Саджда)`,
      },
      actionMale: {
        tr: '“Allâhu Ekber” deyip sırasıyla dizler, eller, burun ve alnı yere koyun. Dirsekler yerden kalkık, karın uyluktan ayrı olur; ayak parmakları Kıbleye bükülür. 3 kez tesbih okuyun.',
        en: 'Say “Allahu Akbar”, place knees, hands, nose, and forehead on the floor with elbows raised and toes facing Qibla. Recite Subhana Rabbiyal-A’la 3 times.',
        ar: 'اسجد قائلاً «الله أكبر» مع تجافي العضدين عن الجنبين ورفع المرفقين، وقل ٣ مرات «سبحان ربي الأعلى».',
        ru: 'Со словами «Аллаху Акбар» опуститесь на колени, затем руки, нос и лоб; локти приподняты, пальцы ног к Кибле. 3 раза скажите «Субхана Раббияль-А’ля».',
      },
      actionFemale: {
        tr: '“Allâhu Ekber” deyip secdeye kapanın; kollar yere değdirilip yanlara toplanır, karın uyluklara yaklaştırılır (tesettürlü toplu duruş). 3 kez tesbih okuyun.',
        en: 'Say “Allahu Akbar” and prostrate compactly: forearms rest gently on the ground close to the body. Recite Subhana Rabbiyal-A’la 3 times.',
        ar: 'اسجدي منضمةً مع إلصاق البطن بالفخذين ووضع الذراعين على الأرض، وقولي ٣ مرات «سبحان ربي الأعلى».',
        ru: 'Со словами «Аллаху Акбар» совершите земной поклон собранно, прижав предплечья к полу и живот к бёдрам; 3 раза скажите «Субхана Раббияль-А’ля».',
      },
      arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلٰى',
      transliteration: 'Sübhâne Rabbiye’l-A’lâ (3x)',
      meaning: {
        tr: 'En yüce olan Rabbim her türlü noksanlıktan münezzehtir.',
        en: 'Glory be to my Lord, the Most High.',
        ar: 'سبحان ربي الأعلى (ثلاثاً).',
        ru: 'Пречист мой Всевышний Господь.',
      },
      repeatHint: { tr: '3 kez okunur', en: 'Recite 3 times', ar: '٣ مرات', ru: '3 раза' },
    });

    // Celse
    steps.push({
      id: nextId(`r${r}-celse`),
      rakat: r,
      posture: 'celse',
      ruling: 'vacip',
      title: {
        tr: `${r}. Rekat · Celse (İki Secde Arası Oturuş)`,
        en: `Rakat ${r} · Jalsah (Sitting Between Prostrations)`,
        ar: `الركعة ${r} · الجلسة بين السجدتين`,
        ru: `Ракаат ${r} · Джальса (Сидение между поклонами)`,
      },
      actionMale: {
        tr: '“Allâhu Ekber” diyerek başı kaldırıp sol ayak üzerine oturun, sağ ayağı dikin; eller dizlerin üzerine konur. En az bir “Sübhânallah” diyecek kadar durun.',
        en: 'Rise saying “Allahu Akbar”, sit briefly on the left foot with the right foot upright and hands on thighs.',
        ar: 'اجلس بين السجدتين مطمئناً مفترشاً رجلك اليسرى ناصباً اليمنى، واضعاً يديك على فخذيك.',
        ru: 'Поднимитесь со словами «Аллаху Акбар», сядьте на левую ногу, поставив правую стопу вертикально, руки на бёдрах.',
      },
      actionFemale: {
        tr: '“Allâhu Ekber” diyerek doğrulup ayakları sağ tarafa çıkararak (teverrük ile) kısaca oturun, eller dizlere konur.',
        en: 'Rise saying “Allahu Akbar”, sit briefly with both feet tucked to the right and hands on thighs.',
        ar: 'اجلسي متوركةً بين السجدتين مع وضع اليدين على الفخذين.',
        ru: 'Поднимитесь со словами «Аллаху Акбар» и сядьте с лёгким наклоном бёдер влево (ноги справа), руки на бёдрах.',
      },
      arabic: 'اللّٰهُ أَكْبَرُ · رَبِّ اغْفِرْ لِي',
      transliteration: 'Allâhu Ekber · (Rabbiğfir lî)',
      meaning: {
        tr: 'Tam bir sükûnet içinde kısa süre oturulur (tadil-i erkân).',
        en: 'Pause calmly and upright before the second prostration.',
        ar: 'الطمأنينة في الجلوس بين السجدتين واجبة.',
        ru: 'Спокойная пауза между двумя земными поклонами.',
      },
    });

    // 2. Secde
    steps.push({
      id: nextId(`r${r}-secde2`),
      rakat: r,
      posture: 'secde',
      ruling: 'farz',
      title: {
        tr: `${r}. Rekat · 2. Secde`,
        en: `Rakat ${r} · 2nd Sujud (Prostration)`,
        ar: `الركعة ${r} · السجدة الثانية`,
        ru: `Ракаат ${r} · 2-й земной поклон`,
      },
      actionMale: {
        tr: '“Allâhu Ekber” deyip yeniden secdeye gidin ve 3 kez “Sübhâne Rabbiye’l-A’lâ” okuyun.',
        en: 'Say “Allahu Akbar”, prostrate a second time, and recite Subhana Rabbiyal-A’la 3 times.',
        ar: 'اسجد ثانيةً قائلاً «الله أكبر» وقل ٣ مرات «سبحان ربي الأعلى».',
        ru: 'Со словами «Аллаху Акбар» совершите второй земной поклон и 3 раза произнесите «Субхана Раббияль-А’ля».',
      },
      actionFemale: {
        tr: '“Allâhu Ekber” deyip toplu halde yeniden secdeye gidin ve 3 kez “Sübhâne Rabbiye’l-A’lâ” okuyun.',
        en: 'Say “Allahu Akbar”, prostrate compactly a second time, and recite Subhana Rabbiyal-A’la 3 times.',
        ar: 'اسجدي ثانيةً منضمةً وقولي ٣ مرات «سبحان ربي الأعلى».',
        ru: 'Со словами «Аллаху Акбар» совершите второй земной поклон собранно и 3 раза произнесите «Субхана Раббияль-А’ля».',
      },
      arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلٰى',
      transliteration: 'Sübhâne Rabbiye’l-A’lâ (3x)',
      meaning: {
        tr: 'En yüce olan Rabbim her türlü noksanlıktan münezzehtir.',
        en: 'Glory be to my Lord, the Most High.',
        ar: 'سبحان ربي الأعلى (ثلاثاً).',
        ru: 'Пречист мой Всевышний Господь.',
      },
      repeatHint: { tr: '3 kez okunur', en: 'Recite 3 times', ar: '٣ مرات', ru: '3 раза' },
    });

    // Ka'de-i Ula (First Sitting after Rakat 2 if unit has > 2 rakats)
    if (r === 2 && !isLastRakat) {
      steps.push({
        id: nextId('kade-ula-tahiyyat'),
        rakat: 2,
        posture: 'oturus',
        ruling: 'vacip',
        title: {
          tr: '1. Oturuş (Ka’de-i Ûlâ) · Tahiyyat',
          en: '1st Sitting · Tashahhud (At-Tahiyyat)',
          ar: 'القعدة الأولى · التشهد',
          ru: '1-е сидение · Ат-Тахият',
        },
        actionMale: {
          tr: 'Sol ayağı yere yayıp üzerine oturun, sağ ayağın parmaklarını Kıbleye dikin. Elleri uylukların üzerine koyup Ettehiyyâtü okuyun (şehadette sağ işaret parmağı kaldırılır).',
          en: 'Sit on the left foot with the right foot upright, hands resting on knees, and recite At-Tahiyyat.',
          ar: 'اجلس مفترشاً واقرأ التشهد، مع رفع السبابة عند «أشهد أن لا إله إلا الله».',
          ru: 'Сядьте на левую ногу, правую стопу держите вертикально и прочитайте Ат-Тахият.',
        },
        actionFemale: {
          tr: 'Ayakları sağ tarafa çıkarıp sol kalça üzerine oturun (teverrük) ve Ettehiyyâtü duasını okuyun.',
          en: 'Sit with feet tucked to the right (Tawarruk) and recite At-Tahiyyat.',
          ar: 'اجلسي متوركةً واقرئي التشهد.',
          ru: 'Сядьте с ногами, отведёнными вправо (таваррук), и прочитайте Ат-Тахият.',
        },
        arabic: TAHIYYAT.arabic,
        transliteration: TAHIYYAT.translit,
        meaning: TAHIYYAT.meaning,
      });

      if (unit.kind === 'sunnet_gayri_4') {
        steps.push({
          id: nextId('kade-ula-salavat'),
          rakat: 2,
          posture: 'oturus',
          ruling: 'sunnet',
          title: {
            tr: '1. Oturuş (Ek) · Salli-Bârik Duaları',
            en: '1st Sitting · Salli & Barik (Ghayr Muakkadah)',
            ar: 'القعدة الأولى · الصلاة الإبراهيمية',
            ru: '1-е сидение · Салават (Сунна гайр-муаккада)',
          },
          actionMale: {
            tr: 'Bu namaz gayri müekked sünnet olduğu için 1. oturuşta Tahiyyat’ın ardından Allâhümme Salli ve Allâhümme Bârik de okunur; ardından 3. rekata kalkılır.',
            en: 'Because this is Sunnah Ghayr Muakkadah, recite Salli & Barik here before standing for Rakat 3.',
            ar: 'لأنها سنة غير مؤكدة، تُقرأ الصلاة الإبراهيمية في القعدة الأولى ثم يُقام للثالثة.',
            ru: 'Так как это сунна гайр-муаккада, после Ат-Тахията читается Салават, затем встают на 3-й ракаат.',
          },
          actionFemale: {
            tr: 'Tahiyyat’ın ardından Allâhümme Salli ve Allâhümme Bârik’i okuyup “Allâhu Ekber” diyerek 3. rekata kalkın.',
            en: 'Recite Salli & Barik after At-Tahiyyat, then rise for Rakat 3.',
            ar: 'اقرئي الصلاة الإبراهيمية بعد التشهد ثم قومي للثالثة.',
            ru: 'После Ат-Тахията прочитайте Салават и вставайте на 3-й ракаат.',
          },
          arabic: SALLI_BARIK.arabic,
          transliteration: SALLI_BARIK.translit,
          meaning: SALLI_BARIK.meaning,
        });
      }
    }

    // Ka'de-i Ahire (Final Sitting on last rakat)
    if (isLastRakat) {
      steps.push({
        id: nextId('kade-ahire-tahiyyat'),
        rakat: r,
        posture: 'oturus',
        ruling: 'farz',
        title: {
          tr: 'Son Oturuş (Ka’de-i Ahîre) · Tahiyyat',
          en: 'Final Sitting · Tashahhud (At-Tahiyyat)',
          ar: 'القعدة الأخيرة · التشهد',
          ru: 'Заключительное сидение · Ат-Тахият',
        },
        actionMale: {
          tr: '2. secdeden sonra “Allâhu Ekber” diyerek son oturuşa geçin; sol ayağa oturup sağ ayağı dikin ve Ettehiyyâtü okuyun.',
          en: 'Sit for the final Tashahhud (Ka’dah Akhirah) and recite At-Tahiyyat.',
          ar: 'اجلس للقعدة الأخيرة واقرأ التشهد كاملاً.',
          ru: 'После второго земного поклона сядьте в заключительное сидение и прочитайте Ат-Тахият.',
        },
        actionFemale: {
          tr: '2. secdeden sonra ayakları sağa çıkararak son oturuşa geçin ve Ettehiyyâtü okuyun.',
          en: 'Sit with feet tucked to the right for final Tashahhud and recite At-Tahiyyat.',
          ar: 'اجلسي متوركةً للقعدة الأخيرة واقرئي التشهد.',
          ru: 'Сядьте с ногами, отведёнными вправо, и прочитайте Ат-Тахият.',
        },
        arabic: TAHIYYAT.arabic,
        transliteration: TAHIYYAT.translit,
        meaning: TAHIYYAT.meaning,
      });

      steps.push({
        id: nextId('kade-ahire-salavat'),
        rakat: r,
        posture: 'oturus',
        ruling: 'sunnet',
        title: {
          tr: 'Son Oturuş · Salli ve Bârik Duaları',
          en: 'Final Sitting · Salli & Barik (Salawat)',
          ar: 'القعدة الأخيرة · الصلاة الإبراهيمية',
          ru: 'Заключительное сидение · Салават',
        },
        actionMale: {
          tr: 'Tahiyyat’tan sonra hiç kalkmadan Allâhümme Salli ve Allâhümme Bârik dualarını okuyun.',
          en: 'Recite Salli and Barik immediately after At-Tahiyyat.',
          ar: 'اقرأ اللهم صلِّ واللهم بارك بعد التشهد.',
          ru: 'После Ат-Тахията прочитайте Аллахумма Салли и Аллахумма Барик.',
        },
        actionFemale: {
          tr: 'Tahiyyat’tan sonra Allâhümme Salli ve Allâhümme Bârik dualarını okuyun.',
          en: 'Recite Salli and Barik immediately after At-Tahiyyat.',
          ar: 'اقرئي اللهم صلِّ واللهم بارك بعد التشهد.',
          ru: 'После Ат-Тахията прочитайте Аллахумма Салли и Аллахумма Барик.',
        },
        arabic: SALLI_BARIK.arabic,
        transliteration: SALLI_BARIK.translit,
        meaning: SALLI_BARIK.meaning,
      });

      steps.push({
        id: nextId('kade-ahire-rabbena'),
        rakat: r,
        posture: 'oturus',
        ruling: 'sunnet',
        title: {
          tr: 'Son Oturuş · Rabbenâ Duaları',
          en: 'Final Sitting · Rabbana Supplications',
          ar: 'القعدة الأخيرة · أدعية ربنا',
          ru: 'Заключительное сидение · Мольбы Раббана',
        },
        actionMale: {
          tr: 'Selam vermeden önce Rabbenâ Âtinâ ve Rabbenâğfir lî dualarını okuyun.',
          en: 'Recite Rabbana Atina and Rabbanaghfir li before concluding with Salam.',
          ar: 'اقرأ دعاء ربنا آتنا وربنا اغفر لي قبل السلام.',
          ru: 'Перед приветствием прочитайте дуа Раббана Атина и Раббанагфир ли.',
        },
        actionFemale: {
          tr: 'Selam vermeden önce Rabbenâ Âtinâ ve Rabbenâğfir lî dualarını okuyun.',
          en: 'Recite Rabbana Atina and Rabbanaghfir li before concluding with Salam.',
          ar: 'اقرئي دعاء ربنا آتنا وربنا اغفر لي قبل السلام.',
          ru: 'Перед приветствием прочитайте дуа Раббана Атина и Раббанагфир ли.',
        },
        arabic: RABBENA.arabic,
        transliteration: RABBENA.translit,
        meaning: RABBENA.meaning,
      });
    }
  }

  // Final Salam steps
  steps.push(...buildSelamSteps(99, nextId));

  return steps;
}

function buildSelamSteps(rakat: number, nextId: (tag: string) => string): PrayerStep[] {
  return [
    {
      id: nextId('selam-sag'),
      rakat,
      posture: 'selam_sag',
      ruling: 'vacip',
      title: {
        tr: 'Sağa Selam',
        en: 'Salam to the Right',
        ar: 'التسليم عن اليمين',
        ru: 'Салам направо',
      },
      actionMale: {
        tr: 'Başınızı sağ omzunuza çevirip “Esselâmü aleyküm ve rahmetullâh” diyerek sağınızdaki meleklere ve cemaate selam verin.',
        en: 'Turn your head toward your right shoulder and say “Assalamu alaykum wa rahmatullah”.',
        ar: 'التفت بوجهك نحو الكتف الأيمن قائلاً «السلام عليكم ورحمة الله».',
        ru: 'Поверните голову к правому плечу со словами «Ассаляму алейкум ва рахматуллах».',
      },
      actionFemale: {
        tr: 'Başınızı sağ omzunuza çevirip “Esselâmü aleyküm ve rahmetullâh” diyerek selam verin.',
        en: 'Turn your head toward your right shoulder and say “Assalamu alaykum wa rahmatullah”.',
        ar: 'التفتي بوجهك نحو الكتف الأيمن قائلةً «السلام عليكم ورحمة الله».',
        ru: 'Поверните голову к правому плечу со словами «Ассаляму алейкум ва рахматуллах».',
      },
      arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
      transliteration: 'Esselâmü aleyküm ve rahmetullâh',
      meaning: {
        tr: 'Allah’ın selamı ve rahmeti üzerinize olsun.',
        en: 'Peace and mercy of Allah be upon you.',
        ar: 'السلام عليكم ورحمة الله.',
        ru: 'Мир вам и милость Аллаха.',
      },
    },
    {
      id: nextId('selam-sol'),
      rakat,
      posture: 'selam_sol',
      ruling: 'vacip',
      title: {
        tr: 'Sola Selam (Namazı Tamamlama)',
        en: 'Salam to the Left (Completion)',
        ar: 'التسليم عن اليسار',
        ru: 'Салам налево (Завершение намаза)',
      },
      actionMale: {
        tr: 'Başınızı sol omzunuza çevirip “Esselâmü aleyküm ve rahmetullâh” deyin. Namazınız tamamlandı; ardından Âyetü’l-Kürsî ve 33’er tesbih çekebilirsiniz.',
        en: 'Turn your head toward your left shoulder and say “Assalamu alaykum wa rahmatullah”. Your prayer is complete; follow with Ayatul Kursi and Tasbihat.',
        ar: 'التفت نحو اليسار قائلاً «السلام عليكم ورحمة الله». تقبّل الله صلاتك.',
        ru: 'Поверните голову к левому плечу и скажите «Ассаляму алейкум ва рахматуллах». Намаз завершён!',
      },
      actionFemale: {
        tr: 'Başınızı sol omzunuza çevirip “Esselâmü aleyküm ve rahmetullâh” deyin. Namazınız tamamlandı; ardından dua ve tesbihat yapabilirsiniz.',
        en: 'Turn your head toward your left shoulder and say “Assalamu alaykum wa rahmatullah”. Your prayer is complete.',
        ar: 'التفتي نحو اليسار قائلةً «السلام عليكم ورحمة الله». تقبّل الله صلاتك.',
        ru: 'Поверните голову к левому плечу и скажите «Ассаляму алейкум ва рахматуллах». Намаз завершён!',
      },
      arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
      transliteration: 'Esselâmü aleyküm ve rahmetullâh',
      meaning: {
        tr: 'Allah’ın selamı ve rahmeti üzerinize olsun. (Namaz sonrası: Allâhümme entesselâmü ve minkesselâm, tebârekte yâ zelcelâli vel ikrâm.)',
        en: 'Peace and mercy of Allah be upon you. Post-prayer dhikr: 33x SubhanAllah, 33x Alhamdulillah, 33x Allahu Akbar.',
        ar: 'اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام.',
        ru: 'Мир вам и милость Аллаха. После намаза читается Аят аль-Курси и 33 раза тасбих.',
      },
    },
  ];
}

// ============================================================================
// WUDU (ABDEST), GHUSL & TAYAMMUM DATA
// ============================================================================

export const WUDU_STEPS: WuduStep[] = [
  {
    stepNo: 1,
    iconKey: 'intent',
    isFarz: false,
    title: { tr: 'Niyet ve Besmele', en: 'Intention & Bismillah', ar: 'النية والتسمية', ru: 'Намерение и Бисмиллях' },
    description: {
      tr: 'Abdest almaya niyet edilip “Eûzü billâhi mineşşeytânirracîm, Bismillâhirrahmânirrahîm” denir.',
      en: 'Make intention in your heart for Wudu and say “Bismillahir-Rahmanir-Rahim”.',
      ar: 'انوِ الوضوء بقلبك وقل «بسم الله الرحمن الرحيم».',
      ru: 'Сделайте намерение в сердце и скажите «Бисмилляхир-Рахманир-Рахим».',
    },
    repeatLabel: { tr: 'Sünnet', en: 'Sunnah', ar: 'سنة', ru: 'Сунна' },
  },
  {
    stepNo: 2,
    iconKey: 'hands',
    isFarz: false,
    title: { tr: 'Elleri Bileklere Kadar Yıkamak', en: 'Wash Both Hands to the Wrists', ar: 'غسل اليدين إلى الرسغين', ru: 'Омывание кистей рук' },
    description: {
      tr: 'Eller parmak araları hilallenerek bileklere kadar 3 kez yıkanır (varsa yüzük oynatılır).',
      en: 'Wash both hands up to the wrists 3 times, cleaning between the fingers.',
      ar: 'اغسل يديك إلى الرسغين ثلاث مرات مع تخليل الأصابع.',
      ru: 'Тщательно вымойте кисти рук до запястий и между пальцами 3 раза.',
    },
    repeatLabel: { tr: '3 kez · Sünnet', en: '3 times · Sunnah', ar: '٣ مرات · سنة', ru: '3 раза · Сунна' },
  },
  {
    stepNo: 3,
    iconKey: 'mouth',
    isFarz: false,
    title: { tr: 'Ağza Su Vermek (Mazmaza)', en: 'Rinse the Mouth', ar: 'المضمضة', ru: 'Полоскание рта' },
    description: {
      tr: 'Sağ avuçla ağza 3 kez ayrı ayrı su alınıp iyice çalkalanır.',
      en: 'Take water with the right hand and rinse the mouth thoroughly 3 times.',
      ar: 'تمضمض ثلاث مرات باليد اليمنى.',
      ru: 'Правой рукой наберите воду и тщательно прополощите рот 3 раза.',
    },
    repeatLabel: { tr: '3 kez · Sünnet', en: '3 times · Sunnah', ar: '٣ مرات · سنة', ru: '3 раза · Сунна' },
  },
  {
    stepNo: 4,
    iconKey: 'nose',
    isFarz: false,
    title: { tr: 'Buruna Su Vermek (İstinşak)', en: 'Rinse the Nose', ar: 'الاستنشاق والاستنثار', ru: 'Промывание носа' },
    description: {
      tr: 'Sağ avuçla buruna 3 kez su çekilip sol elin baş ve serçe parmaklarıyla sümkürülerek temizlenir.',
      en: 'Sniff water gently into the nostrils 3 times with the right hand and blow out with the left hand.',
      ar: 'استنشق ثلاثاً باليمنى واستنثر باليسرى.',
      ru: 'Правой рукой наберите воду в нос и высморкайтесь левой рукой 3 раза.',
    },
    repeatLabel: { tr: '3 kez · Sünnet', en: '3 times · Sunnah', ar: '٣ مرات · سنة', ru: '3 раза · Сунна' },
  },
  {
    stepNo: 5,
    iconKey: 'face',
    isFarz: true,
    title: { tr: 'Yüzü Yıkamak', en: 'Wash the Entire Face', ar: 'غسل الوجه كاملاً', ru: 'Омывание лица' },
    description: {
      tr: 'Alındaki saç bitiminden çene altına ve kulak yumuşaklarına kadar yüzün tamamı kuru yer kalmadan 3 kez yıkanır.',
      en: 'Wash the whole face from hairline to chin and ear to ear 3 times.',
      ar: 'اغسل الوجه من منابت الشعر إلى الذقن ومن الأذن إلى الأذن ثلاثاً.',
      ru: 'Вымойте лицо от линии роста волос до подбородка и от уха до уха 3 раза.',
    },
    repeatLabel: { tr: '3 kez · 1. Farz', en: '3 times · 1st Fard', ar: '٣ مرات · الفرض ١', ru: '3 раза · 1-й Фард' },
  },
  {
    stepNo: 6,
    iconKey: 'arms',
    isFarz: true,
    title: { tr: 'Kolları Dirseklerle Beraber Yıkamak', en: 'Wash Arms Including Elbows', ar: 'غسل اليدين مع المرفقين', ru: 'Омывание рук до локтей включительно' },
    description: {
      tr: 'Önce sağ kol, sonra sol kol dirsekler de dahil olmak üzere kuru yer kalmayacak şekilde 3 kez yıkanır.',
      en: 'Wash the right arm then the left arm from fingertips up to and including the elbows 3 times.',
      ar: 'اغسل اليد اليمنى ثم اليسرى مع المرفقين ثلاث مرات.',
      ru: 'Вымойте сначала правую, затем левую руку до локтей включительно 3 раза.',
    },
    repeatLabel: { tr: '3 kez · 2. Farz', en: '3 times · 2nd Fard', ar: '٣ مرات · الفرض ٢', ru: '3 раза · 2-й Фард' },
  },
  {
    stepNo: 7,
    iconKey: 'head',
    isFarz: true,
    title: { tr: 'Başı Meshetmek', en: 'Wipe the Head (Masah)', ar: 'مسح الرأس', ru: 'Протирание головы (Масх)' },
    description: {
      tr: 'Eller ıslatılıp başın en az dörtte biri (sünnet olarak tamamı) önden arkaya doğru 1 kez meshedilir.',
      en: 'With wet hands, wipe the head once from front to back (at least one-quarter of the head is Fard).',
      ar: 'امسح الرأس بيدين مبللتين مرة واحدة (ربع الرأس فرض والكل سنة).',
      ru: 'Влажными руками проведите по голове один раз (не менее четверти головы — фард).',
    },
    repeatLabel: { tr: '1 kez · 3. Farz', en: '1 time · 3rd Fard', ar: 'مرة واحدة · الفرض ٣', ru: '1 раз · 3-й Фард' },
  },
  {
    stepNo: 8,
    iconKey: 'ears',
    isFarz: false,
    title: { tr: 'Kulakları Meshetmek', en: 'Wipe Inside & Behind Ears', ar: 'مسح الأذنين', ru: 'Протирание ушей' },
    description: {
      tr: 'Aynı ıslaklıkla şahadet parmaklarıyla kulakların içi, başparmaklarla kulak arkası meshedilir.',
      en: 'Use index fingers to wipe inside the ears and thumbs behind the ears.',
      ar: 'امسح باطن الأذنين بالسبابتين وظاهرهما بالإبهامين.',
      ru: 'Указательными пальцами протрите уши внутри, а большими — за ушами.',
    },
    repeatLabel: { tr: '1 kez · Sünnet', en: '1 time · Sunnah', ar: 'مرة واحدة · سنة', ru: '1 раз · Сунна' },
  },
  {
    stepNo: 9,
    iconKey: 'neck',
    isFarz: false,
    title: { tr: 'Boynu Meshetmek', en: 'Wipe the Back of the Neck', ar: 'مسح الرقبة', ru: 'Протирание шеи' },
    description: {
      tr: 'İki elin orta ve yüzük parmaklarının dış yüzeyiyle ense kısmı hafifçe meshedilir (boğaz kısmına dokunulmaz).',
      en: 'Gently wipe the back of the neck using the outer side of the fingers.',
      ar: 'امسح القفا بظاهر الأصابع برفق.',
      ru: 'Тыльной стороной пальцев аккуратно протрите заднюю часть шеи.',
    },
    repeatLabel: { tr: '1 kez · Müstehab', en: '1 time · Recommended', ar: 'مرة واحدة · مستحب', ru: '1 раз · Желательно' },
  },
  {
    stepNo: 10,
    iconKey: 'feet',
    isFarz: true,
    title: { tr: 'Ayakları Topuklarla Beraber Yıkamak', en: 'Wash Feet Including Ankles', ar: 'غسل الرجلين مع الكعبين', ru: 'Омывание ног со щиколотками' },
    description: {
      tr: 'Önce sağ, sonra sol ayak parmak araları sol serçe parmakla hilallenerek topuk kemikleri dahil 3 kez yıkanır.',
      en: 'Wash the right foot then the left foot up to and including the ankles 3 times, cleaning between toes.',
      ar: 'اغسل الرجل اليمنى ثم اليسرى مع الكعبين ثلاث مرات مع تخليل الأصابع.',
      ru: 'Вымойте сначала правую, затем левую ногу до щиколоток включительно 3 раза, промывая между пальцами.',
    },
    repeatLabel: { tr: '3 kez · 4. Farz', en: '3 times · 4th Fard', ar: '٣ مرات · الفرض ٤', ru: '3 раза · 4-й Фард' },
  },
];

// ============================================================================
// NAMAZ DUAS & 11 SHORT SURAHS FOR STUDY / MEMORIZATION
// ============================================================================

export const NAMAZ_DUAS_AND_SURAHS: DuaOrSurahItem[] = [
  {
    id: 'dua-subhaneke',
    category: 'dua',
    title: { tr: 'Sübhaneke Duası', en: 'Subhanaka (Opening Dua)', ar: 'دعاء الاستفتاح (سبحانك)', ru: 'Молитва Субханака' },
    usage: { tr: 'Her namazın 1. rekatında iftitah tekbirinden sonra okunur.', en: 'Recited after opening Takbir in Rakat 1.', ar: 'يُقرأ في الركعة الأولى بعد تكبيرة الإحرام.', ru: 'Читается в 1-м ракаате после вступительного такбира.' },
    arabic: SUBHANEKE.arabic,
    transliteration: SUBHANEKE.translit,
    meaning: SUBHANEKE.meaning,
  },
  {
    id: 'dua-tahiyyat',
    category: 'dua',
    title: { tr: 'Ettehiyyâtü (Tahiyyat) Duası', en: 'At-Tahiyyat (Tashahhud)', ar: 'التحيات (التشهد)', ru: 'Молитва Ат-Тахият' },
    usage: { tr: 'İlk ve son oturuşların tamamında okunur.', en: 'Recited in every sitting (Ka’dah).', ar: 'يُقرأ في كل قعدة في الصلاة.', ru: 'Читается в каждом сидении намаза.' },
    arabic: TAHIYYAT.arabic,
    transliteration: TAHIYYAT.translit,
    meaning: TAHIYYAT.meaning,
  },
  {
    id: 'dua-salli-barik',
    category: 'dua',
    title: { tr: 'Allâhümme Salli ve Bârik', en: 'Allahumma Salli & Barik', ar: 'الصلاة الإبراهيمية', ru: 'Салават (Салли и Барик)' },
    usage: { tr: 'Son oturuşlarda Tahiyyat’tan sonra okunur.', en: 'Recited after Tashahhud in final sitting.', ar: 'تُقرأ في القعدة الأخيرة بعد التشهد.', ru: 'Читается после Ат-Тахията в последнем сидении.' },
    arabic: SALLI_BARIK.arabic,
    transliteration: SALLI_BARIK.translit,
    meaning: SALLI_BARIK.meaning,
  },
  {
    id: 'dua-rabbena',
    category: 'dua',
    title: { tr: 'Rabbenâ Âtinâ ve Rabbenâğfir lî', en: 'Rabbana Atina & Rabbanaghfir li', ar: 'ربنا آتنا وربنا اغفر لي', ru: 'Мольбы Раббана' },
    usage: { tr: 'Son oturuşta Salli-Bârik’ten sonra selamdan önce okunur.', en: 'Recited before giving Salam in the final sitting.', ar: 'يُقرأ قبل التسليم في القعدة الأخيرة.', ru: 'Читается в конце намаза перед саламом.' },
    arabic: RABBENA.arabic,
    transliteration: RABBENA.translit,
    meaning: RABBENA.meaning,
  },
  {
    id: 'dua-kunut',
    category: 'dua',
    title: { tr: 'Kunut Duaları (1 ve 2)', en: 'Dua al-Qunut (1 & 2)', ar: 'دعاء القنوت', ru: 'Молитва Аль-Кунут' },
    usage: { tr: 'Vitir namazının 3. rekatında rükûya gitmeden önce okunur.', en: 'Recited in the 3rd rakat of Witr prayer before Ruku.', ar: 'يُقرأ في الركعة الثالثة من الوتر قبل الركوع.', ru: 'Читается в 3-м ракаате намаза Витр перед руку.' },
    arabic: KUNUT.arabic,
    transliteration: KUNUT.translit,
    meaning: KUNUT.meaning,
  },
  {
    id: 'dua-tesbihat',
    category: 'dua',
    title: { tr: 'Namaz Tesbihatı (33×3 + Âyetü’l-Kürsî)', en: 'Post-Prayer Tasbihat', ar: 'أذكار ما بعد الصلاة', ru: 'Тасбихат после намаза' },
    usage: { tr: 'Namaz bitip selam verdikten sonra sünnet olarak okunur.', en: 'Sunnah dhikr recited immediately after completing prayer.', ar: 'يُستحب قراءته بعد السلام من كل صلاة.', ru: 'Читается как сунна сразу после завершения намаза.' },
    arabic: 'اللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ ۝ سُبْحَانَ اللّٰهِ (٣٣) ۝ الْحَمْدُ لِلّٰهِ (٣٣) ۝ اللّٰهُ أَكْبَرُ (٣٣)',
    transliteration:
      'Allâhümme entesselâmü ve minkesselâm tebârekte yâ zelcelâli vel ikrâm · Âyetü’l-Kürsî · 33× Sübhânallah · 33× Elhamdülillah · 33× Allâhu Ekber.',
    meaning: {
      tr: 'Allah’ım Sen selamsın, esenlik Sendendir. Her namazdan sonra Âyetü’l-Kürsî ve 33’er kez Sübhânallah, Elhamdülillah, Allâhu Ekber çekilir.',
      en: 'O Allah, You are Peace and from You comes peace. Recite Ayatul Kursi and 33x SubhanAllah, 33x Alhamdulillah, 33x Allahu Akbar.',
      ar: 'اللهم أنت السلام ومنك السلام... ثم آية الكرسي والتسبيح ٣٣ مرة.',
      ru: 'О Аллах, Ты — Мир, и от Тебя исходит мир. Читается Аят аль-Курси и по 33 раза Субханаллах, Альхамдулиллях, Аллаху Акбар.',
    },
    audioSpec: { surah: 2, startAyah: 255, endAyah: 255 },
  },
  {
    id: 'dua-ezan',
    category: 'dua',
    title: {
      tr: 'Ezan Duası',
      en: 'Dua After Adhan',
      ar: 'دعاء بعد الأذان',
      ru: 'Молитва после азана',
    },
    usage: {
      tr: 'Ezan okunduktan hemen sonra Peygamber Efendimiz’e (s.a.v.) salavat getirilip okunur.',
      en: 'Recited immediately after the Adhan along with sending salutations upon the Prophet (pbuh).',
      ar: 'يُقرأ عقب الأذان مباشرة بعد الصلاة على النبي ﷺ.',
      ru: 'Читается сразу после азана и произнесения салавата Пророку (мир ему).',
    },
    transliteration:
      'Allâhümme rabbe hâzihi’d-da’veti’t-tâmmeti ve’s-salâti’l-kâimeh. Âti Muhammedeni’l-vesîlete ve’l-fadîlete (ve’d-derecete’r-rafîah). Veb’ashü makâmen mahmûdeni’l-lezî veadteh. (İnneke lâ tuhlifü’l-mîâd.)',
    meaning: {
      tr: 'Allah’ım! Ey bu tam davetin (ezanın) ve kılınacak olan namazın Rabbi! Muhammed’e (s.a.v.) Vesîle’yi ve fazileti ihsan eyle; O’nu kendisine vadettiğin Makâm-ı Mahmûd’a ulaştır. Şüphesiz Sen vaadinden dönmezsin.',
      en: 'O Allah, Lord of this perfect call and established prayer! Grant Muhammad al-Wasilah and excellence, and raise him to the praised station (Maqam Mahmud) which You have promised him. Surely You never fail in Your promise.',
      ar: 'اللهم رب هذه الدعوة التامة والصلاة القائمة، آتِ محمداً الوسيلة والفضيلة وابعثه مقاماً محموداً الذي وعدته.',
      ru: 'О Аллах, Господь этого совершенного призыва и предстоящего намаза! Даруй Мухаммаду аль-Василю и превосходство и возвысь его до Достохвального места (Макам Махмуд), которое Ты обещал ему.',
    },
    virtueNote: {
      tr: 'Fazilet Notu: Ezanı işitip müezzinin sözlerini tekrar ettikten sonra bu duayı okuyan kimseye kıyamet gününde Peygamber Efendimiz’in (s.a.v.) şefaati hak olur (Buhârî, Ezân 8).',
      en: 'Virtue Note: Whoever repeats after the Muadhdhin and recites this supplication after the Adhan will be granted the intercession of the Prophet (pbuh) on the Day of Judgment (Bukhari).',
      ar: 'فضل الدعاء: من قاله حين يسمع النداء حلّت له شفاعة النبي ﷺ يوم القيامة (رواه البخاري).',
      ru: 'Достоинство: Тому, кто после азана прочитает эту мольбу, в Судный день будет даровано заступничество Пророка (аль-Бухари).',
    },
  },
  // Essential Short Surahs
  {
    id: 'surah-fatiha',
    category: 'surah',
    title: { tr: '1. Fâtiha Suresi', en: '1. Surah Al-Fatiha', ar: 'سورة الفاتحة (١)', ru: '1. Сура Аль-Фатиха' },
    usage: { tr: 'Namazın her rekatında okunması vaciptir.', en: 'Essential in every single rakat of prayer.', ar: 'تُقرأ في كل ركعة من الصلاة.', ru: 'Обязательна для чтения в каждом ракаате.' },
    arabic: FATIHA.arabic,
    transliteration: FATIHA.translit,
    meaning: FATIHA.meaning,
    audioSpec: { surah: 1, startAyah: 1, endAyah: 7 },
  },
  {
    id: 'surah-fil',
    category: 'surah',
    title: { tr: '105. Fîl Suresi', en: '105. Surah Al-Fil', ar: 'سورة الفيل (١٠٥)', ru: '105. Сура Аль-Филь' },
    usage: { tr: 'Namazlarda sık okunan kısa surelerden (5 ayet).', en: 'Short Surah commonly recited in prayer (5 verses).', ar: 'سورة قصيرة تُقرأ في الصلاة (٥ آيات).', ru: 'Короткая сура для чтения в намазе (5 аятов).' },
    arabic:
      'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ ۝ أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ ۝ وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ ۝ تَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ ۝ فَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ',
    transliteration:
      'Elem tera keyfe feale rabbüke bi ashâbil fîl. Elem yec’al keydehüm fî tadlîl. Ve ersele aleyhim tayran ebâbîl. Termîhim bihicâratin min siccîl. Fecealehüm keasfin me’kûl.',
    meaning: {
      tr: 'Rabbinin fil sahiplerine ne yaptığını görmedin mi? Onların tuzaklarını boşa çıkarmadı mı? Üzerlerine sürü sürü kuşlar gönderdi; pişkin tuğladan taşlar atıyorlardı. Nihayet onları yenilmiş ekin yaprağı gibi yapıverdi.',
      en: 'Have you not seen how your Lord dealt with the companions of the elephant? Did He not make their plan into misguidance? And He sent against them birds in flocks, striking them with stones of hard clay, and made them like eaten straw.',
      ar: 'ألم تر كيف فعل ربك بأصحاب الفيل...',
      ru: 'Разве ты не видел, как Господь твой поступил с владельцами слона? Разве Он не запутал их козни и не наслал на них стаи птиц...',
    },
    audioSpec: { surah: 105, startAyah: 1, endAyah: 5, includeBesmele: true },
  },
  {
    id: 'surah-kureys',
    category: 'surah',
    title: { tr: '106. Kureyş Suresi', en: '106. Surah Quraysh', ar: 'سورة قريش (١٠٦)', ru: '106. Сура Курайш' },
    usage: { tr: 'Namaz sureleri dizisinden (4 ayet).', en: 'Short Surah commonly recited in prayer (4 verses).', ar: 'سورة قصيرة (٤ آيات).', ru: 'Короткая сура (4 аята).' },
    arabic:
      'لِإِيلَافِ قُرَيْشٍ ۝ إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ ۝ فَلْيَعْبُدُوا رَبَّ هٰذَا الْبَيْتِ ۝ الَّذِي أَطْعَمَهُمْ مِنْ جُوعٍ وَآمَنَهُمْ مِنْ خَوْفٍ',
    transliteration:
      'Li îlâfi kureyş. Îlâfihim rıhleteşşitâi vessayf. Felya’büdû rabbe hâzel beyt. Ellezî et’amehüm min cûin ve âmenehüm min havf.',
    meaning: {
      tr: 'Kureyş’i alıştırıp ısındırdığı, kış ve yaz yolculuklarına alıştırdığı için; kendilerini açlıktan doyuran ve korkudan emin kılan bu Beyt’in (Kâbe’nin) Rabbine kulluk etsinler.',
      en: 'For the accustomed security of the Quraysh — their security during winter and summer journeys — let them worship the Lord of this House, Who fed them against hunger and made them safe from fear.',
      ar: 'لإيلاف قريش...',
      ru: 'Ради единения курайшитов в их зимних и летних путешествиях — пусть же они поклоняются Господу этого Дома (Каабы)...',
    },
    audioSpec: { surah: 106, startAyah: 1, endAyah: 4, includeBesmele: true },
  },
  {
    id: 'surah-maun',
    category: 'surah',
    title: { tr: '107. Mâûn Suresi', en: '107. Surah Al-Ma’un', ar: 'سورة الماعون (١٠٧)', ru: '107. Сура Аль-Маун' },
    usage: { tr: 'Namaz sureleri dizisinden (7 ayet).', en: 'Short Surah commonly recited in prayer (7 verses).', ar: 'سورة قصيرة (٧ آيات).', ru: 'Короткая сура (7 аятов).' },
    arabic:
      'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ ۝ فَذٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ ۝ وَلَا يَحُضُّ عَلٰى طَعَامِ الْمِسْكِينِ ۝ فَوَيْلٌ لِلْمُصَلِّينَ ۝ الَّذِينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَ ۝ الَّذِينَ هُمْ يُرَاءُونَ ۝ وَيَمْنَعُونَ الْمَاعُونَ',
    transliteration:
      'Eraeytellezî yükezzibü biddîn. Fezâlikellezî yedu’ul yetîm. Ve lâ yehuddu alâ taâmil miskîn. Feveylün lil müsallîn. Ellezîne hüm an salâtihim sâhûn. Ellezîne hüm yürâûn. Ve yemneûnel mâûn.',
    meaning: {
      tr: 'Dini yalanlayanı gördün mü? İşte o yetimi itip kakar, yoksulu doyurmaya teşvik etmez. Yazıklar olsun o namaz kılanlara ki, onlar namazlarından gafildirler; gösteriş yaparlar ve en küçük yardımı esirgerler.',
      en: 'Have you seen the one who denies the Recompense? For that is the one who drives away the orphan and does not encourage the feeding of the poor. So woe to those who pray yet are heedless of their prayer, who make show of their deeds and withhold small kindnesses.',
      ar: 'أرأيت الذي يكذب بالدين...',
      ru: 'Видел ли ты того, кто считает ложью воздаяние? Это тот, кто гонит сироту и не побуждает накормить бедняка...',
    },
    audioSpec: { surah: 107, startAyah: 1, endAyah: 7, includeBesmele: true },
  },
  {
    id: 'surah-kevser',
    category: 'surah',
    title: { tr: '108. Kevser Suresi', en: '108. Surah Al-Kawthar', ar: 'سورة الكوثر (١٠٨)', ru: '108. Сура Аль-Каусар' },
    usage: { tr: 'Kur’an’ın en kısa suresi (3 ayet).', en: 'Shortest Surah of the Quran (3 verses).', ar: 'أقصر سورة في القرآن (٣ آيات).', ru: 'Самая короткая сура Корана (3 аята).' },
    arabic: SHORT_ZAMMI_SURAHS[0].arabic,
    transliteration: SHORT_ZAMMI_SURAHS[0].translit,
    meaning: SHORT_ZAMMI_SURAHS[0].meaning,
    audioSpec: { surah: 108, startAyah: 1, endAyah: 3, includeBesmele: true },
  },
  {
    id: 'surah-kafirun',
    category: 'surah',
    title: { tr: '109. Kâfirûn Suresi', en: '109. Surah Al-Kafirun', ar: 'سورة الكافرون (١٠٩)', ru: '109. Сура Аль-Кафирун' },
    usage: { tr: 'Özellikle sabah ve akşam sünnetlerinde okunması faziletli sure (6 ayet).', en: 'Recommended in Fajr and Maghrib Sunnah (6 verses).', ar: 'يُستحب قراءتها في سنة الفجر والمغرب (٦ آيات).', ru: 'Рекомендуется читать в сунне Фаджра и Магриба (6 аятов).' },
    arabic:
      'قُلْ يَا أَيُّهَا الْكَافِرُونَ ۝ لَا أَعْبُدُ مَا تَعْبُدُونَ ۝ وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ ۝ وَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ ۝ وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ ۝ لَكُمْ دِينُكُمْ وَلِيَ دِينِ',
    transliteration:
      'Kul yâ eyyühel kâfirûn. Lâ a’büdü mâ ta’büdûn. Ve lâ entüm âbidûne mâ a’büd. Ve lâ ene âbidün mâ abedtüm. Ve lâ entüm âbidûne mâ a’büd. Leküm dînüküm veliye dîn.',
    meaning: {
      tr: 'De ki: Ey kâfirler! Sizin taptıklarınıza ben tapmam; benim taptığıma da siz tapıcı değilsiniz. Sizin dininiz size, benim dinim banadır.',
      en: 'Say: O disbelievers, I do not worship what you worship, nor are you worshippers of what I worship. For you is your religion, and for me is my religion.',
      ar: 'قل يا أيها الكافرون...',
      ru: 'Скажи: «О неверующие! Я не поклоняюсь тому, чему поклоняетесь вы... У вас ваша религия, а у меня — моя».',
    },
    audioSpec: { surah: 109, startAyah: 1, endAyah: 6, includeBesmele: true },
  },
  {
    id: 'surah-nasr',
    category: 'surah',
    title: { tr: '110. Nasr Suresi', en: '110. Surah An-Nasr', ar: 'سورة النصر (١١٠)', ru: '110. Сура Ан-Наср' },
    usage: { tr: 'Kısa surelerden (3 ayet).', en: 'Short Surah (3 verses).', ar: 'سورة قصيرة (٣ آيات).', ru: 'Короткая сура (3 аята).' },
    arabic:
      'إِذَا جَاءَ نَصْرُ اللّٰهِ وَالْفَتْحُ ۝ وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللّٰهِ أَفْوَاجًا ۝ فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ إِنَّهُ كَانَ تَوَّابًا',
    transliteration:
      'İzâ câe nasrullâhi velfeth. Ve raeyten nâse yedhulûne fî dînillâhi efvâcâ. Fesebbih bihamdi rabbike vestağfirh. İnnehû kâne tevvâbâ.',
    meaning: {
      tr: 'Allah’ın yardımı ve fetih geldiğinde, insanların dalga dalga Allah’ın dinine girdiğini gördüğünde, Rabbini hamd ile tesbih et ve O’ndan bağışlanma dile. Şüphesiz O tövbeleri çok kabul edendir.',
      en: 'When the victory of Allah has come and the conquest, and you see people entering the religion of Allah in multitudes, then exalt Him with praise of your Lord and ask forgiveness of Him.',
      ar: 'إذا جاء نصر الله والفتح...',
      ru: 'Когда придёт помощь Аллаха и победа, и ты увидишь, как люди толпами входят в религию Аллаха, то прославляй хвалой Господа твоего и проси у Него прощения...',
    },
    audioSpec: { surah: 110, startAyah: 1, endAyah: 3, includeBesmele: true },
  },
  {
    id: 'surah-ihlas',
    category: 'surah',
    title: { tr: '112. İhlâs Suresi', en: '112. Surah Al-Ikhlas', ar: 'سورة الإخلاص (١١٢)', ru: '112. Сура Аль-Ихлас' },
    usage: { tr: 'Kur’an’ın üçte birine denk tutulan tevhid suresi (4 ayet).', en: 'Surah of pure monotheism (4 verses).', ar: 'تعدل ثلث القرآن (٤ آيات).', ru: 'Сура искренности и единобожия (4 аята).' },
    arabic: SHORT_ZAMMI_SURAHS[1].arabic,
    transliteration: SHORT_ZAMMI_SURAHS[1].translit,
    meaning: SHORT_ZAMMI_SURAHS[1].meaning,
    audioSpec: { surah: 112, startAyah: 1, endAyah: 4, includeBesmele: true },
  },
  {
    id: 'surah-felak',
    category: 'surah',
    title: { tr: '113. Felak Suresi', en: '113. Surah Al-Falaq', ar: 'سورة الفلق (١١٣)', ru: '113. Сура Аль-Фалак' },
    usage: { tr: 'Korunma (Muavvizeteyn) surelerinden ilki (5 ayet).', en: 'First of the two protection Surahs (5 verses).', ar: 'أولى المعوذتين (٥ آيات).', ru: 'Первая из защитных сур (5 аятов).' },
    arabic: SHORT_ZAMMI_SURAHS[2].arabic,
    transliteration: SHORT_ZAMMI_SURAHS[2].translit,
    meaning: SHORT_ZAMMI_SURAHS[2].meaning,
    audioSpec: { surah: 113, startAyah: 1, endAyah: 5, includeBesmele: true },
  },
  {
    id: 'surah-nas',
    category: 'surah',
    title: { tr: '114. Nâs Suresi', en: '114. Surah An-Nas', ar: 'سورة الناس (١١٤)', ru: '114. Сура Ан-Нас' },
    usage: { tr: 'Kur’an’ın son suresi (6 ayet).', en: 'Final Surah of the Holy Quran (6 verses).', ar: 'آخر سورة في القرآن (٦ آيات).', ru: 'Заключительная сура Корана (6 аятов).' },
    arabic: SHORT_ZAMMI_SURAHS[3].arabic,
    transliteration: SHORT_ZAMMI_SURAHS[3].translit,
    meaning: SHORT_ZAMMI_SURAHS[3].meaning,
    audioSpec: { surah: 114, startAyah: 1, endAyah: 6, includeBesmele: true },
  },
];

// ============================================================================
// NAMAZIN ŞARTLARI, RÜKÜNLERİ VE FIKIH KURALLARI
// ============================================================================

export const FIQH_RULES_CARDS: FiqhRuleCard[] = [
  {
    id: 'dis-farzlar',
    title: { tr: 'Namazın Dışındaki 6 Farz (Şartları)', en: '6 Outer Conditions of Prayer (Shurut)', ar: 'شروط الصلاة الستة (خارجها)', ru: '6 внешних условий намаза (Шурут)' },
    subtitle: { tr: 'Namaza başlamadan önce bulunması gereken şartlar', en: 'Requirements fulfilled before beginning prayer', ar: 'أمور يجب توفرها قبل الدخول في الصلاة', ru: 'Условия, выполняемые до начала намаза' },
    items: [
      { tr: '1. Hadesten Taharet: Abdestsiz ise abdest, cünüp/hayız/nifas ise gusül almak.', en: '1. Purity from ritual impurity (Wudu or Ghusl).', ar: '١. الطهارة من الحدث (الوضوء أو الغسل).', ru: '1. Очищение от осквернения (вуду или гусль).' },
      { tr: '2. Necasetten Taharet: Bedenin, elbisenin ve namaz kılınacak yerin temiz olması.', en: '2. Purity from physical filth on body, clothes, and place.', ar: '٢. الطهارة من النجاسة في البدن والثوب والمكان.', ru: '2. Чистота тела, одежды и места молитвы.' },
      { tr: '3. Setr-i Avret: Erkeklerde göbek ile diz kapağı arası (diz dahil), kadınlarda yüz, el ve ayaklar hariç tüm bedenin örtülmesi.', en: '3. Covering the Awrah properly.', ar: '٣. ستر العورة.', ru: '3. Покрытие аврата (у мужчин от пупка до колен, у женщин всё тело кроме лица, кистей и стоп).' },
      { tr: '4. İstikbal-i Kıble: Kâbe-i Muazzama yönüne dönmek.', en: '4. Facing the Qibla (Kaaba).', ar: '٤. استقبال القبلة.', ru: '4. Обращение лицом к Кибле.' },
      { tr: '5. Vakit: Kılınacak namazın vaktinin girmiş olması.', en: '5. Entering of the prayer time.', ar: '٥. دخول وقت الصلاة.', ru: '5. Наступление времени данного намаза.' },
      { tr: '6. Niyet: Hangi namazı kıldığını kalben bilip kastetmek.', en: '6. Sincere intention (Niyyah) in the heart.', ar: '٦. النية في القلب.', ru: '6. Искреннее намерение в сердце.' },
    ],
  },
  {
    id: 'ic-farzlar',
    title: { tr: 'Namazın İçindeki 6 Farz (Rükünleri)', en: '6 Inner Pillars of Prayer (Arkan)', ar: 'أركان الصلاة الستة (داخلها)', ru: '6 внутренних столпов намаза (Аркан)' },
    subtitle: { tr: 'Namaz içinde mutlaka yerine getirilmesi gereken temel rükünler', en: 'Essential pillars performed inside the prayer', ar: 'الأفعال الأساسية التي تقوم عليها الصلاة', ru: 'Обязательные действия внутри самого намаза' },
    items: [
      { tr: '1. İftitah Tekbiri: Namaza “Allâhu Ekber” diyerek başlamak.', en: '1. Opening Takbir (Allahu Akbar).', ar: '١. تكبيرة الإحرام.', ru: '1. Вступительный такбир (Аллаху Акбар).' },
      { tr: '2. Kıyam: Gücü yetenlerin namazı ayakta kılması.', en: '2. Standing upright (Qiyam) if physically able.', ar: '٢. القيام للقادر.', ru: '2. Стояние (Кыям) для тех, кто в состоянии стоять.' },
      { tr: '3. Kıraat: Ayakta Kur’an-ı Kerim’den ayet okumak.', en: '3. Recitation of Quran while standing.', ar: '٣. القراءة من القرآن.', ru: '3. Чтение Корана в положении стоя.' },
      { tr: '4. Rükû: Elleri dizlere eriştirecek kadar eğilmek.', en: '4. Bowing (Ruku).', ar: '٤. الركوع.', ru: '4. Поясной поклон (Руку).' },
      { tr: '5. Sücûd: Her rekatta alın, burun, eller, dizler ve ayak uçlarını yere koyarak iki kez secde etmek.', en: '5. Two Prostrations (Sujud) in each rakat.', ar: '٥. السجود مرتين في كل ركعة.', ru: '5. Два земных поклона (Саджда) в каждом ракаате.' },
      { tr: '6. Ka’de-i Ahîre: Namazın sonunda Ettehiyyâtü okuyacak kadar oturmak.', en: '6. Final Sitting (Ka’dah Akhirah) long enough to recite Tashahhud.', ar: '٦. القعدة الأخيرة مقدار التشهد.', ru: '6. Заключительное сидение (длительностью с чтение Ат-Тахията).' },
    ],
  },
  {
    id: 'sehiv-secdesi',
    title: { tr: 'Sehiv Secdesi (Yanılma Secdesi)', en: 'Sujud as-Sahw (Prostration of Forgetfulness)', ar: 'سجود السهو', ru: 'Саджа-саху (Земные поклоны при забывчивости)' },
    subtitle: { tr: 'Bir vacibin unutularak terk edilmesi veya farzın geciktirilmesi halinde yapılır', en: 'Performed when a Wajib act is accidentally omitted or a pillar is delayed', ar: 'يُؤدى عند ترك واجب سهواً أو تأخير ركن', ru: 'Совершается при случайном пропуске ваджиба или задержке рукна' },
    items: [
      { tr: '• Ne zaman gerekir? İlk oturuşu unutmak, Fatiha’yı unutup sureye geçmek, Vitirde Kunut duasını unutmak, sesli/sessiz okumayı karıştırmak gibi durumlarda.', en: '• When needed: Forgetting the 1st sitting, skipping Al-Fatiha or Qunut in Witr, etc.', ar: '• سببه: نسيان القعدة الأولى أو القنوت أو تكرار ركن سهواً.', ru: '• Причины: забыли 1-е сидение, пропустили Аль-Фатиху или Кунут в Витре.' },
      { tr: '• Nasıl yapılır? Son oturuşta sadece Ettehiyyâtü okunur; ardından sağ tarafa (veya iki tarafa) selam verilip 2 kez secde edilir.', en: '• How to perform: In the final sitting recite At-Tahiyyat only, give Salam to the right, perform 2 prostrations, then recite Tahiyyat, Salli-Barik, Rabbana, and finish with Salam.', ar: '• كيفيته: يُقرأ التشهد في القعدة الأخيرة، ثم يُسلَّم عن اليمين ويُسجد سجدتين، ثم يُقرأ التشهد والصلاة الإبراهيمية ويُسلَّم.', ru: '• Как совершается: в последнем сидении читается Ат-Тахият, затем даётся салам направо, совершаются 2 земных поклона, снова читаются Тахият, Салават, Раббана и завершается намаз саламом.' },
      { tr: '• İmamın arkasında (cemaatte) yanılan kişi tek başına sehiv secdesi yapmaz; imama uyar.', en: '• When praying behind an Imam, follow the Imam rather than doing individual Sujud as-Sahw.', ar: '• المأموم يتابع الإمام في سجود السهو.', ru: '• Молящийся за имамом следует за ним и не делает саджа-саху отдельно.' },
    ],
  },
  {
    id: 'cemaat-seferi',
    title: { tr: 'Cemaat, Mesbuk ve Seferi Namazı', en: 'Congregation, Joining Late & Traveler Prayer', ar: 'الجماعة والمسبوق وصلاة المسافر', ru: 'Джамаат, опоздание к намазу и намаз путника' },
    subtitle: { tr: 'Günlük hayatta en çok karşılaşılan fıkıh uygulamaları', en: 'Practical rulings encountered daily', ar: 'أحكام عملية متكررة في الحياة اليومية', ru: 'Часто встречающиеся практические правила' },
    items: [
      { tr: '• İmama Yetişmek (Mesbuk): İmam rükûda iken yetişip rükûya katılan kimse o rekata yetişmiş sayılır. İmam selam verince kalkıp kaçırdığı rekatları tamamlar.', en: '• Joining late: Catching the Imam in Ruku counts as catching that rakat. Complete missed rakats after the Imam says Salam.', ar: '• المسبوق: من أدرك الإمام في الركوع فقد أدرك الركعة، ويقضي ما فاته بعد سلام الإمام.', ru: '• Опоздавший (Масбук): заставший имама в поясном поклоне (руку) успел на этот ракаат. Пропущенные ракааты восполняются после салама имама.' },
      { tr: '• Seferi (Yolcu) Namazı: 90 km ve üzeri yolculuğa çıkan kimse, 15 günden az kalacağı yerde 4 rekatlık farzları (Öğle, İkindi, Yatsı) 2 rekat olarak kılar. Sabah (2), Akşam (3) ve Vitir (3) değişmez.', en: '• Traveler (Musafir): On a journey ≥ 90 km staying < 15 days, 4-rakat Fards (Dhuhr, Asr, Isha) shorten to 2 rakats.', ar: '• صلاة المسافر: تُقصر الرباعية (الظهر والعصر والعشاء) إلى ركعتين في السفر (نحو ٩٠ كم).', ru: '• Намаз путника (Мусафира): в пути от 90 км (при пребывании менее 15 дней) 4-ракаатные фарды сокращаются до 2 ракаатов.' },
      { tr: '• Gücü Yetmeyenin Namazı: Ayakta duramayan oturarak, oturamayan sırt üstü ima (baş işareti) ile namazını kılar; namaz hiçbir halde terk edilmez.', en: '• Seated Prayer: One unable to stand prays sitting; prayer is never abandoned due to physical hardship.', ar: '• صلاة المريض: من عجز عن القيام صلى جالساً، ومن عجز فبالإيماء.', ru: '• Больной совершает намаз сидя или знаками головы; намаз не оставляется ни при каких обстоятельствах.' },
    ],
  },
];

export const RULING_LABELS: Record<GuideRuling, LocalizedText> = {
  farz: { tr: 'Farz', en: 'Fard (Obligatory)', ar: 'فرض', ru: 'Фард (Обязательно)' },
  vacip: { tr: 'Vacip', en: 'Wajib (Required)', ar: 'واجب', ru: 'Ваджиб (Необходимо)' },
  sunnet: { tr: 'Sünnet', en: 'Sunnah', ar: 'سنة', ru: 'Сунна' },
};
