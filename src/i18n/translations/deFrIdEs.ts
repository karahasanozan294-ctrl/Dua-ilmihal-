import { en } from './en';
import { TranslationDict } from './tr';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly string[]
    ? readonly string[]
    : T[K] extends Record<string, unknown>
      ? DeepPartial<T[K]>
      : T[K];
};

function mergeLang(patch: DeepPartial<TranslationDict>): TranslationDict {
  const clone = structuredClone(en) as unknown as Record<string, unknown>;
  const apply = (target: Record<string, unknown>, src: Record<string, unknown>) => {
    for (const key of Object.keys(src)) {
      const val = src[key];
      if (val === undefined) continue;
      if (
        val !== null &&
        typeof val === 'object' &&
        !Array.isArray(val) &&
        typeof target[key] === 'object' &&
        target[key] !== null &&
        !Array.isArray(target[key])
      ) {
        apply(
          target[key] as Record<string, unknown>,
          val as Record<string, unknown>
        );
      } else {
        target[key] = val;
      }
    }
  };
  apply(clone, patch as Record<string, unknown>);
  return clone as unknown as TranslationDict;
}

export const de: TranslationDict = mergeLang({
  app: {
    name: 'Gebetszeiten & Heiliger Koran',
    shortName: 'Gebetszeiten & Koran',
    backToPrayers: 'Zurück zu Gebetszeiten',
    close: 'Schließen',
    cancel: 'Abbrechen',
    save: 'Speichern',
    reset: 'Zurücksetzen',
    copy: 'Kopieren',
    copied: 'Kopiert',
    retry: 'Erneut versuchen',
    loading: 'Wird geladen...',
    changeDesign: 'Design ändern',
    allFeaturesMenu: 'Alle Funktionen (Menü)',
    offlineBanner: 'Offline-Modus — Gespeicherte Daten aktiv',
    installApp: 'App installieren',
    addToHomeScreen: 'Zum Startbildschirm',
  },
  header: {
    design: 'Design',
    menu: 'Menü',
    openMenuAria: 'Anwendungsmenü öffnen',
    closeMenuAria: 'Menü schließen',
    changeLocationAria: 'Standort ändern',
    changeDesignAria: 'Design ändern',
  },
  menu: {
    title: 'Menü',
    languageGroup: 'Sprache / Language',
    languageLabel: 'App-Sprache',
    languageSubtitle: 'Ändert Sprache für alle Seiten, Gebetszeiten und Koran',
    showAllLanguages: 'Alle Sprachen anzeigen',
    hideAllLanguages: 'Sprachen ausblenden',
    searchLanguagePlaceholder: 'Sprache suchen (z. B. Deutsch, العربية, Русский)...',
    groupTools: 'Gebetszeiten & Werkzeuge',
    groupLibrary: 'Heiliger Koran & Bibliothek',
    groupSettings: 'Benachrichtigungen & Einstellungen',
    nav: {
      vakitler: {
        title: 'Gebetszeiten (Startseite)',
        subtitle: 'Tageszeiten, Karahat, Hadith des Tages & Geschichte',
      },
      kible: {
        title: 'Qibla-Kompass',
        subtitle: 'Live-Richtung zur Kaaba, Winkel & Entfernung',
      },
      imsakiye: {
        title: '30-Tage-Gebetsplan',
        subtitle: 'Monatsplan und Ramadan-Kalender als PDF',
      },
      zikirmatik: {
        title: 'Digitaler Tasbih (Dhikr)',
        subtitle: 'Tasbih-Kette, eigene Dhikrs und Tageszähler',
        todayPrefix: 'Heute',
      },
      takvim: {
        title: 'Islamischer Kalender',
        subtitle: 'Hijri-Monate, gesegnete Nächte & Festtage',
      },
      namazogretici: {
        title: 'Vollständiger Gebetsführer',
        subtitle: 'Wie man betet, Wudu, Suren & Fiqa-Regeln',
      },
      kuran: {
        title: 'Heiliger Koran',
        subtitle: 'Vergoldeter Mushaf, Übersetzung, Audio & Wortverfolgung',
      },
      tefsir: {
        title: 'Hak Dini Tafsir',
        subtitle: 'Klassischer Korankommentar von Elmalılı',
      },
      hadis: {
        title: 'Hadith-Sammlungen',
        subtitle: 'Riyad as-Salihin, Ramuz, Buchari & Muslim',
      },
      ilmihal: {
        title: 'Ilmihal, 99 Namen & PDF',
        subtitle: 'Katechismus, Asmaul Husna & PDF-Bücher',
      },
      bildirimler: {
        title: 'Benachrichtigungen',
        subtitle: 'Adhan-Alarme, Erinnerungen & Statusleiste',
      },
      konum: { title: 'Standort wählen' },
      widget: {
        title: 'Widget hinzufügen',
        subtitle: 'Startbildschirm- und Desktop-Mini-Widget',
      },
      watch: {
        title: 'Smartwatch-Modus',
        subtitle: 'Wear OS & runde Uhr-Ansicht',
      },
      design: {
        title: 'Design- & Themenstudio',
        subtitlePrefix: 'Aktiv',
        subtitleSuffix: 'Farben, Schriftart & Muster',
      },
      darkSwitchToLight: 'Zum hellen Design wechseln',
      darkSwitchToDark: 'Zum dunklen Design wechseln',
      darkSubtitleDark: 'Dunkles Design ist aktiv',
      darkSubtitleLight: 'Helles Design ist aktiv',
    },
  },
  sections: {
    vakitler: 'Gebetszeiten',
    kible: 'Qibla-Kompass',
    kuran: 'Heiliger Koran & Bibliothek',
    takvim: 'Islamischer Kalender',
    bildirimler: 'Benachrichtigungen',
    zikirmatik: 'Tasbih & Dhikr',
    imsakiye: '30-Tage-Plan',
    namazogretici: 'Vollständiger Gebetsführer',
  },
  libraryTabs: {
    mushaf: 'Heiliger Koran',
    tefsir: 'Tafsir',
    riyaz: 'Riyad as-Salihin',
    ramuz: 'Ramuz al-Ahadith',
    sahihayn: 'Buchari & Muslim',
    ilmihal: 'Ilmihal',
    esma: 'Asmaul Husna (99 Namen)',
    pdf: 'PDF-Bibliothek',
    originalTurkishNote: 'Klassisches Werk im türkischen Originaltext.',
  },
  prayer: {
    localTime: 'Ortszeit',
    currentTimeLabel: 'Aktuelle Zeit: {prayer}',
    trackingLabel: 'Gebetsverfolgung',
    nextAdhan: 'Nächster Adhan',
    timeRemainingHeadline: 'Bis {prayer}',
    remainingShort: 'Verbleibend',
    nextPrayerShort: 'Nächstes Gebet',
    previousPrayerFallback: 'Vorheriges Gebet',
    percentCompleted: '{percent}% vergangen',
    currentPrayerCard: 'Aktuelle Zeit',
    nextPrayerCard: 'Nächstes Gebet',
    kerahatTimesLabel: 'Karahat-Zeiten',
    kerahatActiveBanner: 'Aktive Karahat-Zeit: {label}',
    minutesLeft: 'noch {min} Min.',
    methodSelectLabel: 'Berechnungsmethode',
    asrStandard: 'Standard Asr',
    asrHanafi: 'Hanafi Asr',
    activeCalculation: 'Aktive Methode',
    qiblaLabel: 'Qibla',
    qiblaAngleLabel: 'Qibla-Winkel',
    sabah: 'Morgendämmerung',
    israk: 'Ischraq',
    asrSani: 'Asr II',
    midnight: 'Mitternacht',
    tahajjud: 'Tahaddschud',
    kerahatCardTitle: 'Karahat-Zeiten',
    kerahatInside: 'Aktiv ({min} Min. verbleibend)',
    kerahatNext: 'Nächste: {label} ({time})',
    kerahatDone: 'Heutige Karahat-Zeiten abgeschlossen',
    kerahatNowBadge: 'Jetzt Karahat',
    kerahatPassedBadge: 'Vorbei',
    kerahatUpcomingBadge: 'Bevorstehend',
    kerahatMinutesShort: 'Min.',
  },
  wisdom: {
    dailyHadith: 'Hadith des Tages',
    dailyAyah: 'Vers des Tages',
    topic: 'Thema',
    prophetName: 'Prophet Muhammad (s.a.w.)',
    openQuran: 'Koran öffnen',
  },
  history: {
    title: 'Heute in der Geschichte',
    prevDay: 'Vorheriger Tag',
    nextDay: 'Nächster Tag',
    backToToday: 'Zurück zu Heute',
    hijriCalendar: 'Hijri-Kalender',
    inIslamicHistory: 'Islamische Geschichte · {hijri}',
    empty: 'Keine Ereignisse für dieses Datum gespeichert.',
    categories: {
      islam: 'Islamische Geschichte',
      turk: 'Türkische & Osmanische Geschichte',
      dunya: 'Weltgeschichte',
      bilim: 'Wissenschaft & Kultur',
    },
  },
  locationModal: {
    title: 'Standort auswählen',
    useGps: 'Aktuellen GPS-Standort verwenden',
    searchTab: 'Stadt suchen',
    manualTab: 'Koordinaten eingeben',
    popularCities: 'Beliebte Städte weltweit',
    recentLocations: 'Letzte Standorte',
    manualSubmit: 'Mit Koordinaten berechnen',
  },
  designModal: {
    title: 'Design- & Themenstudio',
    filterAll: 'Alle',
    filterLight: 'Hell',
    filterDark: 'Dunkel',
    lightLabel: 'Hell',
    darkLabel: 'Dunkel',
    resetDefault: 'Standard wiederherstellen',
    applyDesign: 'Design anwenden',
  },
  quran: {
    modeBoth: 'Arabisch + Übersetzung',
    modeMushaf: 'Mushaf-Seite',
    modeTurkish: 'Nur Übersetzung',
    modeArabic: 'Nur Arabisch',
    mushafPaged: 'Einzelseite (Buch)',
    mushafScroll: 'Alle Seiten',
    prevPage: 'Zurück',
    nextPage: 'Weiter',
    selectedAyah: 'Ausgewählte Ayah',
    listenAyah: 'Anhören',
    pause: 'Pause',
    bookmarkHere: 'Lesezeichen',
    pageWord: 'Seite',
    juzWord: 'Dschuz',
  },
});

