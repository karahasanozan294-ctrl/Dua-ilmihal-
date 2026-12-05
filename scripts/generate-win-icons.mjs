import fs from 'fs';
import path from 'path';

const outDir = path.resolve(process.cwd(), 'electron');
const pngPath = path.join(outDir, 'icon.png');
const icoPath = path.join(outDir, 'icon.ico');

if (!fs.existsSync(pngPath) || !fs.existsSync(icoPath)) {
  console.error(
    'Windows Kaaba simgeleri bulunamadı: electron/icon.png ve electron/icon.ico mevcut olmalı.'
  );
  process.exit(1);
}

console.log(
  'Kabe temalı Windows uygulama simgeleri doğrulandı: electron/icon.png ve electron/icon.ico'
);
