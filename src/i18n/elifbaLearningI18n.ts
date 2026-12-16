import { AppLanguage } from './languages';
import {
  ElifBaLesson,
  ElifBaLetter,
  MakhrajGroup,
  TajwidRule,
  VakifSign,
} from '../data/elifbaAndQuranLearningData';

const MAKHRAJ_LABELS: Record<MakhrajGroup, Partial<Record<AppLanguage, string>>> = {
  'Boğaz': {
    tr: 'Boğaz',
    en: 'Throat',
    ru: 'Гортань',
    ar: 'الحلق',
    ur: 'حلق',
    az: 'Boğaz',
    uz: 'Halqum',
    bs: 'Grlo',
    de: 'Kehle',
    fr: 'Gorge',
    id: 'Tenggorokan',
    es: 'Garganta',
  },
  'Dil Kökü': {
    tr: 'Dil Kökü',
    en: 'Back of Tongue',
    ru: 'Корень языка',
    ar: 'أقصى اللسان',
    ur: 'زبان کی جڑ',
    az: 'Dil kökü',
    uz: 'Til ildizi',
    bs: 'Korijen jezika',
    de: 'Zungengrund',
    fr: 'Racine de la langue',
    id: 'Pangkal Lidah',
    es: 'Raíz de la lengua',
  },
  'Dil Ortası': {
    tr: 'Dil Ortası',
    en: 'Middle of Tongue',
    ru: 'Середина языка',
    ar: 'وسط اللسان',
    ur: 'زبان کا درمیانی حصہ',
    az: 'Dil ortası',
    uz: 'Til o‘rtasi',
    bs: 'Sredina jezika',
    de: 'Zungenmitte',
    fr: 'Milieu de la langue',
    id: 'Tengah Lidah',
    es: 'Centro de la lengua',
  },
  'Dil Ucu': {
    tr: 'Dil Ucu',
    en: 'Tip of Tongue',
    ru: 'Кончик языка',
    ar: 'طرف اللسان',
    ur: 'زبان کی نوک',
    az: 'Dil ucu',
    uz: 'Til uchi',
    bs: 'Vrh jezika',
    de: 'Zungenspitze',
    fr: 'Pointe de la langue',
    id: 'Ujung Lidah',
    es: 'Punta de la lengua',
  },
  'Dudak': {
    tr: 'Dudak',
    en: 'Lips',
    ru: 'Губы',
    ar: 'الشفتان',
    ur: 'ہونٹ',
    az: 'Dodaq',
    uz: 'Lablar',
    bs: 'Usne',
    de: 'Lippen',
    fr: 'Lèvres',
    id: 'Bibir',
    es: 'Labios',
  },
  'Geniz / Boşluk': {
    tr: 'Geniz / Boşluk',
    en: 'Oral & Nasal Cavity',
    ru: 'Полость рта и горла',
    ar: 'الجوف والخيشوم',
    ur: 'جوف و خیشوم',
    az: 'Ağız / Boşluq',
    uz: 'Og‘iz bo‘shlig‘i',
    bs: 'Usna duplja',
    de: 'Mund- und Rachenraum',
    fr: 'Cavité buccale',
    id: 'Rongga Mulut',
    es: 'Cavidad bucal',
  },
};

export function getLocalizedMakhraj(makhraj: MakhrajGroup, lang: AppLanguage): string {
  const row = MAKHRAJ_LABELS[makhraj];
  return row?.[lang] ?? row?.en ?? makhraj;
}

interface LetterLocaleEntry {
  name: string;
  hint: string;
  harakas?: { fetha: string; kesra: string; damma: string; cezm: string };
}

const LETTERS_LOCALE: Record<
  string,
  Partial<Record<'en' | 'ru' | 'ar' | 'ur' | 'az' | 'uz' | 'bs' | 'de' | 'fr' | 'id' | 'es', LetterLocaleEntry>>
