import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const electronDir = path.join(rootDir, 'electron');
const stageDir = path.join(rootDir, '.electron-stage');
const releaseDir = path.join(rootDir, 'release');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('dist/index.html bulunamadı. Önce `npm run build` çalıştırın.');
  process.exit(1);
}

execSync('node scripts/generate-win-icons.mjs', { stdio: 'inherit' });

const electronPkgPath = path.join(
  rootDir,
  'node_modules/electron/package.json'
);
if (!fs.existsSync(electronPkgPath)) {
  console.error(
    'node_modules/electron bulunamadı. Önce `npm install --no-save --legacy-peer-deps electron electron-builder` çalıştırın.'
  );
  process.exit(1);
}

const electronPkg = JSON.parse(fs.readFileSync(electronPkgPath, 'utf8'));
const electronVersion = electronPkg.version;
const rootPkg = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')
);

const [maj = '1', min = '0'] = String(rootPkg.version || '1.0.0').split('.');
const envRun = Number(process.env.GITHUB_RUN_NUMBER);
const patchNum =
  Number.isInteger(envRun) && envRun > 0
    ? envRun % 65000
    : Math.max(1, Math.floor((Date.now() - 1700000000000) / 60000) % 65000);
const stageVersion = `${maj}.${min}.${patchNum}`;

fs.rmSync(stageDir, { recursive: true, force: true });
fs.rmSync(releaseDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });

fs.cpSync(distDir, path.join(stageDir, 'dist'), { recursive: true });
fs.cpSync(electronDir, path.join(stageDir, 'electron'), { recursive: true });

const stagePkg = {
  name: 'mihrab-namaz-vakti',
  productName: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
  version: stageVersion,
  description:
    "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması — Kerâhat Takibi, Ramazan İmsakiyesi ve Kıble Pusulası",
  author: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
  main: 'electron/main.cjs',
};

fs.writeFileSync(
  path.join(stageDir, 'package.json'),
  JSON.stringify(stagePkg, null, 2),
  'utf8'
);

const builderConfig = {
  appId: 'com.mihrab.namazvakti',
  productName: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
  copyright: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
  electronVersion,
  npmRebuild: false,
  nodeGypRebuild: false,
  buildDependenciesFromSource: false,
  directories: {
    app: '.electron-stage',
    output: 'release',
  },
  files: ['dist/**/*', 'electron/**/*'],
  asarUnpack: ['dist/books/**/*'],
  win: {
    icon: 'electron/icon.ico',
    target: [
      {
        target: 'portable',
        arch: ['x64'],
      },
      {
        target: 'nsis',
        arch: ['x64'],
      },
    ],
  },
  portable: {
    artifactName: 'Mihrab-Windows-Portable.exe',
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
    artifactName: 'Mihrab-Windows-Kurulum.exe',
  },
};

const stageConfigPath = path.join(stageDir, 'electron-builder.stage.json');
fs.writeFileSync(
  stageConfigPath,
  JSON.stringify(builderConfig, null, 2),
  'utf8'
);

try {
  execSync(
    `npx electron-builder --config "${stageConfigPath}" --win portable nsis --publish never`,
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        CSC_IDENTITY_AUTO_DISCOVERY: 'false',
      },
    }
  );
} finally {
  fs.rmSync(stageDir, { recursive: true, force: true });
}

const outPortable = path.join(releaseDir, 'Mihrab-Windows-Portable.exe');
const outInstaller = path.join(releaseDir, 'Mihrab-Windows-Kurulum.exe');

if (!fs.existsSync(outPortable) || !fs.existsSync(outInstaller)) {
  console.error('Beklenen Windows EXE dosyaları oluşturulamadı:', {
    outPortable,
    outInstaller,
  });
  process.exit(1);
}

console.log(`Windows EXE (v${stageVersion}) başarıyla oluşturuldu:`, {
  portable: outPortable,
  installer: outInstaller,
});
