export type Language = 'en' | 'ms';

export const LANG_STORAGE_KEY = 'auc_one_lang';

export function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  if (urlLang === 'ms' || urlLang === 'en') return urlLang;
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ms' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function formatCurrencyMYR(amount: number | null, lang: Language = 'en'): string {
  if (amount === null || Number.isNaN(amount)) {
    return lang === 'ms' ? 'Sedang disahkan' : 'To be confirmed';
  }
  return `RM ${amount.toLocaleString('en-MY')}`;
}

export function formatCurrencyUSD(amount: number | null, lang: Language = 'en'): string {
  if (amount === null || Number.isNaN(amount)) {
    return lang === 'ms' ? 'Sedang disahkan' : 'To be confirmed';
  }
  return `USD ${amount.toLocaleString('en-US')}`;
}

export function formatMalaysianDate(isoDate: string, lang: Language = 'en'): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  const monthsEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const monthsMs = [
    'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
    'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember',
  ];
  const months = lang === 'ms' ? monthsMs : monthsEn;
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const COPY = {
  en: {
    brandName: 'ALFA University College',
    brandShort: 'ALFA UC',
    nav: {
      home: 'Home',
      programmes: 'Programmes',
      schools: 'Schools',
      admissions: 'Admissions',
      fees: 'Fees',
      news: 'News',
      portal: 'AUC One Portal',
    },
    subNav: {
      research: 'Research',
      campusLife: 'Campus Life',
      pilc: 'Language Centre (PILC)',
      about: 'About',
      agents: 'Agents',
      contact: 'Contact',
      search: 'Search',
      privacy: 'PDPA Privacy',
      accessibility: 'Accessibility',
      urlMap: '212 URL Map',
    },
    tbc: 'To be confirmed',
    applyNow: 'Start Application',
    exploreProgrammes: 'Explore 62 Programmes',
    shortlist: 'Shortlist',
    compare: 'Compare',
    clearFilters: 'Clear filters',
    searchPlaceholder: 'Search 62 programmes, schools, fees, or screens (⌘K)',
    heroHeadline: 'Built for studio craft, clinical rigor, and real work.',
    heroSub: 'ALFA University College in USJ 1, Subang Jaya teaches 3,276 Malaysian and international students across eight specialist schools and 62 MQA-governed programmes.',
    billplzNotice: 'All online fee payments are processed strictly through Billplz hosted checkout. AUC One never collects or stores payment card details.',
    agentRuleNotice: 'Agent portal covers applications, document checklists, and immutable student referral records. Commission arrangements are agreed privately between the University and each agent and never appear in the platform.',
    pdpaNotice: 'Cookie-free institutional analytics. Synthetic demonstration records displayed in compliance with the Personal Data Protection Act 2010 (PDPA).',
  },
  ms: {
    brandName: 'Kolej Universiti ALFA',
    brandShort: 'ALFA UC',
    nav: {
      home: 'Utama',
      programmes: 'Program',
      schools: 'Sekolah',
      admissions: 'Kemasukan',
      fees: 'Yuran',
      news: 'Berita',
      portal: 'Portal AUC One',
    },
    subNav: {
      research: 'Penyelidikan',
      campusLife: 'Kehidupan Kampus',
      pilc: 'Pusat Bahasa (PILC)',
      about: 'Mengenai Kami',
      agents: 'Ejen',
      contact: 'Hubungi',
      search: 'Carian',
      privacy: 'Notis PDPA',
      accessibility: 'Kebolehcapaian',
      urlMap: 'Peta 212 URL',
    },
    tbc: 'Sedang disahkan',
    applyNow: 'Mula Permohonan',
    exploreProgrammes: 'Teroka 62 Program',
    shortlist: 'Senarai Pendek',
    compare: 'Bandingkan',
    clearFilters: 'Kosongkan penapis',
    searchPlaceholder: 'Cari 62 program, sekolah, yuran, atau skrin (⌘K)',
    heroHeadline: 'Dibina untuk kepakaran studio, ketelitian klinikal dan kerjaya sebenar.',
    heroSub: 'Kolej Universiti ALFA di USJ 1, Subang Jaya mendidik 3,276 pelajar Malaysia dan antarabangsa merentasi lapan sekolah khusus dan 62 program seliaan MQA.',
    billplzNotice: 'Semua bayaran yuran dalam talian diproses melalui gerbang rasmi Billplz. AUC One tidak pernah mengumpul atau menyimpan maklumat kad pembayaran.',
    agentRuleNotice: 'Portal ejen meliputi permohonan, senarai semak dokumen dan rekod rujukan pelajar kekal. Terma komisen dipersetujui secara berasingan antara Universiti dan ejen serta tidak dipaparkan dalam platform.',
    pdpaNotice: 'Analitik institusi tanpa kuki. Rekod demonstrasi sintetik dipaparkan selaras dengan Akta Perlindungan Data Peribadi 2010 (PDPA).',
  },
} as const;