> = {
  elif: {
    en: { name: 'Alif', hint: 'Pronounced lightly from the open throat/mouth cavity. Takes a glottal Hamzah sound with vowels, and elongates when unvowelled.', harakas: { fetha: 'A / E', kesra: 'I', damma: 'U', cezm: 'Elongate' } },
    ru: { name: 'Алиф', hint: 'Произносится мягко из полости горла и рта. С огласовкой звучит как хамза, без огласовки тянет предыдущий звук.', harakas: { fetha: 'А / Э', kesra: 'И', damma: 'У', cezm: 'Тянуть' } },
    ar: { name: 'ألف', hint: 'يخرج من الجوف بلطف. يُنطق همزةً إذا تحرك، ويمدّ الحرف الذي قبله إذا سكن.', harakas: { fetha: 'أَ', kesra: 'إِ', damma: 'أُ', cezm: 'مدّ' } },
    ur: { name: 'الف', hint: 'منہ اور حلق کے خلا سے ادا ہوتا ہے۔ حرکت کے ساتھ ہمزہ کی آواز دیتا ہے اور ساکن ہو تو مد کرتا ہے۔', harakas: { fetha: 'اَ', kesra: 'اِ', damma: 'اُ', cezm: 'مد' } },
    az: { name: 'Əlif', hint: 'Boğaz boşluğundan incə çıxır. Hərəkəli olduqda Həmzə səsi verir, hərəkəsiz isə əvvəlki hərfi uzadır.', harakas: { fetha: 'Ə / E', kesra: 'İ', damma: 'Ü', cezm: 'Uzatma' } },
    uz: { name: 'Alif', hint: 'Og‘iz bo‘shlig‘idan yumshoq chiqadi. Harakatli bo‘lsa hamza tovushini oladi, harakatsiz bo‘lsa cho‘zadi.', harakas: { fetha: 'A / E', kesra: 'I', damma: 'U', cezm: 'Cho‘zish' } },
  },
  be: {
    en: { name: 'Ba', hint: 'Soft lip letter pronounced by gently closing both lips together. Has a single dot below.', harakas: { fetha: 'Ba', kesra: 'Bi', damma: 'Bu', cezm: 'Ab' } },
    ru: { name: 'Ба', hint: 'Мягкий губной звук, образуется при лёгком смыкании губ. Одна точка внизу.', harakas: { fetha: 'Ба', kesra: 'Би', damma: 'Бу', cezm: 'Аб' } },
    ar: { name: 'باء', hint: 'حرف شفوي مرقق يخرج بانطباق الشفتين بلطف، وتحته نقطة واحدة.', harakas: { fetha: 'بَ', kesra: 'بِ', damma: 'بُ', cezm: 'أَبْ' } },
    ur: { name: 'با', hint: 'دونوں ہونٹوں کو نرمی سے ملا کر ادا ہوتا ہے۔ اس کے نیچے ایک نقطہ ہوتا ہے۔', harakas: { fetha: 'بَ', kesra: 'بِ', damma: 'بُ', cezm: 'اَبْ' } },
    az: { name: 'Bə', hint: 'İki dodağın yüngülcə toxunması ilə çıxan incə hərfdir. Altında bir nöqtə var.' },
    uz: { name: 'Ba', hint: 'Ikki labning yengil tegishi bilan talaffuz qilinadigan yumshoq harf. Ostida bitta nuqta bor.' },
  },
  te: {
    en: { name: 'Ta', hint: 'Light sound formed by touching the tip of the tongue to the base of the upper front teeth. Two dots above.', harakas: { fetha: 'Ta', kesra: 'Ti', damma: 'Tu', cezm: 'At' } },
    ru: { name: 'Та', hint: 'Мягкий звук: кончик языка касается основания верхних передних зубов. Две точки сверху.', harakas: { fetha: 'Та', kesra: 'Ти', damma: 'Ту', cezm: 'Ат' } },
    ar: { name: 'تاء', hint: 'حرف مرقق يخرج من طرف اللسان مع أصول الثنايا العليا، وفوقه نقطتان.' },
    ur: { name: 'تا', hint: 'زبان کی نوک کو اوپر کے سامنے والے دانتوں کی جڑ سے لگا کر ادا ہوتا ہے۔ اوپر دو نقطے ہیں۔' },
    az: { name: 'Tə', hint: 'Dil ucunun üst ön dişlərin kökünə toxunması ilə incə oxunur. Üstündə iki nöqtə var.' },
    uz: { name: 'Ta', hint: 'Til uchini yuqori old tishlar ildiziga tegizib yumshoq aytiladi. Ustida ikkita nuqta bor.' },
  },
  se: {
    en: { name: 'Tha (Interdental)', hint: 'Interdental soft "th" (as in "think"): lightly touch the tip of the tongue to the edge of the upper front teeth. Three dots above.', harakas: { fetha: 'Tha', kesra: 'Thi', damma: 'Thu', cezm: 'Ath' } },
    ru: { name: 'Са (Межзубная)', hint: 'Межзубный мягкий звук: кончик языка слегка касается края верхних резцов (как англ. th в think). Три точки сверху.', harakas: { fetha: 'Са', kesra: 'Си', damma: 'Су', cezm: 'Ас' } },
    ar: { name: 'ثاء', hint: 'حرف لثوي مرقق يخرج من طرف اللسان مع أطراف الثنايا العليا، وفوقه ثلاث نقاط.' },
    ur: { name: 'ثا', hint: 'زبان کی نوک کو اوپر کے دانتوں کے کنارے سے نرمی سے ملا کر ادا ہوتا ہے۔ اوپر تین نقطے ہیں۔' },
    az: { name: 'Sə (Pəltək)', hint: 'Pəltək hərfdir: dil ucu üst ön dişlərin kənarına yüngülcə toxundurulur. Üstündə üç nöqtə var.' },
    uz: { name: 'Sa (Chuchuk)', hint: 'Til uchi yuqori old tishlar uchiga yengil tegib talaffuz qilinadi. Ustida uchta nuqta bor.' },
  },
  cim: {
    en: { name: 'Jim', hint: 'Clear "J" sound (as in "jar") formed with the middle of the tongue against the upper palate. One dot inside.', harakas: { fetha: 'Ja', kesra: 'Ji', damma: 'Ju', cezm: 'Aj' } },
    ru: { name: 'Джим', hint: 'Чёткий звук «Дж»: середина языка прижимается к верхнему нёбу. Одна точка внутри.', harakas: { fetha: 'Джа', kesra: 'Джи', damma: 'Джу', cezm: 'Адж' } },
    ar: { name: 'جيم', hint: 'يخرج من وسط اللسان مع ما يحاذيه من الحنك الأعلى، وفي وسطه نقطة واحدة.' },
    ur: { name: 'جیم', hint: 'زبان کے درمیانی حصے کو اوپر کے تالو سے لگا کر ادا ہوتا ہے۔ درمیان میں ایک نقطہ ہے۔' },
    az: { name: 'Cim', hint: 'Dil ortasının üst damağa toxunması ilə aydın C səsi ilə oxunur. İçində bir nöqtə var.' },
    uz: { name: 'Jim', hint: 'Til o‘rtasi yuqori tanglayga tegib aniq J tovushini beradi. Ichida bitta nuqta bor.' },
  },
  ha: {
    en: { name: 'Ha (Middle Throat)', hint: 'Crisp, airy "H" squeezed gently from the middle of the throat without raspiness. No dots.', harakas: { fetha: 'Ha', kesra: 'Hi', damma: 'Hu', cezm: 'Ah' } },
    ru: { name: 'Ха (Гортанная)', hint: 'Чистый, придыхательный звук из середины гортани без хрипа. Без точек.', harakas: { fetha: 'Ха', kesra: 'Хи', damma: 'Ху', cezm: 'Ах' } },
    ar: { name: 'حاء', hint: 'حرف حلقي مرقق يخرج من وسط الحلق بصفاء ونعومة، وليس عليه نقاط.' },
    ur: { name: 'حا', hint: 'حلق کے درمیانی حصے سے صاف ہوا کے ساتھ ادا ہوتا ہے۔ اس پر کوئی نقطہ نہیں۔' },
    az: { name: 'Ha (Boğaz)', hint: 'Boğazın ortasından xırıltısız, təmiz nəfəslə çıxır. Nöqtəsizdir.' },
    uz: { name: 'Ha (Bo‘g‘iz)', hint: 'Halqum o‘rtasidan xirillashsiz, toza nafas bilan chiqadi. Nuqtasiz.' },
  },
  hi: {
    en: { name: 'Kha (Heavy)', hint: 'Heavy, slightly raspy sound from the upper throat (like German "ch" in Bach). One dot above.', harakas: { fetha: 'Kha', kesra: 'Khi', damma: 'Khu', cezm: 'Akh' } },
    ru: { name: 'Ха (Твёрдая)', hint: 'Твёрдый звук из верхней части гортани с лёгким хрипом. Одна точка сверху.', harakas: { fetha: 'Ха', kesra: 'Хы', damma: 'Ху', cezm: 'Ах' } },
    ar: { name: 'خاء', hint: 'حرف مفخم يخرج من أدنى الحلق مع شيء من البحة، وفوقه نقطة واحدة.' },
    ur: { name: 'خا', hint: 'حلق کے اوپری حصے سے پر (موٹی) آواز کے ساتھ نکلتا ہے۔ اوپر ایک نقطہ ہے۔' },
    az: { name: 'Xı (Qalın)', hint: 'Boğazın üst hissəsindən qalın və yüngül xırıltı ilə çıxır. Üstündə bir nöqtə var.' },
    uz: { name: 'Xo (Yo‘g‘on)', hint: 'Halqumning yuqori qismidan yo‘g‘on chiqadi. Ustida bitta nuqta bor.' },
  },
  dal: {
    en: { name: 'Dal', hint: 'Light "D" sound with the tongue tip touching the base of the upper front teeth. Does not connect to the next letter.', harakas: { fetha: 'Da', kesra: 'Di', damma: 'Du', cezm: 'Ad' } },
    ru: { name: 'Даль', hint: 'Мягкий звук «Д»: кончик языка касается основания верхних зубов. Не соединяется со следующей буквой.', harakas: { fetha: 'Да', kesra: 'Ди', damma: 'Ду', cezm: 'Ад' } },
    ar: { name: 'دال', hint: 'حرف مرقق يخرج من طرف اللسان وأصول الثنايا العليا، ولا يتصل بما بعده.' },
    ur: { name: 'دال', hint: 'زبان کی نوک اوپر کے سامنے والے دانتوں کی جڑ سے لگتی ہے۔ اگلے حرف سے نہیں ملتا۔' },
    az: { name: 'Dal', hint: 'İncə D səsidir; özündən sonrakı hərfə birləşmir.' },
    uz: { name: 'Dol', hint: 'Ingichka D tovushi; keyingi harfga ulanmaydi.' },
  },
  zel: {
    en: { name: 'Dhal (Interdental)', hint: 'Voiced interdental "th" (as in "this"): tip of the tongue touches the edge of the upper front teeth. Does not connect forward.', harakas: { fetha: 'Dha', kesra: 'Dhi', damma: 'Dhu', cezm: 'Adh' } },
    ru: { name: 'Заль (Межзубная)', hint: 'Звонкий межзубный звук (как англ. th в this). Не соединяется со следующей буквой.', harakas: { fetha: 'За', kesra: 'Зи', damma: 'Зу', cezm: 'Аз' } },
    ar: { name: 'ذال', hint: 'حرف لثوي مرقق يخرج من طرف اللسان مع أطراف الثنايا العليا، ولا يتصل بما بعده.' },
    ur: { name: 'ذال', hint: 'زبان کی نوک کو اوپر کے دانتوں کے کنارے سے ملا کر نرم ز کی طرح ادا ہوتا ہے۔' },
    az: { name: 'Zəl (Pəltək)', hint: 'Pəltək və incə Z səsidir. Sonrakı hərfə birləşmir.' },
    uz: { name: 'Zol (Chuchuk)', hint: 'Til uchi tishlarga tegib chiqadigan yumshoq Z tovushi. Keyingi harfga ulanmaydi.' },
  },
  ra: {
    en: { name: 'Ra', hint: 'Heavy with Fatha/Damma (Ra/Ru), light with Kasra (Ri). Does not connect to the next letter.', harakas: { fetha: 'Ra', kesra: 'Ri', damma: 'Ru', cezm: 'Ar' } },
    ru: { name: 'Ра', hint: 'Твёрдая при фатхе и дамме (Ра/Ру), мягкая при кясре (Ри). Не соединяется со следующей буквой.', harakas: { fetha: 'Ра', kesra: 'Ри', damma: 'Ру', cezm: 'Ар' } },
    ar: { name: 'راء', hint: 'حرف يُفخّم في الفتح والضم ويُرقّق في الكسر، ولا يتصل بما بعده.' },
    ur: { name: 'را', hint: 'زبر اور پیش کے ساتھ موٹا اور زیر کے ساتھ باریک پڑھا جاتا ہے۔' },
    az: { name: 'Ra', hint: 'Üstün və ötrədə qalın, əsrədə incə oxunur. Sonrakı hərfə birləşmir.' },
    uz: { name: 'Ro', hint: 'Fatha va zammada yo‘g‘on, kasrada ingichka o‘qiladi. Keyingi harfga ulanmaydi.' },
  },
  ze: {
    en: { name: 'Zay', hint: 'Sharp, clear "Z" sound. Single dot above and does not connect to the following letter.', harakas: { fetha: 'Za', kesra: 'Zi', damma: 'Zu', cezm: 'Az' } },
    ru: { name: 'Зай', hint: 'Чёткий, звонкий звук «З». Одна точка сверху, не соединяется со следующей буквой.', harakas: { fetha: 'За', kesra: 'Зи', damma: 'Зу', cezm: 'Аз' } },
    ar: { name: 'زاي', hint: 'حرف مرقق بصوت صفير واضح، فوقه نقطة واحدة ولا يتصل بما بعده.' },
    ur: { name: 'زا', hint: 'تیز اور صاف ز کی آواز، اوپر ایک نقطہ اور اگلے حرف سے نہیں ملتا۔' },
    az: { name: 'Zə (Zay)', hint: 'Kəskin və incə Z səsidir. Birləşməz.' },
    uz: { name: 'Zoy', hint: 'O‘tkir va ingichka Z tovushi. Keyingi harfga ulanmaydi.' },
  },
  sin: {
    en: { name: 'Sin (Light)', hint: 'Light, whistling "S" letter with three teeth and no dots.', harakas: { fetha: 'Sa', kesra: 'Si', damma: 'Su', cezm: 'As' } },
    ru: { name: 'Син (Мягкая)', hint: 'Мягкий свистящий звук «С», имеет три зубца и не имеет точек.', harakas: { fetha: 'Са', kesra: 'Си', damma: 'Су', cezm: 'Ас' } },
    ar: { name: 'سين', hint: 'حرف مرقق مهموس بصوت صفير لطيف، له ثلاثة أسنان دون نقاط.' },
    ur: { name: 'سین', hint: 'باریک س کی آواز، تین دندانے اور کوئی نقطہ نہیں۔' },
    az: { name: 'Sin', hint: 'İncə və kəskin S hərfidir, nöqtəsizdir.' },
    uz: { name: 'Sin', hint: 'Ingichka S harfi, nuqtasiz.' },
  },
  'sin-sh': {
    en: { name: 'Shin', hint: 'Pronounced like "sh" in "shine". Shaped like Sin with three dots above.', harakas: { fetha: 'Sha', kesra: 'Shi', damma: 'Shu', cezm: 'Ash' } },
    ru: { name: 'Шин', hint: 'Звук «Ш», похожа на Син, но с тремя точками сверху.', harakas: { fetha: 'Ша', kesra: 'Ши', damma: 'Шу', cezm: 'Аш' } },
    ar: { name: 'شين', hint: 'يخرج من وسط اللسان بصوت متفشٍّ، وفوقه ثلاث نقاط.' },
    ur: { name: 'شین', hint: 'ش کی آواز کے ساتھ زبان کے درمیان سے ادا ہوتا ہے، اوپر تین نقطے ہیں۔' },
    az: { name: 'Şin', hint: 'Ş səsidir. Üstündə üç nöqtə var.' },
    uz: { name: 'Shin', hint: 'Sh tovushi. Ustida uchta nuqta bor.' },
  },
  sad: {
    en: { name: 'Sad (Heavy)', hint: 'Heavy, full-mouthed whistling "S" letter with no dots.', harakas: { fetha: 'Sa', kesra: 'Si', damma: 'Su', cezm: 'As' } },
    ru: { name: 'Сад (Твёрдая)', hint: 'Твёрдый, глубокий свистящий звук «С», произносится с полным ртом. Без точек.', harakas: { fetha: 'Са', kesra: 'Сы', damma: 'Су', cezm: 'Ас' } },
    ar: { name: 'صاد', hint: 'حرف مفخم مستعلٍ ومطبق بصوت صفير قوي، وليس عليه نقاط.' },
    ur: { name: 'صاد', hint: 'منہ بھر کر موٹی س کی آواز سے ادا ہوتا ہے۔ کوئی نقطہ نہیں۔' },
    az: { name: 'Sad (Qalın)', hint: 'Qalın və ağız boşluğunu dolduran S hərfidir.' },
    uz: { name: 'Sod (Yo‘g‘on)', hint: 'Og‘iz to‘la chiqadigan yo‘g‘on S harfi.' },
  },
  dad: {
    en: { name: 'Dad (Heavy)', hint: 'Heavy, deep "D" formed by pressing the side of the tongue against the upper molars. One dot above.', harakas: { fetha: 'Da', kesra: 'Di', damma: 'Du', cezm: 'Ad' } },
    ru: { name: 'Дад (Твёрдая)', hint: 'Твёрдый, глубокий звук «Д»: боковой край языка прижимается к верхним коренным зубам. Одна точка сверху.', harakas: { fetha: 'Да', kesra: 'Ды', damma: 'Ду', cezm: 'Ад' } },
    ar: { name: 'ضاد', hint: 'حرف مفخم يخرج من حافة اللسان مع الأضراس العليا، وفوقه نقطة واحدة.' },
    ur: { name: 'ضاد', hint: 'زبان کے کنارے کو اوپر کی داڑھوں سے لگا کر موٹی د کی طرح ادا ہوتا ہے۔' },
    az: { name: 'Dad (Qalın)', hint: 'Dil yanının üst azı dişlərinə söykənməsi ilə çıxan qalın D hərfidir.' },
    uz: { name: 'Zod / Dod (Yo‘g‘on)', hint: 'Til chetini yuqori oziq tishlarga tirab aytiladigan yo‘g‘on harf.' },
  },
  ti: {
    en: { name: 'Ta (Heavy)', hint: 'Strong, emphatic "T" formed by pressing the tongue tip firmly against the front upper palate.', harakas: { fetha: 'Ta', kesra: 'Ti', damma: 'Tu', cezm: 'At' } },
    ru: { name: 'Та (Твёрдая)', hint: 'Твёрдый, эмфатический звук «Т»: кончик языка плотно прижимается к переднему нёбу.', harakas: { fetha: 'Та', kesra: 'Ты', damma: 'Ту', cezm: 'Ат' } },
    ar: { name: 'طاء', hint: 'أقوى حروف التفخيم؛ يخرج من طرف اللسان مع أصول الثنايا العليا.' },
    ur: { name: 'طا', hint: 'زبان کی نوک کو اوپر کے تالو سے مضبوطی سے لگا کر موٹی ت ادا ہوتی ہے۔' },
    az: { name: 'Tı (Qalın)', hint: 'Dil ucunun ön damağa güclə basması ilə çıxan qalın T hərfidir.' },
    uz: { name: 'To (Yo‘g‘on)', hint: 'Til uchi yuqori tanglayga qattiq tegib chiqadigan yo‘g‘on T harfi.' },
  },
  zi: {
    en: { name: 'Za (Heavy Interdental)', hint: 'Heavy, emphatic interdental "th/z" with the tongue tip touching the upper teeth while raising the back of the tongue.', harakas: { fetha: 'Za', kesra: 'Zi', damma: 'Zu', cezm: 'Az' } },
    ru: { name: 'За (Твёрдая межзубная)', hint: 'Твёрдый межзубный звук «З»: кончик языка касается верхних зубов, задняя часть приподнята.', harakas: { fetha: 'За', kesra: 'Зы', damma: 'Зу', cezm: 'Аз' } },
    ar: { name: 'ظاء', hint: 'حرف لثوي مفخم ومطبق يخرج من طرف اللسان مع أطراف الثنايا العليا.' },
    ur: { name: 'ظا', hint: 'زبان کی نوک اوپر کے دانتوں کے کنارے سے لگا کر موٹی آواز میں ادا ہوتا ہے۔' },
    az: { name: 'Zı (Qalın Pəltək)', hint: 'Qalın və pəltək Z hərfidir.' },
    uz: { name: 'Zo (Yo‘g‘on)', hint: 'Yo‘g‘on va tish orasidan chiqadigan Z harfi.' },
  },
  ayn: {
    en: { name: '‘Ayn', hint: 'Deep pharyngeal sound produced by gently constricting the middle of the throat.', harakas: { fetha: '‘A', kesra: '‘I', damma: '‘U', cezm: 'A‘' } },
    ru: { name: 'Айн', hint: 'Глубокий гортанный звук из середины глотки с лёгким сжатием связок.', harakas: { fetha: 'А’', kesra: 'И’', damma: 'У’', cezm: 'Аъ' } },
    ar: { name: 'عين', hint: 'حرف حلقي عميق يخرج من وسط الحلق باعتدال وانسياب.' },
    ur: { name: 'عین', hint: 'حلق کے درمیان کو ہلکا سا دبا کر گہری آواز سے نکالا جاتا ہے۔' },
    az: { name: 'Ayn', hint: 'Boğazın orta hissəsini yüngül sıxaraq çıxarılan dərin səsli hərfdir.' },
    uz: { name: 'Ayn', hint: 'Halqum o‘rtasidan chuqur chiqadigan harf.' },
  },
  gayn: {
    en: { name: 'Ghayn (Heavy)', hint: 'Heavy, soft gargled "Gh" sound from the top of the throat (like French "r"). One dot above.', harakas: { fetha: 'Gha', kesra: 'Ghi', damma: 'Ghu', cezm: 'Agh' } },
    ru: { name: 'Гайн (Твёрдая)', hint: 'Твёрдый мягко-хриплый звук «Г» из верхней части гортани. Одна точка сверху.', harakas: { fetha: 'Га', kesra: 'Ги', damma: 'Гу', cezm: 'Аг' } },
    ar: { name: 'غين', hint: 'حرف مفخم يخرج من أدنى الحلق، وفوقه نقطة واحدة.' },
    ur: { name: 'غین', hint: 'حلق کے اوپری حصے سے پر غ کی آواز سے ادا ہوتا ہے۔ اوپر ایک نقطہ ہے۔' },
    az: { name: 'Ğəyn (Qalın)', hint: 'Boğazın üstündən çıxan qalın Ğ səsidir.' },
    uz: { name: 'G‘ayn (Yo‘g‘on)', hint: 'Halqumning yuqori qismidan chiqadigan yo‘g‘on G‘ tovushi.' },
  },
  fe: {
    en: { name: 'Fa', hint: 'Light "F" formed by touching the upper front teeth to the inside of the lower lip. One dot above.', harakas: { fetha: 'Fa', kesra: 'Fi', damma: 'Fu', cezm: 'Af' } },
    ru: { name: 'Фа', hint: 'Мягкий звук «Ф»: верхние зубы касаются внутренней части нижней губы. Одна точка сверху.', harakas: { fetha: 'Фа', kesra: 'Фи', damma: 'Фу', cezm: 'Аф' } },
    ar: { name: 'فاء', hint: 'يخرج من باطن الشفة السفلى مع أطراف الثنايا العليا، وفوقه نقطة واحدة.' },
    ur: { name: 'فا', hint: 'اوپر کے سامنے والے دانتوں کو نچلے ہونٹ کے اندرونی حصے سے لگا کر ادا ہوتا ہے۔' },
    az: { name: 'Fə', hint: 'Üst ön dişlərin alt dodağın içinə toxunması ilə çıxan incə F hərfidir.' },
    uz: { name: 'Fa', hint: 'Yuqori tishlar pastki lab ichiga tegishi bilan chiqadigan F harfi.' },
  },
  kaf: {
    en: { name: 'Qaf (Heavy)', hint: 'Deep, heavy "Q" sound from the very back of the tongue against the soft palate. Two dots above.', harakas: { fetha: 'Qa', kesra: 'Qi', damma: 'Qu', cezm: 'Aq' } },
    ru: { name: 'Каф (Твёрдая)', hint: 'Глубокий твёрдый звук «К» от корня языка и мягкого нёба. Две точки сверху.', harakas: { fetha: 'Ка', kesra: 'Кы', damma: 'Ку', cezm: 'Ак' } },
    ar: { name: 'قاف', hint: 'حرف مفخم عميق يخرج من أقصى اللسان مع الحنك اللحمي، وفوقه نقطتان.' },
    ur: { name: 'قاف', hint: 'زبان کی جڑ کو نرم تالو سے لگا کر بھاری ق ادا ہوتا ہے۔ اوپر دو نقطے ہیں۔' },
    az: { name: 'Qaf (Qalın)', hint: 'Dil kökünün yumşaq damağa dəyməsi ilə çıxan qalın Q səsidir.' },
    uz: { name: 'Qof (Yo‘g‘on)', hint: 'Til ildizi yumshoq tanglayga tegib chiqadigan yo‘g‘on Q tovushi.' },
  },
  kef: {
    en: { name: 'Kaf (Light)', hint: 'Light "K" sound articulated slightly forward on the hard palate.', harakas: { fetha: 'Ka', kesra: 'Ki', damma: 'Ku', cezm: 'Ak' } },
    ru: { name: 'Кяф (Мягкая)', hint: 'Мягкий звук «К», образуется чуть ближе к твёрдому нёбу.', harakas: { fetha: 'Кя', kesra: 'Ки', damma: 'Ку', cezm: 'Ак' } },
    ar: { name: 'كاف', hint: 'حرف مرقق يخرج من أقصى اللسان أسفل مخرج القاف قليلاً مع الحنك الصلب.' },
    ur: { name: 'کاف', hint: 'زبان کی جڑ اور سخت تالو کے ملاپ سے باریک ک ادا ہوتا ہے۔' },
    az: { name: 'Kəf (İncə)', hint: 'Dil kökünün önündəki sərt damaqdan çıxarılan incə K səsidir.' },
    uz: { name: 'Kof (Ingichka)', hint: 'Qattiq tanglaydan chiqadigan ingichka K tovushi.' },
  },
  lam: {
    en: { name: 'Lam', hint: 'Flowing "L" letter pronounced by touching the tip/edge of the tongue to the upper gums.', harakas: { fetha: 'La', kesra: 'Li', damma: 'Lu', cezm: 'Al' } },
    ru: { name: 'Лям', hint: 'Мягкий плавный звук «Л»: кончик языка касается верхних дёсен.', harakas: { fetha: 'Ля', kesra: 'Ли', damma: 'Лю', cezm: 'Аль' } },
    ar: { name: 'لام', hint: 'يخرج من أدنى حافتي اللسان إلى منتهاها مع ما يحاذيها من اللثة العليا.' },
    ur: { name: 'لام', hint: 'زبان کے کنارے کو اوپر کے مسوڑھوں سے لگا کر نرم ل ادا ہوتا ہے۔' },
    az: { name: 'Lam', hint: 'Dil ucunun üst diş ətinə toxunması ilə çıxan axıcı L hərfidir.' },
    uz: { name: 'Lom', hint: 'Til uchi yuqori milkka tegib chiqadigan L harfi.' },
  },
  mim: {
    en: { name: 'Mim', hint: 'Lip letter "M" formed by gently closing both lips with slight nasal resonance.', harakas: { fetha: 'Ma', kesra: 'Mi', damma: 'Mu', cezm: 'Am' } },
    ru: { name: 'Мим', hint: 'Губной звук «М» с лёгким носовым оттенком при смыкании губ.', harakas: { fetha: 'Ма', kesra: 'Ми', damma: 'Му', cezm: 'Ам' } },
    ar: { name: 'ميم', hint: 'يخرج بانطباق الشفتين مع غنة لطيفة من الخيشوم.' },
    ur: { name: 'میم', hint: 'دونوں ہونٹوں کو ملا کر ناک میں ہلکی گونج کے ساتھ ادا ہوتا ہے۔' },
    az: { name: 'Mim', hint: 'İki dodağın qapanması ilə çıxan M hərfidir.' },
    uz: { name: 'Mim', hint: 'Ikki lab yopilishi bilan chiqadigan M harfi.' },
  },
  nun: {
    en: { name: 'Nun', hint: 'Nasal-supported "N" formed with the tongue tip touching the upper gum ridge. One dot inside.', harakas: { fetha: 'Na', kesra: 'Ni', damma: 'Nu', cezm: 'An' } },
    ru: { name: 'Нун', hint: 'Звук «Н» с лёгким носовым оттенком: кончик языка касается верхних дёсен. Одна точка внутри.', harakas: { fetha: 'На', kesra: 'Ни', damma: 'Ну', cezm: 'Ан' } },
    ar: { name: 'نون', hint: 'يخرج من طرف اللسان مع اللثة العليا مصحوباً بغنة لطيفة، وفوقه نقطة.' },
    ur: { name: 'نون', hint: 'زبان کی نوک اوپر کے مسوڑھوں سے لگا کر ناک کی ہلکی آواز کے ساتھ ادا ہوتا ہے۔' },
    az: { name: 'Nun', hint: 'Dil ucunun üst diş ətinə dəyməsi ilə çıxan N hərfidir.' },
    uz: { name: 'Nun', hint: 'Til uchi yuqori milkka tegib chiqadigan N harfi.' },
  },
  vav: {
    en: { name: 'Waw', hint: 'Pronounced "W" by rounding both lips forward. Also elongates a preceding Damma vowel. Does not connect forward.', harakas: { fetha: 'Wa', kesra: 'Wi', damma: 'Wu', cezm: 'Aw' } },
    ru: { name: 'Вау', hint: 'Губной звук «В/У» при округлении губ вперёд. После даммы служит буквой удлинения. Не соединяется дальше.', harakas: { fetha: 'Ва', kesra: 'Ви', damma: 'Ву', cezm: 'Ау' } },
    ar: { name: 'واو', hint: 'يخرج بضم الشفتين إلى الأمام، ويمدّ الضمة إذا جاء ساكناً، ولا يتصل بما بعده.' },
    ur: { name: 'واؤ', hint: 'دونوں ہونٹوں کو گول کر کے ادا ہوتا ہے اور پیش کے بعد مد کا کام دیتا ہے۔' },
    az: { name: 'Vav', hint: 'Dodaqların irəli yumrulanması ilə çıxan V səsidir. Birləşməz.' },
    uz: { name: 'Vov', hint: 'Lablarni oldinga cho‘zib chiqariladigan V tovushi. Keyingi harfga ulanmaydi.' },
  },
  he: {
    en: { name: 'Ha (Deep Throat)', hint: 'Soft, breathy "H" rising from the deepest part of the throat.', harakas: { fetha: 'Ha', kesra: 'Hi', damma: 'Hu', cezm: 'Ah' } },
    ru: { name: 'Ха (Глубокая)', hint: 'Мягкий, свободный выдох «Х» из самой глубины гортани.', harakas: { fetha: 'Ха', kesra: 'Хи', damma: 'Ху', cezm: 'Ах' } },
    ar: { name: 'هاء', hint: 'حرف مرقق يخرج من أقصى الحلق بنفَس رقيق سلس.' },
    ur: { name: 'ہا', hint: 'حلق کے سب سے نچلے حصے سے نرم سانس کے ساتھ ادا ہوتا ہے۔' },
    az: { name: 'He (Gözəl He)', hint: 'Boğazın ən dərinliyindən yumşaq çıxan H hərfidir.' },
    uz: { name: 'Ha (Yumshoq)', hint: 'Halqum tubidan yumshoq va nafasli chiqadigan H harfi.' },
  },
  lamelif: {
    en: { name: 'Lam-Alif', hint: 'Ligature of Lam + Alif. Read as elongated "La" or combined vowel according to its marks. Does not connect forward.', harakas: { fetha: 'Laa', kesra: 'Li-i', damma: 'Lu’', cezm: 'Illa' } },
    ru: { name: 'Лям-Алиф', hint: 'Сочетание букв Лям и Алиф. Читается как долгое «Ля/Ла». Не соединяется дальше.', harakas: { fetha: 'Ля', kesra: 'Ли-и', damma: 'Лю’', cezm: 'Илля' } },
    ar: { name: 'لام ألف', hint: 'حرف مركب من اللام والألف، يمدّ الفتحة بمقدار حركتين.' },
    ur: { name: 'لام الف', hint: 'لام اور الف کا مجموعہ ہے جو زبر کو کھینچ کر پڑھنے کے کام آتا ہے۔' },
    az: { name: 'Laməlif', hint: 'Lam və Əlif hərflərinin birləşməsidir.' },
    uz: { name: 'Lomalif', hint: 'Lom va Alif harflarining birikmasi.' },
  },
  ye: {
    en: { name: 'Ya', hint: 'Light "Y" from the middle of the tongue. Two dots below; elongates after a Kasra vowel.', harakas: { fetha: 'Ya', kesra: 'Yi', damma: 'Yu', cezm: 'Ay' } },
    ru: { name: 'Йа', hint: 'Мягкий звук «Й» от середины языка. Две точки внизу; после кясры служит буквой удлинения.', harakas: { fetha: 'Я', kesra: 'Йи', damma: 'Ю', cezm: 'Ай' } },
    ar: { name: 'ياء', hint: 'يخرج من وسط اللسان، وتحته نقطتان، ويمدّ الكسرة إذا سكن.' },
    ur: { name: 'یا', hint: 'زبان کے درمیانی حصے سے ادا ہوتا ہے۔ نیچے دو نقطے ہیں اور زیر کے بعد مد کرتا ہے۔' },
    az: { name: 'Yə', hint: 'Dil ortasından çıxan Y hərfidir. Altında iki nöqtə var.' },
    uz: { name: 'Ya', hint: 'Til o‘rtasidan chiqadigan Y harfi. Ostida ikkita nuqta bor.' },
  },
};

