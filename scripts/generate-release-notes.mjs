import fs from 'fs';
import { execFileSync } from 'child_process';

const tagName = process.argv[2] || 'Yeni sürüm';
const outputPath = process.argv[3] || 'release-notes.md';

function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function markdownLine(message) {
  return message.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
}

const allTags = git(['tag', '--sort=-version:refname'])
  .split('\n')
  .map((tag) => tag.trim())
  .filter(Boolean);
const previousTag = allTags.find((tag) => tag !== tagName) || '';
const range = previousTag ? `${previousTag}..HEAD` : '-30';
const commitOutput = git([
  'log',
  range,
  '--pretty=format:%h%x09%s',
]);

const sections = {
  Yeni: [],
  Düzeltme: [],
  Performans: [],
  Derleme: [],
  Dokümantasyon: [],
  Genel: [],
};

for (const line of commitOutput.split('\n').filter(Boolean)) {
  const separator = line.indexOf('\t');
  const hash = separator >= 0 ? line.slice(0, separator) : '';
  const subject = separator >= 0 ? markdownLine(line.slice(separator + 1)) : markdownLine(line);
  if (!subject) continue;

  const item = hash ? `- ${subject} (\`${hash}\`)` : `- ${subject}`;
  const type = subject.match(/^([a-z]+)(?:\([^)]*\))?!?:/)?.[1]?.toLowerCase();
  if (type === 'feat' || type === 'feature') sections.Yeni.push(item);
  else if (type === 'fix') sections.Düzeltme.push(item);
  else if (type === 'perf') sections.Performans.push(item);
  else if (['build', 'ci', 'chore', 'refactor'].includes(type)) sections.Derleme.push(item);
  else if (type === 'docs') sections.Dokümantasyon.push(item);
  else sections.Genel.push(item);
}

const appFeatures = [
  'Diyanet, Fazilet, MWL, Ümmü\'l-Kura, Mısır, ISNA ve Karaçi uyumlu namaz vakitleri ve kerâhat takibi',
  'Canlı Kıble pusulası, 30 günlük Ramazan/aylık imsakiye PDF dışa aktarımı ve Hicri takvim',
  '114 surelik Mushaf, mealler, 20 Kurra Hafız, kelime takibi ve sesli Elif-Bâ ile Kur\'an öğrenme stüdyosu',
  'Hak Dini Kur\'an Dili Tefsiri, Riyâzü\'s-Sâlihin, Râmûzü\'l-Ehâdîs, Buhârî, Müslim ve Muhtasar İlmihal',
  'Tarihte bugün, günlük hadis, zikirmatik, namaz öğreteni, Esmâü\'l-Hüsnâ ve zikr/dua araçları',
  'Canlı bildirimler, Android ve Windows masaüstü/widget desteği, PWA ve çevrimdışı kullanım',
  'Karanlık/açık temalar, 12 dil desteği ve kişiselleştirilebilir tasarım seçenekleri',
];

const platformPackages = [
  ['Android (Telefon & Wear OS Saat)', 'Mihrab-Android.apk'],
  ['Windows 10/11 (Kurulumlu)', 'Mihrab-Windows-Kurulum.exe'],
  ['Windows 10/11 (Taşınabilir Tek Dosya)', 'Mihrab-Windows-Portable.exe'],
  ['iPhone / iPad (iOS)', 'Mihrab-iOS.ipa'],
  ['Web & PWA Sunucu Paketi', 'Mihrab-Web-PWA.zip'],
];

const lines = [
  '# Namaz Vakitleri Ve Kur’an-ı Kerim Uygulaması',
  '',
  `**Sürüm:** \`${tagName}\``,
  '',
  '## İndirilebilir Platform Paketleri',
  ...platformPackages.map(([platform, file]) => `- **${platform}:** \`${file}\``),
  '',
  '## Bu Sürümdeki Değişiklikler',
];

const categoryNames = ['Yeni', 'Düzeltme', 'Performans', 'Derleme', 'Dokümantasyon', 'Genel'];
const hasChanges = categoryNames.some((name) => sections[name].length > 0);
if (!hasChanges) {
  lines.push('- Bu sürüm için tanımlanmış commit geçmişi bulunamadı.');
  lines.push('- Uygulama özellikleri ve platform paketleri güncel sürümle birlikte yayınlanmıştır.');
} else {
  for (const name of categoryNames) {
    if (sections[name].length === 0) continue;
    lines.push('', `### ${name}`, ...sections[name]);
  }
}

lines.push(
  '',
  '## Uygulamada Neler Var?',
  ...appFeatures.map((feature) => `- ${feature}`),
  '',
  '## Güncelleme',
  '- Android ve Windows sürümlerinde ayarlarınız, kayıtlı konumunuz ve uygulama verileriniz korunur.',
  '- Önceki sürümü kaldırmadan yeni sürümü yükleyebilirsiniz.',
);

fs.writeFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