export const fr: TranslationDict = mergeLang({
  app: {
    name: 'Horaires de Prière & Saint Coran',
    shortName: 'Prière & Coran',
    backToPrayers: 'Retour aux horaires',
    close: 'Fermer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    reset: 'Réinitialiser',
    copy: 'Copier',
    copied: 'Copié',
    retry: 'Réessayer',
    loading: 'Chargement...',
    changeDesign: 'Changer le thème',
    allFeaturesMenu: 'Toutes les fonctionnalités (Menu)',
    offlineBanner: 'Mode hors ligne — Données enregistrées utilisées',
    installApp: 'Installer l’application',
    addToHomeScreen: 'Ajouter à l’écran d’accueil',
  },
  header: {
    design: 'Thème',
    menu: 'Menu',
    openMenuAria: 'Ouvrir le menu',
    closeMenuAria: 'Fermer le menu',
    changeLocationAria: 'Changer de ville',
    changeDesignAria: 'Changer le design',
  },
  menu: {
    title: 'Menu',
    languageGroup: 'Langue / Language',
    languageLabel: 'Langue de l’application',
    languageSubtitle: 'Traduit toute l’interface, les horaires et le Coran',
    showAllLanguages: 'Afficher toutes les langues',
    hideAllLanguages: 'Réduire les langues',
    searchLanguagePlaceholder: 'Rechercher une langue...',
    groupTools: 'Horaires de prière & Outils',
    groupLibrary: 'Saint Coran & Bibliothèque',
    groupSettings: 'Notifications & Paramètres',
    nav: {
      vakitler: {
        title: 'Horaires (Accueil)',
        subtitle: 'Heures de prière, karahat, hadith du jour & histoire',
      },
      kible: {
        title: 'Boussole Qibla',
        subtitle: 'Direction en direct vers la Kaaba, angle & distance',
      },
      imsakiye: {
        title: 'Calendrier 30 jours',
        subtitle: 'Tableau mensuel et calendrier du Ramadan en PDF',
      },
      zikirmatik: {
        title: 'Tasbih & Compteur de Dhikr',
        subtitle: 'Série de tasbih, dhikrs personnalisés et compteur',
        todayPrefix: 'Aujourd’hui',
      },
      takvim: {
        title: 'Calendrier Hégirien',
        subtitle: 'Mois hégiriens, nuits bénies & fêtes',
      },
      namazogretici: {
        title: 'Guide Complet de la Prière',
        subtitle: 'Comment prier, ablutions, sourates & règles',
      },
      kuran: {
        title: 'Saint Coran',
        subtitle: 'Mushaf doré, traduction, audio & suivi mot à mot',
      },
      tefsir: {
        title: 'Tafsir Hak Dini',
        subtitle: 'Commentaire classique d’Elmalılı',
      },
      hadis: {
        title: 'Recueils de Hadiths',
        subtitle: 'Riyad as-Salihin, Ramuz, Boukhari & Mouslim',
      },
      ilmihal: {
        title: 'Ilmihal, 99 Noms & PDF',
        subtitle: 'Précis de fiqh, Asmaul Husna & livres PDF',
      },
      bildirimler: {
        title: 'Notifications',
        subtitle: 'Alertes Adhan, rappels et barre de statut',
      },
      konum: { title: 'Choisir la ville' },
      widget: {
        title: 'Ajouter un widget',
        subtitle: 'Widget mobile et fenêtre bureau',
      },
      watch: {
        title: 'Mode Montre connectée',
        subtitle: 'Support Wear OS et cadran circulaire',
      },
      design: {
        title: 'Studio Design & Thèmes',
        subtitlePrefix: 'Actif',
        subtitleSuffix: 'Couleurs, polices & textures',
      },
      darkSwitchToLight: 'Passer au thème clair',
      darkSwitchToDark: 'Passer au thème sombre',
      darkSubtitleDark: 'Le thème sombre est actif',
      darkSubtitleLight: 'Le thème clair est actif',
    },
  },
  sections: {
    vakitler: 'Horaires de prière',
    kible: 'Boussole Qibla',
    kuran: 'Saint Coran & Bibliothèque',
    takvim: 'Calendrier Islamique',
    bildirimler: 'Notifications',
    zikirmatik: 'Tasbih & Dhikr',
    imsakiye: 'Calendrier 30 jours',
    namazogretici: 'Guide Complet de la Prière',
  },
  prayer: {
    localTime: 'Heure locale',
    currentTimeLabel: 'Prière actuelle : {prayer}',
    nextAdhan: 'Prochain Adhan',
    timeRemainingHeadline: 'Avant {prayer}',
    remainingShort: 'Restant',
    nextPrayerShort: 'Prochaine prière',
    percentCompleted: '{percent}% écoulé',
    asrStandard: 'Asr Standard',
    asrHanafi: 'Asr Hanafi',
    qiblaLabel: 'Qibla',
    qiblaAngleLabel: 'Angle Qibla',
    kerahatCardTitle: 'Heures déconseillées (Karahat)',
    kerahatMinutesShort: 'min',
  },
  wisdom: {
    dailyHadith: 'Hadith du jour',
    dailyAyah: 'Verset du jour',
    topic: 'Thème',
    openQuran: 'Ouvrir le Coran',
  },
  history: {
    title: 'Ce jour dans l’histoire',
    prevDay: 'Jour précédent',
    nextDay: 'Jour suivant',
    backToToday: 'Revenir à aujourd’hui',
    hijriCalendar: 'Calendrier Hégirien',
    inIslamicHistory: 'Histoire islamique · {hijri}',
    categories: {
      islam: 'Histoire islamique',
      turk: 'Histoire turque & ottomane',
      dunya: 'Histoire mondiale',
      bilim: 'Science & Culture',
    },
  },
  quran: {
    modeBoth: 'Arabe + Traduction',
    modeMushaf: 'Page Mushaf',
    modeTurkish: 'Traduction seule',
    modeArabic: 'Arabe seul',
    mushafPaged: 'Page unique (Livre)',
    mushafScroll: 'Toutes les pages',
    prevPage: 'Préc.',
    nextPage: 'Suiv.',
    selectedAyah: 'Verset sélectionné',
    listenAyah: 'Écouter',
    pause: 'Pause',
    bookmarkHere: 'Marque-page',
    pageWord: 'Page',
    juzWord: 'Juz',
  },
});