export function getLocalizedLetter(letter: ElifBaLetter, lang: AppLanguage): {
  name: string;
  shortName: string;
  phoneticHint: string;
  harakas: { fetha: string; kesra: string; damma: string; cezm: string };
} {
  if (lang === 'tr') {
    return {
      name: letter.nameTr,
      shortName: letter.nameTr.split(' ')[0],
      phoneticHint: letter.phoneticHint,
      harakas: {
        fetha: letter.harakaSamples.fetha.tr,
        kesra: letter.harakaSamples.kesra.tr,
        damma: letter.harakaSamples.damma.tr,
        cezm: letter.harakaSamples.cezm.tr,
      },
    };
  }
  const row = LETTERS_LOCALE[letter.id];
  const entry = row?.[lang as keyof typeof row] ?? row?.en;
  if (!entry) {
    return {
      name: letter.nameTr,
      shortName: letter.nameTr.split(' ')[0],
      phoneticHint: letter.phoneticHint,
      harakas: {
        fetha: letter.harakaSamples.fetha.tr,
        kesra: letter.harakaSamples.kesra.tr,
        damma: letter.harakaSamples.damma.tr,
        cezm: letter.harakaSamples.cezm.tr,
      },
    };
  }
  return {
    name: entry.name,
    shortName: entry.name.split(' ')[0],
    phoneticHint: entry.hint,
    harakas: entry.harakas ?? {
      fetha: letter.harakaSamples.fetha.tr,
      kesra: letter.harakaSamples.kesra.tr,
      damma: letter.harakaSamples.damma.tr,
      cezm: letter.harakaSamples.cezm.tr,
    },
  };
}

