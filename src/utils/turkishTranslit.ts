// Türkçe Kur'an-ı Kerim Okunuş Düzenleyici ve Çevrimdışı Çevriyazı Yardımcısı

const DIACRITIC_REPLACEMENTS: [RegExp, string][] = [
  [/ḥ/g, 'h'],
  [/Ḥ/g, 'H'],
  [/ḫ/g, 'h'],
  [/Ḫ/g, 'H'],
  [/ṣ/g, 's'],
  [/Ṣ/g, 'S'],
  [/ḍ/g, 'd'],
  [/Ḍ/g, 'D'],
  [/ṭ/g, 't'],
  [/Ṭ/g, 'T'],
  [/ẓ/g, 'z'],
  [/Ẓ/g, 'Z'],
  [/ḳ/g, 'k'],
  [/Ḳ/g, 'K'],
  [/ġ/g, 'ğ'],
  [/Ġ/g, 'Ğ'],
  [/ṯ/g, 's'],
  [/Ṯ/g, 'S'],
  [/ḏ/g, 'z'],
  [/Ḏ/g, 'Z'],
  [/ā/g, 'â'],
  [/Ā/g, 'Â'],
  [/ī/g, 'î'],
  [/Ī/g, 'Î'],
  [/ū/g, 'û'],
  [/Ū/g, 'Û'],
  [/ʿ/g, '’'],
  [/ʾ/g, '’'],
];

/**
 * Formats API transliteration strings so Turkish readers get clean, familiar
 * letters without unfamiliar academic sub-dots (ḳ, ṣ, ḥ, ṭ, ḍ, ẓ).
 */
export function formatTurkishTransliteration(raw?: string): string {
  if (!raw) return '';
  let out = raw.trim();
  for (const [pattern, replacement] of DIACRITIC_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const HEAVY_CONSONANTS = new Set([
  'خ',
  'ص',
  'ض',
  'ط',
  'ظ',
  'غ',
  'ق',
]);

const ARABIC_LETTER_MAP: Record<string, string> = {
  ا: 'a',
  أ: 'e',
  إ: 'i',
  آ: 'â',
  ٱ: '',
  ب: 'b',
  ت: 't',
  ث: 's',
  ج: 'c',
  ح: 'h',
  خ: 'h',
  د: 'd',
  ذ: 'z',
  ر: 'r',
  ز: 'z',
  س: 's',
  ش: 'ş',
  ص: 's',
  ض: 'd',
  ط: 't',
  ظ: 'z',
  ع: 'a',
  غ: 'ğ',
  ف: 'f',
  ق: 'k',
  ك: 'k',
  ل: 'l',
  م: 'm',
  ن: 'n',
  ه: 'h',
  ة: 't',
  و: 'v',
  ي: 'y',
  ى: 'â',
  ء: '’',
  ئ: 'y',
  ؤ: 'v',
};

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const FATHATAN = '\u064B';
const DAMMATAN = '\u064C';
const KASRATAN = '\u064D';
const SHADDA = '\u0651';
const SUKUN = '\u0652';
const SUPERSCRIPT_ALEF = '\u0670';
const MADDAH = '\u0653';

/**
 * Fallback Arabic-to-Turkish phonetic transliterator used whenever an offline
 * ayah or single word lacks a pre-fetched transliteration string.
 */
export function transliterateArabicToTurkish(arabic: string): string {
  const words = arabic
    .replace(/[\u06D6-\u06ED\u0610-\u061A]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const translitWords = words.map((word) => {
    const chars = Array.from(word);
    let result = '';

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const next = chars[i + 1];

      // Skip standalone diacritics already consumed
      if (
        ch === FATHA ||
        ch === DAMMA ||
        ch === KASRA ||
        ch === FATHATAN ||
        ch === DAMMATAN ||
        ch === KASRATAN ||
        ch === SHADDA ||
        ch === SUKUN ||
        ch === SUPERSCRIPT_ALEF ||
        ch === MADDAH
      ) {
        continue;
      }

      // Alif Wasla at word start (or Elif-Lâm Şemsî assimilation)
      if (ch === 'ٱ' && i === 0) {
        if (chars[1] === 'ل' && chars[2] === 'ل' && chars[3] === SHADDA) {
          // Lafzatullah (Allâh)
          result += 'el';
          i = 1;
          continue;
        }
        result += 'e';
        continue;
      }

      // Skip silent Lâm in Elif-Lâm Şemsî when followed by a shadda-marked letter
      if (
        ch === 'ل' &&
        (i === 1 && (chars[0] === 'ا' || chars[0] === 'ٱ')) &&
        chars[i + 1] &&
        chars.slice(i + 2, i + 5).includes(SHADDA)
      ) {
        continue;
      }

      const mapped = ARABIC_LETTER_MAP[ch];
      if (mapped === undefined) continue;

      const isHeavy = HEAVY_CONSONANTS.has(ch);

      // Collect diacritics right after this consonant
      let j = i + 1;
      let hasShadda = false;
      let vowel = '';
      let isMadd = false;

      while (j < chars.length) {
        const d = chars[j];
        if (d === SHADDA) {
          hasShadda = true;
          j++;
        } else if (d === FATHA) {
          vowel = isHeavy ? 'a' : 'e';
          j++;
        } else if (d === KASRA) {
          vowel = isHeavy ? 'ı' : 'i';
          j++;
        } else if (d === DAMMA) {
          vowel = isHeavy ? 'u' : 'ü';
          j++;
        } else if (d === FATHATAN) {
          vowel = isHeavy ? 'an' : 'en';
          j++;
        } else if (d === KASRATAN) {
          vowel = isHeavy ? 'ın' : 'in';
          j++;
        } else if (d === DAMMATAN) {
          vowel = isHeavy ? 'un' : 'ün';
          j++;
        } else if (d === SUPERSCRIPT_ALEF) {
          vowel = 'â';
          isMadd = true;
          j++;
        } else if (d === MADDAH) {
          isMadd = true;
          j++;
        } else if (d === SUKUN) {
          j++;
        } else {
          break;
        }
      }

      // Long vowel check (a + alif, i + ya, u + waw)
      const trailingChar = chars[j];
      if (!isMadd && trailingChar === 'ا' && (vowel === 'a' || vowel === 'e')) {
        vowel = 'â';
        j++;
      } else if (!isMadd && trailingChar === 'ي' && (vowel === 'i' || vowel === 'ı') && !chars[j + 1]?.match(/[\u064E-\u0652]/)) {
        vowel = 'î';
        j++;
      } else if (!isMadd && trailingChar === 'و' && (vowel === 'u' || vowel === 'ü') && !chars[j + 1]?.match(/[\u064E-\u0652]/)) {
        vowel = 'û';
        j++;
      }

      if (ch === 'ا' && !vowel && result.length > 0) {
        result += 'â';
      } else if (ch === 'ع' && vowel) {
        result += vowel;
      } else {
        result += mapped;
        if (hasShadda && mapped) {
          result += mapped;
        }
        result += vowel;
      }

      i = j - 1;
      void next;
    }

    return result;
  });

  return translitWords.filter(Boolean).join(' ');
}

export function resolveAyahTurkishReading(
  arabic: string,
  transliteration?: string
): string {
  const cleaned = formatTurkishTransliteration(transliteration);
  if (cleaned) return cleaned;
  return transliterateArabicToTurkish(arabic);
}