export const idLang: TranslationDict = mergeLang({
  app: {
    name: 'Jadwal Sholat & Al-Qur’an',
    shortName: 'Sholat & Al-Qur’an',
    backToPrayers: 'Kembali ke Jadwal Sholat',
    close: 'Tutup',
    cancel: 'Batal',
    save: 'Simpan',
    reset: 'Atur Ulang',
    copy: 'Salin',
    copied: 'Tersalin',
    retry: 'Coba Lagi',
    loading: 'Memuat...',
    changeDesign: 'Ubah Tema',
    allFeaturesMenu: 'Semua Fitur (Menu)',
    offlineBanner: 'Mode Offline — Menggunakan data tersimpan',
    installApp: 'Pasang Aplikasi',
    addToHomeScreen: 'Tambah ke Layar Utama',
  },
  header: {
    design: 'Tema',
    menu: 'Menu',
    openMenuAria: 'Buka menu aplikasi',
    closeMenuAria: 'Tutup menu',
  },
  menu: {
    title: 'Menu',
    languageGroup: 'Bahasa / Language',
    languageLabel: 'Bahasa Aplikasi',
    languageSubtitle: 'Ubah bahasa untuk semua layar, jadwal sholat & terjemahan',
    showAllLanguages: 'Lihat Semua Bahasa',
    hideAllLanguages: 'Tutup Daftar Bahasa',
    searchLanguagePlaceholder: 'Cari bahasa...',
    groupTools: 'Jadwal Sholat & Alat',
    groupLibrary: 'Al-Qur’an & Perpustakaan',
    groupSettings: 'Notifikasi & Pengaturan',
    nav: {
      vakitler: {
        title: 'Jadwal Sholat (Beranda)',
        subtitle: 'Waktu sholat, waktu karahah, hadits & sejarah hari ini',
      },
      kible: {
        title: 'Kompas Kiblat',
        subtitle: 'Arah Ka’bah langsung, sudut & jarak',
      },
      imsakiye: {
        title: 'Jadwal Imsakiyah 30 Hari',
        subtitle: 'Jadwal bulanan dan PDF Ramadan',
      },
      zikirmatik: {
        title: 'Tasbih Digital & Dzikir',
        subtitle: 'Rangkaian tasbih, dzikir khusus & penghitung harian',
        todayPrefix: 'Hari ini',
      },
      takvim: {
        title: 'Kalender Hijriah & Hari Besar',
        subtitle: 'Bulan Hijriah, malam mulia & hari raya',
      },
      namazogretici: {
        title: 'Panduan Lengkap Sholat',
        subtitle: 'Tata cara sholat, wudhu, surah & fiqih',
      },
      kuran: {
        title: 'Al-Qur’an Al-Karim',
        subtitle: 'Mushaf berhias emas, terjemahan, audio & penanda kata',
      },
      bildirimler: {
        title: 'Notifikasi Adzan',
        subtitle: 'Pengingat waktu sholat & suara adzan',
      },
      konum: { title: 'Pilih Lokasi' },
      design: {
        title: 'Studio Desain & Tema',
        subtitlePrefix: 'Aktif',
        subtitleSuffix: 'Warna, huruf & pola',
      },
    },
  },
  sections: {
    namazogretici: 'Panduan Lengkap Sholat',
  },
  prayer: {
    localTime: 'Waktu Lokal',
    currentTimeLabel: 'Saat ini: {prayer}',
    nextAdhan: 'Adzan Berikutnya',
    timeRemainingHeadline: 'Menuju {prayer}',
    remainingShort: 'Tersisa',
    nextPrayerShort: 'Sholat berikutnya',
    percentCompleted: '{percent}% berlalu',
    kerahatCardTitle: 'Waktu Karahah (Terlarang Sunnah)',
    kerahatMinutesShort: 'mnt',
  },
  wisdom: {
    dailyHadith: 'Hadits Hari Ini',
    dailyAyah: 'Ayat Hari Ini',
    topic: 'Topik',
    openQuran: 'Buka Al-Qur’an',
  },
  history: {
    title: 'Hari Ini dalam Sejarah',
    prevDay: 'Hari sebelumnya',
    nextDay: 'Hari berikutnya',
    backToToday: 'Kembali ke Hari Ini',
    hijriCalendar: 'Kalender Hijriah',
    inIslamicHistory: 'Sejarah Islam · {hijri}',
  },
  quran: {
    modeBoth: 'Arab + Terjemahan',
    modeMushaf: 'Halaman Mushaf',
    modeTurkish: 'Terjemahan Saja',
    modeArabic: 'Arab Saja',
    mushafPaged: 'Satu Halaman (Buku)',
    mushafScroll: 'Semua Halaman',
    prevPage: 'Seb.',
    nextPage: 'Ber.',
    selectedAyah: 'Ayat Dipilih',
    listenAyah: 'Dengar',
    pause: 'Jeda',
    bookmarkHere: 'Tandai',
    pageWord: 'Hal.',
    juzWord: 'Juz',
  },
});