interface LessonLocaleEntry {
  title: string;
  shortLabel: string;
  ruleSummary: string;
  items?: Record<string, { reading?: string; hint?: string }>;
}

const LESSONS_LOCALE: Record<
  string,
  Partial<Record<'en' | 'ru' | 'ar' | 'ur' | 'az' | 'uz', LessonLocaleEntry>>
> = {
  ustun: {
    en: {
      title: 'Fatha (Upper Vowel)',
      shortLabel: 'Fatha',
      ruleSummary: 'The slanted stroke above a letter is Fatha. It gives a light "-a/-e" sound on light letters and a deep "-a" on heavy letters (خ ص ض ط ظ غ ق).',
      items: {
        u1: { reading: 'A / E' }, u2: { reading: 'Ba' }, u3: { reading: 'Ta' }, u4: { reading: 'Tha (Interdental)' },
        u5: { reading: 'Ja' }, u6: { reading: 'Ha' }, u7: { reading: 'Kha (Heavy)' }, u8: { reading: 'Da' },
        u9: { reading: 'Dha (Interdental)' }, u10: { reading: 'Ra' }, u11: { reading: 'Sa (Heavy)' }, u12: { reading: 'Qa (Heavy)' },
        u13: { reading: 'Ka-ta-ba', hint: 'He wrote' }, u14: { reading: 'Dha-ha-ba', hint: 'He went' },
        u15: { reading: 'Kha-la-qa', hint: 'He created' }, u16: { reading: 'Na-sa-ra', hint: 'He helped' },
      },
    },
    ru: {
      title: 'Фатха (Верхняя огласовка)',
      shortLabel: 'Фатха',
      ruleSummary: 'Наклонная чёрточка над буквой называется Фатха. Мягкие буквы читаются с оттенком «а/э», твёрдые (خ ص ض ط ظ غ ق) — глубоким «а».',
      items: {
        u1: { reading: 'А / Э' }, u2: { reading: 'Ба' }, u3: { reading: 'Та' }, u4: { reading: 'Са (Межзубная)' },
        u5: { reading: 'Джа' }, u6: { reading: 'Ха' }, u7: { reading: 'Ха (Твёрдая)' }, u8: { reading: 'Да' },
        u9: { reading: 'За (Межзубная)' }, u10: { reading: 'Ра' }, u11: { reading: 'Са (Твёрдая)' }, u12: { reading: 'Ка (Твёрдая)' },
        u13: { reading: 'Кя-та-ба', hint: 'Написал' }, u14: { reading: 'За-ха-ба', hint: 'Ушёл' },
        u15: { reading: 'Ха-ля-ка', hint: 'Сотворил' }, u16: { reading: 'На-са-ра', hint: 'Помог' },
      },
    },
    ar: {
      title: 'حركة الفتحة',
      shortLabel: 'الفتحة',
      ruleSummary: 'الشرطة المائلة فوق الحرف تُسمى الفتحة، وتفتح الصوت عند نطق الحروف المرققة والمفخمة (خ ص ض ط ظ غ ق).',
      items: {
        u13: { reading: 'كَـتَـبَ', hint: 'فعل ماضٍ' }, u14: { reading: 'ذَهَـبَ', hint: 'فعل ماضٍ' },
        u15: { reading: 'خَـلَـقَ', hint: 'فعل ماضٍ' }, u16: { reading: 'نَـصَـرَ', hint: 'فعل ماضٍ' },
      },
    },
    ur: {
      title: 'زبر (فتحہ)',
      shortLabel: 'زبر',
      ruleSummary: 'حرف کے اوپر ترچھی لکیر کو زبر (فتحہ) کہتے ہیں جو اوپر کی طرف آواز کھول کر پڑھاتی ہے۔',
      items: {
        u13: { reading: 'کَـتَـبَ', hint: 'لکھا' }, u14: { reading: 'ذَہَـبَ', hint: 'گیا' },
        u15: { reading: 'خَـلَـقَ', hint: 'پیدا کیا' }, u16: { reading: 'نَـصَـرَ', hint: 'مدد کی' },
      },
    },
  },
  esre: {
    en: {
      title: 'Kasra (Lower Vowel)',
      shortLabel: 'Kasra',
      ruleSummary: 'The slanted stroke beneath a letter is Kasra. It produces an "-i" sound (crisp on light letters, deeper on heavy ones).',
      items: {
        e1: { reading: 'I' }, e2: { reading: 'Bi' }, e3: { reading: 'Ti' }, e4: { reading: 'Ji' },
        e5: { reading: 'Ri' }, e6: { reading: 'Si' }, e7: { reading: 'Qi' },
        e8: { reading: '‘A-li-ma', hint: 'He knew' }, e9: { reading: 'Sa-mi-‘a', hint: 'He heard' },
        e10: { reading: 'Sha-hi-da', hint: 'He witnessed' }, e11: { reading: 'Ra-hi-ma', hint: 'He had mercy' },
        e12: { reading: '‘A-mi-la', hint: 'He did' },
      },
    },
    ru: {
      title: 'Кясра (Нижняя огласовка)',
      shortLabel: 'Кясра',
      ruleSummary: 'Наклонная чёрточка под буквой называется Кясра. Мягкие буквы читаются со звуком «и», твёрдые — более глубоко «и/ы».',
      items: {
        e1: { reading: 'И' }, e2: { reading: 'Би' }, e3: { reading: 'Ти' }, e4: { reading: 'Джи' },
        e5: { reading: 'Ри' }, e6: { reading: 'Сы' }, e7: { reading: 'Кы' },
        e8: { reading: 'А-ли-ма', hint: 'Знал' }, e9: { reading: 'Са-ми-а', hint: 'Слышал' },
        e10: { reading: 'Ша-хи-да', hint: 'Свидетельствовал' }, e11: { reading: 'Ра-хи-ма', hint: 'Помиловал' },
        e12: { reading: 'А-ми-ля', hint: 'Совершил' },
      },
    },
    ar: {
      title: 'حركة الكسرة',
      shortLabel: 'الكسرة',
      ruleSummary: 'الشرطة المائلة تحت الحرف تُسمى الكسرة، وتكسر الصوت نحو الياء برقة ووضوح.',
    },
    ur: {
      title: 'زیر (کسرہ)',
      shortLabel: 'زیر',
      ruleSummary: 'حرف کے نیچے ترچھی لکیر کو زیر (کسرہ) کہتے ہیں جو نیچے کی طرف آواز جھکا کر پڑھاتی ہے۔',
    },
  },
  otre: {
    en: {
      title: 'Damma (Rounded Vowel)',
      shortLabel: 'Damma',
      ruleSummary: 'The small Waw symbol above a letter is Damma. Round your lips forward for a clear "-u" sound.',
      items: {
        o1: { reading: 'U' }, o2: { reading: 'Bu' }, o3: { reading: 'Tu' }, o4: { reading: 'Ru' }, o5: { reading: 'Su' }, o6: { reading: 'Qu' },
        o7: { reading: 'Ku-ti-ba', hint: 'It was written' }, o8: { reading: 'Khu-li-qa', hint: 'Was created' },
        o9: { reading: 'Nu-si-ra', hint: 'Was aided' }, o10: { reading: 'Ru-zi-qa', hint: 'Was provided for' },
        o11: { reading: 'Dhu-ki-ra', hint: 'Was mentioned' }, o12: { reading: 'Qu-ri-a', hint: 'Was recited' },
      },
    },
    ru: {
      title: 'Дамма (Огласовка «У»)',
      shortLabel: 'Дамма',
      ruleSummary: 'Маленький значок в виде «Вау» над буквой называется Дамма. При произнесении губы округляются вперёд («у»).',
      items: {
        o1: { reading: 'У' }, o2: { reading: 'Бу' }, o3: { reading: 'Ту' }, o4: { reading: 'Ру' }, o5: { reading: 'Су' }, o6: { reading: 'Ку' },
        o7: { reading: 'Ку-ти-ба', hint: 'Предписано' }, o8: { reading: 'Ху-ли-ка', hint: 'Сотворён' },
        o9: { reading: 'Ну-си-ра', hint: 'Дана помощь' }, o10: { reading: 'Ру-зи-ка', hint: 'Наделён уделом' },
        o11: { reading: 'Зу-ки-ра', hint: 'Упомянут' }, o12: { reading: 'Ку-ри-а', hint: 'Прочитано' },
      },
    },
    ar: {
      title: 'حركة الضمة',
      shortLabel: 'الضمة',
      ruleSummary: 'الواو الصغيرة فوق الحرف تُسمى الضمة، وتُنطق بضمّ الشفتين إلى الأمام.',
    },
    ur: {
      title: 'پیش (ضمہ)',
      shortLabel: 'پیش',
      ruleSummary: 'حرف کے اوپر چھوٹی واؤ کی علامت کو پیش کہتے ہیں جو ہونٹ گول کر کے پڑھاتی ہے۔',
    },
  },
  cezm: {
    en: {
      title: 'Sukun (Connecting Consonants)',
      shortLabel: 'Sukun',
      ruleSummary: 'The small circle above a letter is Sukun (Jazm). An unvowelled letter joins the preceding vowelled letter in one syllable.',
      items: {
        c1: { reading: 'Ab' }, c2: { reading: 'At' }, c3: { reading: 'Rab' }, c4: { reading: 'Qad' },
        c5: { reading: 'Lam' }, c6: { reading: 'Bal' }, c7: { reading: 'Min' }, c8: { reading: 'Qul' },
        c9: { reading: 'Ya‘-la-mu', hint: 'He knows' }, c10: { reading: 'Na‘-bu-du', hint: 'We worship' },
        c11: { reading: 'Al-ham-du', hint: 'All praise' }, c12: { reading: 'Yakh-lu-qu', hint: 'He creates' },
      },
    },
    ru: {
      title: 'Сукун (Джазм) и закрытый слог',
      shortLabel: 'Сукун',
      ruleSummary: 'Маленький кружок над буквой называется Сукун. Буква с сукуном не имеет гласной и соединяется с предыдущей буквой.',
      items: {
        c1: { reading: 'Аб' }, c2: { reading: 'Ат' }, c3: { reading: 'Раб' }, c4: { reading: 'Кад' },
        c5: { reading: 'Лям' }, c6: { reading: 'Баль' }, c7: { reading: 'Мин' }, c8: { reading: 'Куль' },
        c9: { reading: 'Я’-ля-му', hint: 'Знает' }, c10: { reading: 'На’-бу-ду', hint: 'Поклоняемся' },
        c11: { reading: 'Аль-хам-ду', hint: 'Хвала' }, c12: { reading: 'Ях-лю-ку', hint: 'Творит' },
      },
    },
    ar: {
      title: 'السكون والربط',
      shortLabel: 'السكون',
      ruleSummary: 'الدائرة الصغيرة فوق الحرف تدل على السكون، ويُقرأ الحرف الساكن متصلاً بالحرف المتحرك قبله.',
    },
    ur: {
      title: 'جزم (سکون)',
      shortLabel: 'جزم',
      ruleSummary: 'حرف کے اوپر چھوٹا دائرہ جزم (سکون) کہلاتا ہے جو ساکن حرف کو پچھلے حرف سے ملا کر پڑھاتا ہے۔',
    },
  },
  tenvin: {
    en: {
      title: 'Tanwin (Double Vowels: -an, -in, -un)',
      shortLabel: 'Tanwin',
      ruleSummary: 'Double vowels at the end of a word add a clear "-n" sound, as if followed by a silent Nun (نْ).',
      items: {
        t1: { reading: 'Ban' }, t2: { reading: 'Bin' }, t3: { reading: 'Bun' },
        t4: { reading: 'Qan' }, t5: { reading: 'Qin' }, t6: { reading: 'Qun' },
        t7: { reading: 'Nu-ran', hint: 'A light' }, t8: { reading: 'Ki-ta-ban', hint: 'A book' },
        t9: { reading: '‘A-li-man', hint: 'All-Knowing' }, t10: { reading: 'Ha-ki-mun', hint: 'All-Wise' },
        t11: { reading: 'Ra-hi-mun', hint: 'Most Merciful' }, t12: { reading: 'A-ha-dun', hint: 'One and Only' },
      },
    },
    ru: {
      title: 'Танвин (-ан, -ин, -ун)',
      shortLabel: 'Танвин',
      ruleSummary: 'Двойная огласовка на конце слова называется Танвин и добавляет в конце звук «-н» (как будто стоит Нун с сукуном).',
      items: {
        t1: { reading: 'Бан' }, t2: { reading: 'Бин' }, t3: { reading: 'Бун' },
        t4: { reading: 'Кан' }, t5: { reading: 'Кын' }, t6: { reading: 'Кун' },
        t7: { reading: 'Ну-ран', hint: 'Свет' }, t8: { reading: 'Ки-та-бан', hint: 'Книга' },
        t9: { reading: 'А-ли-ман', hint: 'Всезнающий' }, t10: { reading: 'Ха-ки-мун', hint: 'Мудрый' },
        t11: { reading: 'Ра-хи-мун', hint: 'Милосердный' }, t12: { reading: 'А-ха-дун', hint: 'Единый' },
      },
    },
    ar: {
      title: 'التنوين (الفتح والكسر والضم)',
      shortLabel: 'التنوين',
      ruleSummary: 'الحركتان المتضاعفتان في آخر الاسم تضيفان نوناً ساكنة تُنطق ولا تُكتب.',
    },
    ur: {
      title: 'تنوین (دو زبر، دو زیر، دو پیش)',
      shortLabel: 'تنوین',
      ruleSummary: 'لفظ کے آخر میں دو حرکتیں تنوین کہلاتی ہیں جن کے آخر میں ساکن نون کی آواز آتی ہے۔',
    },
  },
  sedde: {
    en: {
      title: 'Shaddah (Doubled Letter)',
      shortLabel: 'Shaddah',
      ruleSummary: 'The small "w"-like mark (Shaddah) doubles the consonant: first held like Sukun, then released with its vowel.',
      items: {
        s1: { reading: 'Rab-ba' }, s2: { reading: 'Rab-bi' }, s3: { reading: 'In-na' }, s4: { reading: 'An-na' }, s5: { reading: 'Haq-qun' },
        s6: { reading: '‘Al-la-ma', hint: 'He taught' }, s7: { reading: 'Sab-ba-ha', hint: 'He glorified' },
        s8: { reading: 'Qad-da-ma', hint: 'He sent ahead' }, s9: { reading: 'Iy-ya-ka', hint: 'You alone' },
        s10: { reading: 'Mu-ham-ma-dun', hint: 'Prophet Muhammad' }, s11: { reading: 'Rab-bu-ka', hint: 'Your Lord' },
        s12: { reading: 'Al-la-hu', hint: 'Name of Allah' },
      },
    },
    ru: {
      title: 'Шадда (Удвоение буквы)',
      shortLabel: 'Шадда',
      ruleSummary: 'Знак Шадда (похожий на «w») удваивает согласную букву: сначала она произносится с остановкой, затем с огласовкой.',
      items: {
        s1: { reading: 'Раб-ба' }, s2: { reading: 'Раб-би' }, s3: { reading: 'Ин-на' }, s4: { reading: 'Ан-на' }, s5: { reading: 'Хак-кун' },
        s6: { reading: 'Ал-ля-ма', hint: 'Научил' }, s7: { reading: 'Саб-ба-ха', hint: 'Восславил' },
        s8: { reading: 'Кад-да-ма', hint: 'Приготовил заранее' }, s9: { reading: 'Ий-я-кя', hint: 'Лишь Тебе' },
        s10: { reading: 'Му-хам-ма-дун', hint: 'Пророк Мухаммад' }, s11: { reading: 'Раб-бу-кя', hint: 'Твой Господь' },
        s12: { reading: 'Ал-ла-ху', hint: 'Аллах' },
      },
    },
    ar: {
      title: 'الشدّة (التضعيف)',
      shortLabel: 'الشدّة',
      ruleSummary: 'تدل الشدّة على أن الحرف مشدد ومكوّن من حرفين متماثلين: الأول ساكن والثاني متحرك.',
    },
    ur: {
      title: 'تشدید (دوہرا حرف)',
      shortLabel: 'تشدید',
      ruleSummary: 'تشدید والے حرف کو دو مرتبہ ملا کر اور مضبوطی کے ساتھ پڑھا جاتا ہے۔',
    },
  },
  med: {
    en: {
      title: 'Madd Letters (Elongation)',
      shortLabel: 'Madd',
      ruleSummary: 'Unvowelled Alif after Fatha, Ya after Kasra, and Waw after Damma (plus dagger Alif) stretch the vowel for 2 counts.',
      items: {
        m1: { reading: 'Baa' }, m2: { reading: 'Bii' }, m3: { reading: 'Buu' },
        m4: { reading: 'Qaa-la', hint: 'He said' }, m5: { reading: 'Ya-quu-lu', hint: 'He says' },
        m6: { reading: 'Qii-la', hint: 'It was said' }, m7: { reading: 'Sa-mii-‘un', hint: 'All-Hearing' },
        m8: { reading: 'Gha-fuu-run', hint: 'Oft-Forgiving' }, m9: { reading: 'Dhaa-li-ka', hint: 'That (Dagger Alif)' },
        m10: { reading: 'Ar-Rah-maa-nu', hint: 'Most Merciful' }, m11: { reading: 'Maa-li-ki', hint: 'Master of' },
        m12: { reading: 'Al-‘aa-la-mii-na', hint: 'All the worlds' },
      },
    },
    ru: {
      title: 'Буквы Мадд (Долгие гласные)',
      shortLabel: 'Мадд',
      ruleSummary: 'Алиф после фатхи, Йа с сукуном после кясры и Вау с сукуном после даммы тянут гласный звук на 2 огласовки.',
      items: {
        m1: { reading: 'Баа' }, m2: { reading: 'Бии' }, m3: { reading: 'Буу' },
        m4: { reading: 'Каа-ля', hint: 'Сказал' }, m5: { reading: 'Я-куу-лю', hint: 'Говорит' },
        m6: { reading: 'Кии-ля', hint: 'Сказано' }, m7: { reading: 'Са-мии-ун', hint: 'Всеслышащий' },
        m8: { reading: 'Га-фуу-рун', hint: 'Всепрощающий' }, m9: { reading: 'Заа-ли-кя', hint: 'Это (долгий алиф)' },
        m10: { reading: 'Ар-Рах-маа-ну', hint: 'Милостивый' }, m11: { reading: 'Маа-ли-ки', hint: 'Властелин' },
        m12: { reading: 'Аль-аа-ля-мии-на', hint: 'Миров' },
      },
    },
    ar: {
      title: 'حروف المدّ الطبيعي',
      shortLabel: 'المدّ',
      ruleSummary: 'الألف بعد الفتحة، والياء الساكنة بعد الكسرة، والواو الساكنة بعد الضمة تُمدّ بمقدار حركتين.',
    },
    ur: {
      title: 'حروفِ مدّہ',
      shortLabel: 'مدّہ',
      ruleSummary: 'زبر کے بعد الف، زیر کے بعد ساکن یا، اور پیش کے بعد ساکن واؤ ہو تو آواز کو ایک الف کے برابر کھینچا جاتا ہے۔',
    },
  },
  'kuran-gecis': {
    en: {
      title: 'Transition to Quran Reading',
      shortLabel: 'Quran',
      ruleSummary: 'With Sun letters (ash-Shams), "Al-" assimilates into the doubled letter; with Moon letters (al-Qamar), "L" is pronounced clearly.',
      items: {
        k1: { reading: 'Al-qa-ma-ru', hint: 'Moon Lam' }, k2: { reading: 'Ash-sham-su', hint: 'Sun Shaddah' },
        k3: { reading: 'Bis-mil-lah', hint: 'Light Lam after Kasra' }, k4: { reading: 'Al-la-hu ak-bar', hint: 'Heavy Lam in Allah' },
        k5: { reading: 'Sub-ha-nal-lah', hint: 'Qalqalah + Madd' }, k6: { reading: 'Al-ham-du lil-lah', hint: 'Opening of Al-Fatihah' },
        k7: { reading: 'La i-la-ha il-lal-lah', hint: 'Kalimah Tawhid' }, k8: { reading: 'Qul hu-wal-la-hu a-had', hint: 'Al-Ikhlas Verse 1' },
      },
    },
    ru: {
      title: 'Переход к чтению Корана',
      shortLabel: 'Коран',
      ruleSummary: 'Перед солнечными буквами «Л» в артикле «Аль-» ассимилируется (аш-Шамс), а перед лунными читается чётко (аль-Камар).',
      items: {
        k1: { reading: 'Аль-ка-ма-ру', hint: 'Лунная Лям' }, k2: { reading: 'Аш-шам-су', hint: 'Солнечная Шадда' },
        k3: { reading: 'Бис-мил-лях', hint: 'Мягкая Лям после кясры' }, k4: { reading: 'Ал-ла-ху ак-бар', hint: 'Твёрдая Лям в имени Аллах' },
        k5: { reading: 'Суб-ха-нал-лах', hint: 'Калькаля + Мадд' }, k6: { reading: 'Аль-хам-ду лил-лях', hint: 'Начало Аль-Фатихи' },
        k7: { reading: 'Ля и-ля-ха ил-лял-лах', hint: 'Свидетельство Единобожия' }, k8: { reading: 'Куль ху-вал-ла-ху а-хад', hint: 'Аль-Ихлас, аят 1' },
      },
    },
    ar: {
      title: 'الانتقال إلى تلاوة القرآن',
      shortLabel: 'القرآن',
      ruleSummary: 'تُدغم لام التعريف في الحروف الشمسية (الشَّمْس)، وتُظهر في الحروف القمرية (الْقَمَر). طبّق كل القواعد على الكلمات القرآنية.',
    },
    ur: {
      title: 'قرآن پڑھنے کی مشق',
      shortLabel: 'قرآن',
      ruleSummary: 'شمسی حروف میں لام مدغم ہوتا ہے اور قمری حروف میں لام واضح پڑھا جاتا ہے۔',
    },
  },
};

export function getLocalizedLesson(lesson: ElifBaLesson, lang: AppLanguage): {
  title: string;
  shortLabel: string;
  ruleSummary: string;
  getItemText: (itemId: string, readingTr: string, hintTr?: string) => { reading: string; hint?: string };
} {
  if (lang === 'tr') {
    return {
      title: lesson.title,
      shortLabel: lesson.title.split(' ')[0],
      ruleSummary: lesson.ruleSummary,
      getItemText: (_id, readingTr, hintTr) => ({ reading: readingTr, hint: hintTr }),
    };
  }
  const row = LESSONS_LOCALE[lesson.id];
  const entry = row?.[lang as keyof typeof row] ?? row?.en;
  if (!entry) {
    return {
      title: lesson.title,
      shortLabel: lesson.title.split(' ')[0],
      ruleSummary: lesson.ruleSummary,
      getItemText: (_id, readingTr, hintTr) => ({ reading: readingTr, hint: hintTr }),
    };
  }
  return {
    title: entry.title,
    shortLabel: entry.shortLabel,
    ruleSummary: entry.ruleSummary,
    getItemText: (itemId, readingTr, hintTr) => {
      const ov = entry.items?.[itemId] ?? row?.en?.items?.[itemId];
      return {
        reading: ov?.reading ?? readingTr,
        hint: ov?.hint ?? hintTr,
      };
    },
  };
}