export const es: TranslationDict = mergeLang({
  app: {
    name: 'Horarios de Oración y Sagrado Corán',
    shortName: 'Oración y Corán',
    backToPrayers: 'Volver a horarios',
    close: 'Cerrar',
    cancel: 'Cancelar',
    save: 'Guardar',
    reset: 'Restablecer',
    copy: 'Copiar',
    copied: 'Copiado',
    retry: 'Reintentar',
    loading: 'Cargando...',
    changeDesign: 'Cambiar diseño',
    allFeaturesMenu: 'Todas las funciones (Menú)',
    offlineBanner: 'Modo sin conexión — Usando datos guardados',
    installApp: 'Instalar aplicación',
    addToHomeScreen: 'Añadir a inicio',
  },
  header: {
    design: 'Diseño',
    menu: 'Menú',
    openMenuAria: 'Abrir menú',
    closeMenuAria: 'Cerrar menú',
  },
  menu: {
    title: 'Menú',
    languageGroup: 'Idioma / Language',
    languageLabel: 'Idioma de la aplicación',
    languageSubtitle: 'Cambia el idioma de todas las pantallas, horarios y Corán',
    showAllLanguages: 'Mostrar todos los idiomas',
    hideAllLanguages: 'Ocultar idiomas',
    searchLanguagePlaceholder: 'Buscar idioma...',
    groupTools: 'Horarios de oración y herramientas',
    groupLibrary: 'Sagrado Corán y biblioteca',
    groupSettings: 'Notificaciones y ajustes',
    nav: {
      vakitler: {
        title: 'Horarios (Inicio)',
        subtitle: 'Horas de oración, karahat, hadiz del día e historia',
      },
      kible: {
        title: 'Brújula Qibla',
        subtitle: 'Dirección en vivo hacia la Kaaba y distancia',
      },
      imsakiye: {
        title: 'Horario de 30 días',
        subtitle: 'Calendario mensual y PDF de Ramadán',
      },
      zikirmatik: {
        title: 'Tasbih y Contador de Dhikr',
        subtitle: 'Cadena de tasbih y contador diario',
        todayPrefix: 'Hoy',
      },
      takvim: {
        title: 'Calendario Hégira y festividades',
        subtitle: 'Meses hégira, noches benditas y días de Eid',
      },
      namazogretici: {
        title: 'Guía Completa de Oración',
        subtitle: 'Cómo rezar, ablución, suras y reglas',
      },
      kuran: {
        title: 'Sagrado Corán',
        subtitle: 'Mushaf dorado, traducción, audio y seguimiento por palabra',
      },
      bildirimler: {
        title: 'Notificaciones',
        subtitle: 'Alertas de Adhan y recordatorios',
      },
      konum: { title: 'Seleccionar ubicación' },
      design: {
        title: 'Estudio de diseño y temas',
        subtitlePrefix: 'Activo',
        subtitleSuffix: 'Colores, fuentes y textura',
      },
    },
  },
  sections: {
    namazogretici: 'Guía Completa de Oración',
  },
  prayer: {
    localTime: 'Hora local',
    currentTimeLabel: 'Hora actual: {prayer}',
    nextAdhan: 'Próximo Adhan',
    timeRemainingHeadline: 'Para {prayer}',
    remainingShort: 'Restante',
    nextPrayerShort: 'Próxima oración',
    percentCompleted: '{percent}% transcurrido',
    kerahatCardTitle: 'Tiempos de Karahat',
    kerahatMinutesShort: 'min',
  },
  wisdom: {
    dailyHadith: 'Hadiz del día',
    dailyAyah: 'Aleya del día',
    topic: 'Tema',
    openQuran: 'Abrir Corán',
  },
  history: {
    title: 'Tal día como hoy',
    prevDay: 'Día anterior',
    nextDay: 'Día siguiente',
    backToToday: 'Volver a hoy',
    hijriCalendar: 'Calendario Hégira',
    inIslamicHistory: 'Historia Islámica · {hijri}',
  },
  quran: {
    modeBoth: 'Árabe + Traducción',
    modeMushaf: 'Página Mushaf',
    modeTurkish: 'Solo Traducción',
    modeArabic: 'Solo Árabe',
    mushafPaged: 'Página única (Libro)',
    mushafScroll: 'Todas las páginas',
    prevPage: 'Ant.',
    nextPage: 'Sig.',
    selectedAyah: 'Aleya seleccionada',
    listenAyah: 'Escuchar',
    pause: 'Pausa',
    bookmarkHere: 'Marcador',
    pageWord: 'Pág.',
    juzWord: 'Juz',
  },
});