interface TajwidLocaleEntry {
  title: string;
  category: string;
  ruleSummary: string;
  tip: string;
}

const TAJWID_LOCALE: Record<
  string,
  Partial<Record<'en' | 'ru' | 'ar' | 'ur' | 'az' | 'uz', TajwidLocaleEntry>>
> = {
  'med-tabii': {
    en: { category: 'Madd (Elongations)', title: 'Madd Tabi‘i (Natural Elongation)', ruleSummary: 'When a Madd letter (ا و ي) appears with no Hamzah or Sukun after it, hold the vowel for 2 counts (1 Alif).', tip: 'Stretch Qaa, bii and qii smoothly and evenly without rushing.' },
    ru: { category: 'Мадды (Удлинения)', title: 'Мадд Табии (Естественное удлинение)', ruleSummary: 'Если после буквы Мадд (ا و ي) нет хамзы или сукуна, звук тянется на 2 огласовки.', tip: 'Тяните слоги «Каа», «бии» и «кии» ровно, не торопясь.' },
    ar: { category: 'المدود', title: 'المدّ الطبيعي (الأصلي)', ruleSummary: 'إذا جاء أحد حروف المدّ (ا و ي) دون همز أو سكون بعده يُمدّ بمقدار حركتين.', tip: 'مدّ (قَا، بِي، قِي) بزمن متساوٍ وبلا تعجّل.' },
    ur: { category: 'مدود', title: 'مدِ طبیعی (اصلی مد)', ruleSummary: 'حروفِ مدہ (ا و ی) کے بعد ہمزہ یا سکون نہ ہو تو ایک الف (دو حرکات) کے برابر کھینچا جاتا ہے۔', tip: 'تلاوت میں قا، بی اور قی کو یکساں کھینچیں۔' },
  },
  'med-muttasil': {
    en: { category: 'Madd (Elongations)', title: 'Madd Muttasil (Connected Elongation)', ruleSummary: 'When a Madd letter is followed by Hamzah (ء) within the same word, stretch for 4–5 counts.', tip: 'Marked in the Mushaf with a wavy tilde (~); stretching is obligatory.' },
    ru: { category: 'Мадды (Удлинения)', title: 'Мадд Муттасиль (Слитное удлинение)', ruleSummary: 'Если буква Мадд и следующая за ней хамза (ء) находятся в одном слове, звук тянется на 4–5 огласовок.', tip: 'В Мусхафе над таким словом стоит волнистая черта (~); удлинение обязательно.' },
    ar: { category: 'المدود', title: 'المدّ الواجب المتصل', ruleSummary: 'إذا جاءت الهمزة (ء) بعد حرف المدّ في الكلمة نفسها يُمدّ ٤ إلى ٥ حركات وجوباً.', tip: 'تظهر علامة المدّ (~) فوق الحرف في المصحف.' },
    ur: { category: 'مدود', title: 'مدِ متصل', ruleSummary: 'حرفِ مدہ کے بعد اسی کلمے میں ہمزہ آئے تو ۴ سے ۵ حرکات تک کھینچنا واجب ہے۔', tip: 'مصحف میں اس پر مد کی علامت (~) موجود ہوتی ہے۔' },
  },
  'med-munfasil': {
    en: { category: 'Madd (Elongations)', title: 'Madd Munfasil (Separated Elongation)', ruleSummary: 'When a Madd letter ends one word and Hamzah begins the next word, stretch 4 counts (permissible).', tip: 'The opening verse of Surah Al-Kawthar is the classic example.' },
    ru: { category: 'Мадды (Удлинения)', title: 'Мадд Мунфасиль (Раздельное удлинение)', ruleSummary: 'Если буква Мадд находится в конце одного слова, а хамза — в начале следующего, гласная тянется на 4 огласовки.', tip: 'Первый аят суры Аль-Каусар — самый известный пример этого правила.' },
    ar: { category: 'المدود', title: 'المدّ الجائز المنفصل', ruleSummary: 'إذا كان حرف المدّ في نهاية كلمة والهمزة في بداية الكلمة التالية يُمدّ ٤ حركات جوازاً.', tip: 'الآية الأولى من سورة الكوثر أوضح مثال على ذلك.' },
    ur: { category: 'مدود', title: 'مدِ منفصل', ruleSummary: 'حرفِ مدہ کلمے کے آخر میں اور ہمزہ اگلے کلمے کے شروع میں ہو تو ۴ حرکات تک کھینچنا جائز ہے۔', tip: 'سورۂ کوثر کی پہلی آیت اس کی مشہور مثال ہے۔' },
  },
  ihfa: {
    en: { category: 'Nun Sakinah & Tanwin', title: 'Ikhfa (Concealed Nasal Reading)', ruleSummary: 'When Nun Sakinah (نْ) or Tanwin is followed by any of the 15 Ikhfa letters, hide the "N" slightly with a 2-count nasal hum.', tip: 'Keep the tongue tip suspended without pressing the palate while resonating softly from the nose.' },
    ru: { category: 'Нун с сукуном и Танвин', title: 'Ихфа (Скрытое чтение в нос)', ruleSummary: 'Если после Нун с сукуном или танвина стоит одна из 15 букв ихфа, звук «Н» скрывается с назализацией (гунной) на 2 огласовки.', tip: 'Не прижимайте кончик языка к нёбу; дайте звуку мягко пройти через нос.' },
    ar: { category: 'النون الساكنة والتنوين', title: 'الإخفاء الحقيقي', ruleSummary: 'إذا جاء بعد النون الساكنة أو التنوين أحد حروف الإخفاء الخمسة عشر يُنطق الصوت بين الإظهار والإدغام مع غنة بمقدار حركتين.', tip: 'أبقِ طرف اللسان معلقاً دون إلصاقه باللثة مع إخراج الغنة من الخيشوم.' },
    ur: { category: 'نون ساکن و تنوین', title: 'اخفاء', ruleSummary: 'نون ساکن یا تنوین کے بعد ۱۵ حروفِ اخفاء میں سے کوئی حرف آئے تو نون کی آواز چھپا کر غنہ کے ساتھ پڑھتے ہیں۔', tip: 'زبان کی نوک تالو سے نہ لگائیں بلکہ ناک میں ہلکی گونج پیدا کریں۔' },
  },
  izhar: {
    en: { category: 'Nun Sakinah & Tanwin', title: 'Izhar (Clear & Crisp Reading)', ruleSummary: 'When Nun Sakinah or Tanwin is followed by any of the 6 throat letters (أ ه ع ح غ خ), pronounce "N" clearly with no nasal hold.', tip: 'Articulate the N cleanly in "man" and move straight to the next word.' },
    ru: { category: 'Нун с сукуном и Танвин', title: 'Изхар (Ясное произношение)', ruleSummary: 'Если после Нун с сукуном или танвина стоит одна из 6 гортанных букв (أ ه ع ح غ خ), «Н» читается чётко и без удлинения.', tip: 'Чётко произнесите «Н» в слове «ман» и сразу переходите к следующему слову.' },
    ar: { category: 'النون الساكنة والتنوين', title: 'الإظهار الحلقي', ruleSummary: 'إذا جاء بعد النون الساكنة أو التنوين أحد حروف الحلق الستة (أ هـ ع ح غ خ) تُنطق النون بوضوح من غير غنة زائدة.', tip: 'أظهر النون في (مَنْ) بوضوح وانتقل مباشرة لما بعدها.' },
    ur: { category: 'نون ساکن و تنوین', title: 'اظہار', ruleSummary: 'نون ساکن یا تنوین کے بعد ۶ حروفِ حلقی میں سے کوئی آئے تو نون کو بغیر غنہ کے صاف پڑھتے ہیں۔', tip: 'مَنْ میں نون کو واضح نکال کر فوراً اگلا لفظ پڑھیں۔' },
  },
  'idgam-meal-gunne': {
    en: { category: 'Nun Sakinah & Tanwin', title: 'Idgham Ma‘al-Ghunnah (Nasal Merging)', ruleSummary: 'When Nun Sakinah or Tanwin is followed by (ي م ن و), merge the N into the next letter with a 2-count nasal resonance.', tip: 'In "man ya‘mal", N blends smoothly into Y with a gentle nasal hum.' },
    ru: { category: 'Нун с сукуном и Танвин', title: 'Идгам мааль-Гунна (Слияние с носовым призвуком)', ruleSummary: 'Если после Нун с сукуном или танвина стоит буква из (ي م ن و), «Н» сливается со следующей буквой с гунной на 2 огласовки.', tip: 'В сочетании «ман я’маль» звук «Н» переходит в «Й» с мягким носовым звучанием.' },
    ar: { category: 'النون الساكنة والتنوين', title: 'الإدغام بغنة', ruleSummary: 'إذا جاء بعد النون الساكنة أو التنوين أحد حروف (ينمو: ي ن م و) تُدغم النون في الحرف التالي مع غنة.', tip: 'تندمج النون في الياء في (مَن يَعْمَلْ) مع غنة لطيفة.' },
    ur: { category: 'نون ساکن و تنوین', title: 'ادغامِ مع الغنہ', ruleSummary: 'نون ساکن یا تنوین کے بعد (ی ر م ل و ن میں سے ی ن م و) آئے تو نون کو اگلے حرف میں غنہ کے ساتھ ملا دیتے ہیں۔', tip: 'مَن یَعمل میں نون کو یا میں غنہ کے ساتھ ملا کر پڑھیں۔' },
  },
  iklab: {
    en: { category: 'Nun Sakinah & Tanwin', title: 'Iqlab (Turning N into M before Ba)', ruleSummary: 'When Nun Sakinah or Tanwin is followed by Ba (ب), the N sound changes into a light M with gentle lip contact.', tip: 'Mushafs mark this with a small Mim (م) printed above the Nun.' },
    ru: { category: 'Нун с сукуном и Танвин', title: 'Икляб (Переход Н в М перед Ба)', ruleSummary: 'Если после Нун с сукуном или танвина следует буква Ба (ب), звук «Н» переходит в мягкое «М» с назализацией.', tip: 'В Мусхафе над Нун ставится маленькая буква Мим (م).' },
    ar: { category: 'النون الساكنة والتنوين', title: 'الإقلاب', ruleSummary: 'إذا جاء بعد النون الساكنة أو التنوين حرف الباء (ب) تُقلب النون ميماً مخفاة بغنة.', tip: 'يُرمز له في المصحف بميم صغيرة (م) فوق النون.' },
    ur: { category: 'نون ساکن و تنوین', title: 'اقلاب', ruleSummary: 'نون ساکن یا تنوین کے بعد حرفِ با (ب) آئے تو نون کی آواز ہلکی میم میں بدل جاتی ہے۔', tip: 'مصحف میں نون کے اوپر چھوٹی میم (م) بنی ہوتی ہے۔' },
  },
  kalkale: {
    en: { category: 'Letter Articulation Rules', title: 'Qalqalah (Echoing Bounce)', ruleSummary: 'When the five Qalqalah letters (ق ط ب ج د) carry a Sukun, release them with a crisp echoing bounce.', tip: 'Notice the crisp bounce on "ahad", "samad", "yalid", and "yulad" in Surah Al-Ikhlas.' },
    ru: { category: 'Правила букв', title: 'Калькаля (Лёгкий отскок звука)', ruleSummary: 'Если одна из 5 букв (ق ط ب ج د) стоит с сукуном, она произносится с лёгким звонким отскоком.', tip: 'В суре Аль-Ихлас слова «ахад», «самад», «ялид» и «юляд» — лучшие примеры.' },
    ar: { category: 'أحكام الحروف', title: 'القلقلة', ruleSummary: 'عند سكون أحد حروف القلقلة الخمسة (ق ط ب ج د) يُنطق الحرف باهتزاز خفيف وواضح في المخرج.', tip: 'تأمل أواخر آيات سورة الإخلاص: (أحد، الصمد، يلد، يولد).' },
    ur: { category: 'حروف کے احکام', title: 'قلقلہ', ruleSummary: 'حروفِ قلقلہ (ق ط ب ج د) جب ساکن ہوں تو مخرج کو ہلکی سی جنبش اور گونج کے ساتھ ادا کرتے ہیں۔', tip: 'سورۂ اخلاص کے آخر میں احد، صمد، یلد، یولد بہترین مثالیں ہیں۔' },
  },
  lafzatullah: {
    en: { category: 'Letter Articulation Rules', title: 'Heavy & Light Lam in “Allah”', ruleSummary: 'The Lam in "Allah" is read heavy after Fatha or Damma ("Allahu"), and light after Kasra ("Bismillah").', tip: 'Read lightly in "Bismillāh", and deeply/heavily in "Allāhu Akbar".' },
    ru: { category: 'Правила букв', title: 'Твёрдое и мягкое чтение Лям в имени Аллах', ruleSummary: 'Буква Лям в слове «Аллах» читается твёрдо после фатхи или даммы («Аллаху»), и мягко после кясры («Бисмиллях»).', tip: 'В «Бисмиллях» звучит мягко, а в «Аллаху Акбар» — твёрдо и глубоко.' },
    ar: { category: 'أحكام الحروف', title: 'تفخيم وترقيق لام لفظ الجلالة', ruleSummary: 'تُفخّم لام اسم الجلالة (الله) إذا سبقها فتح أو ضم (ٱللَّهُ)، وتُرقّق إذا سبقها كسر (بِسْمِ ٱللَّهِ).', tip: 'تُرقّق في (بِسْمِ الله) وتُفخّم في (الله أكبر).' },
    ur: { category: 'حروف کے احکام', title: 'لفظِ اللہ کا موٹا اور باریک پڑھنا', ruleSummary: 'لفظِ اللہ سے پہلے زبر یا پیش ہو تو لام موٹا، اور زیر ہو تو باریک پڑھا جاتا ہے۔', tip: 'بسم اللہ میں باریک اور اللہ اکبر میں موٹا پڑھا جاتا ہے۔' },
  },
};

export function getLocalizedTajwidRule(rule: TajwidRule, lang: AppLanguage): {
  title: string;
  category: string;
  ruleSummary: string;
  tip: string;
} {
  if (lang === 'tr') {
    return {
      title: rule.title,
      category: rule.category,
      ruleSummary: rule.ruleSummary,
      tip: rule.tipTr,
    };
  }
  const row = TAJWID_LOCALE[rule.id];
  const entry = row?.[lang as keyof typeof row] ?? row?.en;
  if (!entry) {
    return {
      title: rule.title,
      category: rule.category,
      ruleSummary: rule.ruleSummary,
      tip: rule.tipTr,
    };
  }
  return entry;
}

interface VakifLocaleEntry {
  name: string;
  meaning: string;
  action: string;
}

const VAKIF_LOCALE: Record<
  string,
  Partial<Record<'en' | 'ru' | 'ar' | 'ur', VakifLocaleEntry>>
> = {
  'م': {
    en: { name: 'Waqf Lazim (Mandatory Stop)', meaning: 'Stopping is essential here', action: 'Take a breath and stop here; continuing without pausing may alter the meaning.' },
    ru: { name: 'Вакф Лазим (Обязательная остановка)', meaning: 'Остановка обязательна', action: 'Обязательно остановитесь и переведите дыхание; чтение без паузы может исказить смысл.' },
    ar: { name: 'الوقف اللازم (م)', meaning: 'يلزم الوقف هنا', action: 'يجب الوقف وأخذ النفس هنا، لأن الوصل قد يوهم غير المعنى المراد.' },
    ur: { name: 'وقفِ لازم (م)', meaning: 'یہاں ٹھہرنا ضروری ہے', action: 'یہاں ضرور رک کر سانس لیں؛ ملا کر پڑھنے سے مفہوم بدل سکتا ہے۔' },
  },
  'ط': {
    en: { name: 'Waqf Mutlaq (Complete Stop)', meaning: 'Sentence meaning is complete', action: 'Stopping here is strongly recommended and appropriate.' },
    ru: { name: 'Вакф Мутлак (Полная остановка)', meaning: 'Мысль полностью завершена', action: 'Остановка здесь очень уместна и желательна.' },
    ar: { name: 'الوقف المطلق (ط)', meaning: 'تمام المعنى', action: 'الوقف هنا حسن ومستحب لاكتمال الجملة.' },
    ur: { name: 'وقفِ مطلق (ط)', meaning: 'مفہوم مکمل ہو گیا', action: 'یہاں ٹھہرنا بہت اچھا اور مناسب ہے۔' },
  },
  'ج': {
    en: { name: 'Waqf Jaiz (Permissible Stop)', meaning: 'Either stopping or continuing is fine', action: 'You may continue if breath allows, though stopping is slightly preferred.' },
    ru: { name: 'Вакф Джаиз (Дозволенная остановка)', meaning: 'Можно остановиться или продолжить', action: 'Если хватает дыхания, можно читать дальше, но остановка предпочтительнее.' },
    ar: { name: 'الوقف الجائز (ج)', meaning: 'يجوز الوقف والوصل', action: 'يُسمح بالوصل إن كفى النفس، والوقف أفضل قليلاً.' },
    ur: { name: 'وقفِ جائز (ج)', meaning: 'ٹھہرنا اور ملانا دونوں جائز', action: 'سانس باقی ہو تو ملا کر پڑھ سکتے ہیں، البتہ ٹھہرنا بہتر ہے۔' },
  },
  'قلى': {
    en: { name: 'Al-Waqfu Awla (Stop Preferred)', meaning: 'Stopping is better here', action: 'Pausing to take a breath here is the preferred option.' },
    ru: { name: 'Аль-Вакфу Ауля (Лучше остановиться)', meaning: 'Остановка предпочтительнее', action: 'Рекомендуется сделать паузу и перевести дыхание.' },
    ar: { name: 'الوقف أولى (قلى)', meaning: 'الوقف أفضل من الوصل', action: 'يُفضّل الوقف وأخذ النفس في هذا الموضع.' },
    ur: { name: 'الوقف اولیٰ (قلی)', meaning: 'ٹھہرنا زیادہ بہتر ہے', action: 'یہاں رک کر سانس لینا بہتر شمار ہوتا ہے۔' },
  },
  'صلى': {
    en: { name: 'Al-Waslu Awla (Continue Preferred)', meaning: 'Continuing smoothly is better', action: 'If you have sufficient breath, continue reading without pausing.' },
    ru: { name: 'Аль-Васлю Ауля (Лучше продолжить)', meaning: 'Слитное чтение предпочтительнее', action: 'Если хватает дыхания, лучше продолжить чтение без остановки.' },
    ar: { name: 'الوصل أولى (صلى)', meaning: 'الوصل أفضل من الوقف', action: 'يُفضّل مواصلة القراءة دون وقف إذا أسعفك النفس.' },
    ur: { name: 'الوصل اولیٰ (صلی)', meaning: 'ملا کر پڑھنا بہتر ہے', action: 'سانس کافی ہو تو بغیر رکے ملا کر پڑھنا افضل ہے۔' },
  },
  'لا': {
    en: { name: 'La (Do Not Stop)', meaning: 'Prohibited stop sign — keep going', action: 'Do not stop here. If you run out of breath, step back a word and rejoin smoothly.' },
    ru: { name: 'Ля (Не останавливаться)', meaning: 'Остановка запрещена — читайте дальше', action: 'Здесь не останавливаются. Если не хватило дыхания, вернитесь на одно слово назад.' },
    ar: { name: 'علامة لا (ممنوع الوقف)', meaning: 'لا تقف وتابع القراءة', action: 'يُنهى عن الوقف هنا؛ فإن انقطع النفس فارجع كلمة وأعد الوصل.' },
    ur: { name: 'لا (نہ ٹھہریں)', meaning: 'یہاں رکنے کی اجازت نہیں', action: 'یہاں نہ ٹھہریں۔ اگر سانس ٹوٹ جائے تو ایک لفظ پیچھے سے ملا کر پڑھیں۔' },
  },
  '∴ ∴': {
    en: { name: 'Mu‘anaqah (Three Dots Pair)', meaning: 'Stop at either one, never both', action: 'If you pause at the first set of three dots, read straight through the second.' },
    ru: { name: 'Муанака (Три точки парами)', meaning: 'Остановка только на одном из двух знаков', action: 'Если вы остановились на первых трёх точках, вторые прочитываются без паузы.' },
    ar: { name: 'وقف المعانقة (∴ ∴)', meaning: 'الوقف على أحد الموضعين فقط', action: 'إذا وقفت على العلامة الأولى فصِل الثانية ولا تقف عليها.' },
    ur: { name: 'معانقہ (تین نقطے)', meaning: 'دونوں میں سے صرف ایک پر ٹھہریں', action: 'اگر پہلے تین نقطوں پر ٹھہر جائیں تو دوسرے کو ملا کر پڑھیں۔' },
  },
};

export function getLocalizedVakifSign(sign: VakifSign, lang: AppLanguage): {
  name: string;
  meaning: string;
  action: string;
} {
  if (lang === 'tr') {
    return {
      name: sign.nameTr,
      meaning: sign.meaningTr,
      action: sign.actionTr,
    };
  }
  const row = VAKIF_LOCALE[sign.symbol];
  const entry = row?.[lang as keyof typeof row] ?? row?.en;
  if (!entry) {
    return {
      name: sign.nameTr,
      meaning: sign.meaningTr,
      action: sign.actionTr,
    };
  }
  return entry;
}
