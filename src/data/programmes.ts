import rawNewsArticles from './news.json' with { type: 'json' };
import legacyNewsSlugsData from './legacy-news-slugs.json' with { type: 'json' };
import legacyUrlMapCanonical from './legacy-url-map-canonical.json' with { type: 'json' };

export type StudyLevel = 'Foundation' | 'Certificate' | 'Diploma' | "Bachelor's" | "Master's" | 'PhD';
export type StudyMode = 'On Campus' | 'Open & Distance Learning (ODL)' | 'Work-Based Learning';

export interface School {
  slug: string;
  name: string;
  nameMs: string;
  shortName: string;
  dean: string;
  deanRole: string;
  summary: string;
  summaryMs: string;
  heroPhoto?: string;
  heroCaption: string;
  heroAlt: string;
  placeholderBrief?: string;
  facilities: string[];
  facultyMembers: Array<{ name: string; title: string; specialty: string }>;
}

export interface Programme {
  slug: string;
  title: string;
  schoolSlug: string;
  level: StudyLevel;
  duration: string;
  credits: number | null;
  modes: StudyMode[];
  intakes: string[];
  mqaCode: string | null; // null renders explicitly as "To be confirmed"
  feeMyrPerYear: number | null; // null renders explicitly as "To be confirmed"
  feeUsdPerYear: number | null; // null renders explicitly as "To be confirmed"
  depositMyr: number;
  englishRequirement: string;
  entryRoutes: string[];
  semesters: Array<{ semester: string; modules: string[] }>;
  careers: string[];
  featured?: boolean;
  photoSlot?: string;
  photoCaption: string;
  photoPlaceholder: string;
}

export interface NewsArticle {
  slug: string;
  sourceSlug: string;
  source: string;
  title: string;
  titleShort?: string;
  category: string;
  date: string;
  author?: string;
  readTime?: string;
  excerpt: string;
  body: string[];
  image?: string;
  imageCaption: string;
  imageAlt: string;
  featured?: boolean;
}

export interface LegacyUrlMapping {
  legacyPath: string;
  type: string;
  action: '200 Page' | '301 Redirect' | '410 Gone';
  canonicalPath: string;
  targetRoute: string;
  area: string;
  note: string;
}

export const OFFICIAL_BRAND_ASSETS = {
  logoWhiteWeb: '/assets/aistudio/ALFA-LOGO-WHITE_2x-8-768x347_63956cc5.png',
  logoWhiteHiRes: '/assets/aistudio/ALFA-LOGO-WHITE_2x-8-1536x693_34229cad.png',
  campusBuildingPortrait: '/assets/aistudio/ALFA-University-College-Building-768x1024_c0aa24e2.jpg',
  campusBuildingFull: '/assets/aistudio/ALFA-University-College-Building_74abd3cb.jpg',
} as const;

export const INSTITUTION_PROFILE = {
  legalName: 'ALFA University College',
  acronym: 'AUC',
  motto: 'A Leader For All',
  tagline: 'Inspire. Innovate. Impact.',
  vision: 'ALFA is a leading leader as a knowledge provider.',
  mission:
    'ALFA provides a conducive educational affiliation with local and foreign universities in shaping Amazing Learning for Advancement.',
  iptsRef: 'IPTS Registration Reference No. 211',
  address: 'Lot 13, Persiaran Kewajipan, USJ 1, 47600 Subang Jaya, Selangor, Malaysia',
  tel: '+603-5631 9208',
  fax: '+603-5631 9221',
  email: 'enquiry@alfa.edu.my',
  website: 'https://alfa.edu.my/',
  highways: 'LDP, NPE, Federal Highway & KESAS',
  transit: 'USJ 7 LRT Station (Kelana Jaya Line) & BRT Sunway Line with Persiaran Kewajipan feeder buses',
  studentStats: {
    total: 3276,
    undergraduatePct: '67.8%',
    postgraduatePct: '32.2%',
    malaysianCount: 1601,
    malaysianPct: '48.9%',
    internationalCount: 1675,
    internationalPct: '51.1%',
    graduateEmploymentRate: '95%',
  },
  raiseValues: [
    { letter: 'R', title: 'Respect', desc: 'Honouring every scholar, practitioner, and community across 40+ nationalities.' },
    { letter: 'A', title: 'Adaptability', desc: 'Preparing graduates for evolving studio, clinical, digital, and ASEAN workplaces.' },
    { letter: 'I', title: 'Integrity', desc: 'Transparent MQA-governed academic standards, ISO quality systems, and PDPA governance.' },
    { letter: 'S', title: 'Service', desc: 'Dedicated mentorship from admissions through graduation and lifelong learning.' },
    { letter: 'E', title: 'Empathy', desc: 'Inclusive, supportive campus culture aligned with UN SDG 4 and SDG 5.' },
  ],
  historyPhases: [
    {
      period: '1998',
      title: 'Alif Creative Academy — Paramount Gardens, Petaling Jaya',
      detail:
        'Founded as a boutique specialist academy focused on art, graphic design, interior design, and architectural craft.',
    },
    {
      period: '2000 – 2021',
      title: 'ALFA International College — Subang Square (SS15)',
      detail:
        'Earned ISO International Quality Certification (2015), joined Nusantara Education Group (2017), and expanded into Early Childhood Education, Business, and Accounting.',
    },
    {
      period: '2021 – Present',
      title: 'ALFA University College — Standalone USJ 1 Campus (2025)',
      detail:
        'Upgraded to University College status by MOHE/KPT in 2021, established the Centre for Postgraduate Studies in 2022, and relocated in 2025 to its standalone campus at Lot 13, Persiaran Kewajipan, USJ 1, Subang Jaya.',
    },
  ],
  leadership: [
    {
      role: 'Chairman',
      name: 'Prof. Dr. Shaharuddin Bin Mohd Satha',
      note: 'Institutional Chair & Governance',
    },
    {
      role: 'Managing Director',
      name: 'Dr. Fairuz Bin Kamarulzaman',
      note: 'Executive Leadership & Nusantara Education Group',
    },
    {
      role: 'Vice-Chancellor',
      name: 'Prof. Dr. Nurliza Haslin Binti Muslim',
      note: 'Ed.D. (Univ. of Houston), M.S. (UPM); 35+ years in higher education; joined ALFA in 2002',
    },
  ],
  boardOfGovernors: [
    'Prof. Dr. Mohd Zambri Bin Jaafar',
    'Prof. Datuk Dr. Yahya Bin Ibrahim',
    'Prof. Dr. Mohamad Hanapi Mohamad',
  ],
  seniorAcademicFigures: ['Prof. Dr. Adenan Ayob', 'Prof. Azhar Bin Ahmad'],
  specializedCentres: [
    {
      name: 'Centre for Postgraduate Studies',
      established: 'Established 2022',
      focus: 'Master’s and PhD supervision, proposal defence, and doctoral research governance.',
    },
    {
      name: 'Research Management Centre (RMC)',
      established: 'Institutional Research Hub',
      focus: 'Internal grants, ethics review, publications, and international academic colloquiums.',
    },
    {
      name: 'APEL Center',
      established: 'MQA-Aligned Lifelong Learning',
      focus: 'Accreditation of Prior Experiential Learning (APEL A & C) pathways for working professionals.',
    },
    {
      name: 'PILC Language Center',
      established: 'Preparatory & Intensive English',
      focus: 'Cambridge-aligned placement diagnostics and intensive academic English readiness.',
    },
  ],
  accreditationsAndRankings: [
    {
      title: '2024 THE Impact Rankings (SDG 4)',
      detail: 'Ranked Top 5 Private Universities in Malaysia and Top 13 Overall Universities in Malaysia for SDG 4 (Quality Education).',
    },
    {
      title: 'MQA & ISO Quality Certification',
      detail: 'Full Malaysian Qualifications Agency (MQA) programme accreditation (IPTS Ref. No. 211) and ISO International Quality Certification since 2015.',
    },
    {
      title: 'Professional & International Recognition',
      detail: 'Recognised by the Board of Architects Malaysia (LAM), Cambridge Assessment, Emirates International Accreditation Centre, and listed by China’s CSCSE (Ministry of Education).',
    },
    {
      title: 'Global Academic Ties',
      detail: 'Active delegations and merit scholarship pathways with Central Asia (including Embassy of Uzbekistan partnerships), Indonesia (MoU with Universitas Muslim Indonesia), Africa, and the Middle East.',
    },
  ],
} as const;

export const EDITORIAL_PHOTOS = {
  campusBuilding: {
    src: OFFICIAL_BRAND_ASSETS.campusBuildingPortrait,
    caption: 'ALFA University College standalone campus, Lot 13, Persiaran Kewajipan, USJ 1, 47600 Subang Jaya, Selangor.',
    alt: 'Ten-storey neoclassical sandstone facade of ALFA University College standalone campus in USJ 1, Subang Jaya, featuring white columns, crimson A portico emblem, and ALFA University College signage',
  },
  campusHero: {
    src: '/src/assets/images/auc_campus_hero_1796456673773.jpg',
    caption: 'Main courtyard and studio block, USJ 1 campus, Subang Jaya.',
    alt: 'Malaysian and international university students walking along a shaded concrete colonnade outside the modern academic studio block in Subang Jaya',
  },
  designStudio: {
    src: '/src/assets/images/auc_design_studio_1796456673762.jpg',
    caption: 'Architecture and visual communication studio, Block B, USJ 1 campus.',
    alt: 'Adult design and architecture students crafting scale balsa wood models and reviewing print drawings at wide timber drafting tables beside daylight windows',
  },
  culinaryKitchen: {
    src: '/src/assets/images/auc_culinary_kitchen_1796456675290.jpg',
    caption: 'The ALFA Kitchen practical training session, School of Hospitality & Tourism Management.',
    alt: 'Two culinary arts students in white chef jackets plating dishes with precision tweezers at a stainless steel kitchen pass',
  },
  pharmacyLab: {
    src: '/src/assets/images/auc_pharmacy_lab_1796456676201.jpg',
    caption: 'Pharmacy compounding and analytical laboratory, USJ 1 campus.',
    alt: 'Pharmacy and healthcare students in white lab coats weighing excipients on analytical balances and recording formulation notes at laboratory benches',
  },
  libraryCommons: {
    src: '/src/assets/images/auc_library_commons_1796456674801.jpg',
    caption: 'Library, Open Educational Resources (OER) and reading gallery, ALFA University College.',
    alt: 'Undergraduate and postgraduate students reading textbooks and collaborating quietly across long oak tables in a sunlit two-storey library',
  },
  convocationHall: {
    src: '/src/assets/images/auc_convocation_hall_1796456677055.jpg',
    caption: 'Graduates and families along the colonnade after annual convocation.',
    alt: 'Graduates in dark academic regalia with crimson hoods walking alongside smiling parents and relatives in late afternoon sunlight',
  },
} as const;

export const SCHOOLS: School[] = [
  {
    slug: 'visual-communication',
    name: 'School of Visual Communication',
    nameMs: 'Sekolah Komunikasi Visual',
    shortName: 'Visual Communication',
    dean: 'Assoc. Prof. Ir. Ts. Nadia Hanim Zulkifli',
    deanRole: 'Dean, Visual Communication (Synthetic Profile)',
    summary: 'ALFA’s founding discipline — studio-based training in graphic design, multimedia, photography, brand typography, and editorial illustration.',
    summaryMs: 'Disiplin pengasas ALFA — latihan berasaskan studio dalam reka bentuk grafik, multimedia, fotografi dan tipografi jenama.',
    heroPhoto: EDITORIAL_PHOTOS.designStudio.src,
    heroCaption: EDITORIAL_PHOTOS.designStudio.caption,
    heroAlt: EDITORIAL_PHOTOS.designStudio.alt,
    facilities: ['4 Apple iMac Computer Labs (Adobe Creative Cloud)', 'Printmaking & Typography Studio', 'Critique Gallery & Theatre Room', 'Photography Cyclorama Bay'],
    facultyMembers: [
      { name: 'Assoc. Prof. Nadia Hanim Zulkifli', title: 'Dean', specialty: 'Editorial Systems & Wayfinding' },
      { name: 'Chong Wei Ming', title: 'Programme Leader', specialty: 'Brand Identity & Print Craft' },
      { name: 'Dr. Kavitha Subramaniam', title: 'Senior Lecturer', specialty: 'Interactive Media & Motion' },
    ],
  },
  {
    slug: 'built-environment',
    name: 'School of Built Environment',
    nameMs: 'Sekolah Alam Bina',
    shortName: 'Built Environment',
    dean: 'Ar. Dr. Faridah binti Kamarudin',
    deanRole: 'Dean, Built Environment (Synthetic Profile)',
    summary: 'Interior architecture, architectural technology, sustainable urban design, and spatial fabrication grounded in Malaysian tropical practice.',
    summaryMs: 'Seni bina dalaman, teknologi seni bina, reka bentuk bandar lestari dan fabrikasi ruang berasaskan iklim tropika.',
    heroPhoto: EDITORIAL_PHOTOS.designStudio.src,
    heroCaption: 'Architectural model-making and spatial drafting tables, USJ 1 campus.',
    heroAlt: EDITORIAL_PHOTOS.designStudio.alt,
    facilities: ['LAM-Aligned Architecture Drafting Studios', 'AutoCAD & 3D Studio Max iMac Labs', 'Timber & Model Fabrication Workshop', 'Material & Lighting Library'],
    facultyMembers: [
      { name: 'Ar. Dr. Faridah Kamarudin', title: 'Dean', specialty: 'Tropical Passive Architecture' },
      { name: 'Lim Kah Seng', title: 'Programme Leader', specialty: 'Interior Spatial Detailing' },
      { name: 'Tunde Adebayo', title: 'Senior Lecturer', specialty: 'Construction Technology & BIM' },
    ],
  },
  {
    slug: 'business-management-accounting',
    name: 'School of Business, Management, Technology & Accounting',
    nameMs: 'Sekolah Perniagaan, Pengurusan, Teknologi & Perakaunan',
    shortName: 'Business & Accounting',
    dean: 'Prof. Dr. Tan Boon Huat',
    deanRole: 'Dean, Business & Accounting (Synthetic Profile)',
    summary: 'Applied commerce, corporate governance, accounting, supply chain, and postgraduate business leadership across on-campus and ODL modes.',
    summaryMs: 'Perdagangan gunaan, tadbir urus korporat, perakaunan, rantaian bekalan dan kepimpinan perniagaan pascasiswazah.',
    heroPhoto: EDITORIAL_PHOTOS.libraryCommons.src,
    heroCaption: 'Case-study seminar and postgraduate reading commons, USJ 1 campus.',
    heroAlt: EDITORIAL_PHOTOS.libraryCommons.alt,
    facilities: ['Financial Analytics Lab', 'Executive Case Seminar Rooms', 'Postgraduate Research Commons', 'Work-Based Industry Hub'],
    facultyMembers: [
      { name: 'Prof. Dr. Tan Boon Huat', title: 'Dean', specialty: 'Corporate Finance & Governance' },
      { name: 'Dr. Siti Noraini Razak', title: 'Programme Leader (MBA/PhD)', specialty: 'ASEAN Trade & Strategy' },
      { name: 'Rajan Krishnan', title: 'Senior Lecturer', specialty: 'Audit, Taxation & IFRS' },
    ],
  },
  {
    slug: 'education-language-general-studies',
    name: 'School of Education, Language & General Studies',
    nameMs: 'Sekolah Pendidikan, Bahasa & Pengajian Umum',
    shortName: 'Education & Language',
    dean: 'Dr. Nurul Huda Abdullah',
    deanRole: 'Dean, Education & Language (Synthetic Profile)',
    summary: 'Early childhood pedagogy, TESL, applied linguistics, and institutional Mata Pelajaran Umum (MPU) alongside PILC English preparation.',
    summaryMs: 'Pedagogi pendidikan awal kanak-kanak, TESL, linguistik gunaan dan pengajian umum bersama persediaan bahasa PILC.',
    heroPhoto: EDITORIAL_PHOTOS.libraryCommons.src,
    heroCaption: 'Language seminar and curriculum resource library, USJ 1 campus.',
    heroAlt: EDITORIAL_PHOTOS.libraryCommons.alt,
    facilities: ['Early Childhood Practicum Room', 'PILC Language Assessment Lab', 'Micro-Teaching Observation Suite', 'Curriculum Resource Archive'],
    facultyMembers: [
      { name: 'Dr. Nurul Huda Abdullah', title: 'Dean', specialty: 'Early Childhood Curriculum' },
      { name: 'Sharmila Nair', title: 'Head of PILC', specialty: 'Academic English & IELTS Preparation' },
      { name: 'Hafizuddin Mansor', title: 'Lecturer', specialty: 'Malaysian Studies & Ethics' },
    ],
  },
  {
    slug: 'hospitality-tourism',
    name: 'School of Hospitality & Tourism Management',
    nameMs: 'Sekolah Pengurusan Hospitaliti & Pelancongan',
    shortName: 'Hospitality & Tourism',
    dean: 'Chef Prof. Madya Azlan Shah Ibrahim',
    deanRole: 'Dean, Hospitality & Tourism (Synthetic Profile)',
    summary: 'Culinary arts, pastry production, hotel operations, and tourism management taught in live stainless training kitchens and a campus dining room.',
    summaryMs: 'Seni kulinari, pastri, operasi hotel dan pengurusan pelancongan di dapur latihan profesional dan restoran kampus.',
    heroPhoto: EDITORIAL_PHOTOS.culinaryKitchen.src,
    heroCaption: EDITORIAL_PHOTOS.culinaryKitchen.caption,
    heroAlt: EDITORIAL_PHOTOS.culinaryKitchen.alt,
    facilities: ['The ALFA Kitchen (Commercial Training Kitchen)', 'Pastry & Boulangerie Lab', 'Campus Training Restaurant', 'Mock Hotel Front Office Suite'],
    facultyMembers: [
      { name: 'Chef Azlan Shah Ibrahim', title: 'Dean', specialty: 'Malaysian & Contemporary Gastronomy' },
      { name: 'Ng Mei Ling', title: 'Programme Leader', specialty: 'Patisserie & Food Safety' },
      { name: 'Tariq Al-Mansoor', title: 'Senior Lecturer', specialty: 'International Hotel Revenue Management' },
    ],
  },
  {
    slug: 'engineering',
    name: 'School of Engineering',
    nameMs: 'Sekolah Kejuruteraan',
    shortName: 'Engineering',
    dean: 'Ir. Dr. Mohanadas Velayutham',
    deanRole: 'Dean, Engineering (Synthetic Profile)',
    summary: 'Practical mechanical, electrical, mechatronics, and industrial engineering diplomas and degrees linked to Selangor manufacturing employers.',
    summaryMs: 'Diploma dan ijazah kejuruteraan mekanikal, elektrikal, mekatronik dan industri yang berhubung rapat dengan industri Selangor.',
    heroCaption: '[PHOTO — 16:9] Engineering workshop with CNC lathe and instrumentation benches, USJ 1 campus.',
    heroAlt: 'Engineering workshop placeholder awaiting campus photography',
    placeholderBrief: 'Engineering students calibrating circuits and mechanical assemblies at workshop benches, natural light, faces optional',
    facilities: ['Electrical & Instrumentation Lab', 'Mechatronics & PLC Workshop', 'Materials Testing Bench', 'CAD/CAM Prototyping Bay'],
    facultyMembers: [
      { name: 'Ir. Dr. Mohanadas Velayutham', title: 'Dean', specialty: 'Power Systems & Control' },
      { name: 'Ir. Ahmad Faizal Othman', title: 'Programme Leader', specialty: 'Mechatronics & Automation' },
      { name: 'Dr. Zhang Wei', title: 'Senior Lecturer', specialty: 'Applied Thermodynamics' },
    ],
  },
  {
    slug: 'information-technology',
    name: 'School of Information Technology',
    nameMs: 'Sekolah Teknologi Maklumat',
    shortName: 'Information Technology',
    dean: 'Assoc. Prof. Dr. Jason Lee Kok Wai',
    deanRole: 'Dean, Information Technology (Synthetic Profile)',
    summary: 'Software engineering, cybersecurity, data systems, cloud infrastructure, and applied computer science built around live studio projects.',
    summaryMs: 'Kejuruteraan perisian, keselamatan siber, sistem data dan sains komputer gunaan berasaskan projek industri.',
    heroCaption: '[PHOTO — 16:9] Systems engineering and cybersecurity computer laboratory, USJ 1 campus.',
    heroAlt: 'Information technology lab placeholder awaiting campus photography',
    placeholderBrief: 'IT students debugging network hardware and code across dual-monitor workstations, natural window light',
    facilities: ['Cybersecurity Sandbox Lab', 'Software Engineering Studio', 'Networking & Hardware Rack Room', 'Data Systems Lab'],
    facultyMembers: [
      { name: 'Assoc. Prof. Dr. Jason Lee', title: 'Dean', specialty: 'Distributed Systems & Cloud Security' },
      { name: 'Nurul Izzati Salleh', title: 'Programme Leader', specialty: 'Software Architecture & QA' },
      { name: 'Farhan Mahmood', title: 'Senior Lecturer', specialty: 'Applied Machine Learning & Data Engineering' },
    ],
  },
  {
    slug: 'healthcare',
    name: 'School of Healthcare',
    nameMs: 'Sekolah Sains Kesihatan',
    shortName: 'Healthcare',
    dean: 'Prof. Dr. Rosnah binti Ismail',
    deanRole: 'Dean, Healthcare (Synthetic Profile)',
    summary: 'Pharmacy, nursing support, physiotherapy, medical laboratory sciences, and healthcare management with supervised clinical placements.',
    summaryMs: 'Farmasi, fisioterapi, sains makmal perubatan dan pengurusan kesihatan dengan penempatan klinikal berpenyeliaan.',
    heroPhoto: EDITORIAL_PHOTOS.pharmacyLab.src,
    heroCaption: EDITORIAL_PHOTOS.pharmacyLab.caption,
    heroAlt: EDITORIAL_PHOTOS.pharmacyLab.alt,
    facilities: ['Pharmacy Compounding Laboratory', 'Clinical Simulation Ward', 'Anatomy & Physiology Lab', 'Microbiology & Analytical Bench'],
    facultyMembers: [
      { name: 'Prof. Dr. Rosnah Ismail', title: 'Dean', specialty: 'Clinical Pharmacy & Public Health' },
      { name: 'Dr. Anitha Devi', title: 'Programme Leader', specialty: 'Pharmaceutical Sciences' },
      { name: 'Dr. Mahmudul Hasan', title: 'Senior Lecturer', specialty: 'Biomedical Diagnostics' },
    ],
  },
];

interface RawProgrammeSpec {
  slug: string;
  title: string;
  schoolSlug: string;
  level: StudyLevel;
  duration: string;
  credits: number | null;
  modes: StudyMode[];
  feeMyrPerYear: number | null;
  feeUsdPerYear: number | null;
  mqaCode: string | null;
  featured?: boolean;
  modules: string[];
  careers: string[];
}

// Exactly 62 programmes across ALFA's 8 schools.
// Note per Hard Rule 8: Unconfirmed MQA codes and unconfirmed fee lines are explicitly `null`
// and rendered in the UI as "To be confirmed / Sedang disahkan" rather than fabricated.
const RAW_62_PROGRAMMES: RawProgrammeSpec[] = [
  // 1. Visual Communication (8 programmes)
  {
    slug: 'diploma-in-graphic-design',
    title: 'Diploma in Graphic Design',
    schoolSlug: 'visual-communication',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 19800,
    feeUsdPerYear: 3600,
    mqaCode: 'A5775',
    featured: true,
    modules: ['Typography & Grid Systems', 'Visual Identity Studio', 'Editorial Print Production', 'Interactive Design Lab'],
    careers: ['Brand Designer', 'Art Director', 'Publication Designer', 'Packaging Specialist'],
  },
  {
    slug: 'diploma-in-multimedia-design',
    title: 'Diploma in Multimedia Design',
    schoolSlug: 'visual-communication',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 20400,
    feeUsdPerYear: 3750,
    mqaCode: 'A5933',
    modules: ['Motion Principles', 'Audio-Visual Storytelling', 'Interface Prototyping', 'Digital Post-Production'],
    careers: ['Motion Designer', 'UI Designer', 'Digital Media Producer'],
  },
  {
    slug: 'diploma-in-photography-visual-imaging',
    title: 'Diploma in Photography & Visual Imaging',
    schoolSlug: 'visual-communication',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 19500,
    feeUsdPerYear: 3500,
    mqaCode: null,
    modules: ['Documentary Lighting', 'Commercial Studio Practice', 'Archival Colour Grading', 'Visual Narrative'],
    careers: ['Editorial Photographer', 'Commercial Retoucher', 'Visual Archivist'],
  },
  {
    slug: 'diploma-in-illustration-visual-narrative',
    title: 'Diploma in Illustration & Visual Narrative',
    schoolSlug: 'visual-communication',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 19200,
    feeUsdPerYear: 3450,
    mqaCode: null,
    modules: ['Observational Drawing', 'Sequential Storytelling', 'Printmaking Techniques', 'Editorial Illustration'],
    careers: ['Editorial Illustrator', 'Concept Artist', 'Children’s Book Illustrator'],
  },
  {
    slug: 'ba-hons-visual-communication-design',
    title: 'Bachelor of Arts (Hons) in Visual Communication Design',
    schoolSlug: 'visual-communication',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus'],
    feeMyrPerYear: 24500,
    feeUsdPerYear: 4400,
    mqaCode: null,
    featured: true,
    modules: ['Design Research Methods', 'Information & Wayfinding Systems', 'Typeface Design', 'Honours Studio Capstone'],
    careers: ['Design Director', 'Experience Architect', 'Brand Systems Lead'],
  },
  {
    slug: 'ba-hons-digital-media-communication',
    title: 'Bachelor of Arts (Hons) in Digital Media & Communication',
    schoolSlug: 'visual-communication',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 23800,
    feeUsdPerYear: 4250,
    mqaCode: null,
    modules: ['Media Strategy', 'Documentary Film Practice', 'Public Campaigns', 'Digital Ethics & Law'],
    careers: ['Creative Producer', 'Communications Strategist', 'Digital Editor'],
  },
  {
    slug: 'foundation-in-arts-design',
    title: 'Foundation in Arts & Design',
    schoolSlug: 'visual-communication',
    level: 'Foundation',
    duration: '1 Year (3 Semesters)',
    credits: 50,
    modes: ['On Campus'],
    feeMyrPerYear: 14500,
    feeUsdPerYear: 3100,
    mqaCode: 'MQA/FA15205',
    modules: ['Drawing Fundamentals', 'Colour & Material Studies', 'Design History', 'Academic English'],
    careers: ['Direct progression to ALFA Bachelor’s Design & Architecture degrees'],
  },
  {
    slug: 'master-of-design-visual-communication',
    title: 'Master of Design (Visual Communication)',
    schoolSlug: 'visual-communication',
    level: "Master's",
    duration: '1.5 Years (Full-time) / 2.5 Years (Part-time)',
    credits: 42,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Critical Design Inquiry', 'Southeast Asian Visual Culture', 'Practice-Led Research Studio', 'Master’s Dissertation'],
    careers: ['Design Educator', 'Principal Designer', 'Cultural Institution Curator'],
  },

  // 2. Built Environment (8 programmes)
  {
    slug: 'diploma-in-interior-architecture',
    title: 'Diploma in Interior Architecture',
    schoolSlug: 'built-environment',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus'],
    feeMyrPerYear: 21500,
    feeUsdPerYear: 3900,
    mqaCode: 'A7673',
    featured: true,
    modules: ['Spatial Composition Studio', 'Building Materials & Finishes', 'Lighting & Acoustics', 'Technical Detailing & BIM'],
    careers: ['Junior Interior Architect', 'Spatial Designer', 'Exhibition Designer'],
  },
  {
    slug: 'diploma-in-architecture',
    title: 'Diploma in Architecture',
    schoolSlug: 'built-environment',
    level: 'Diploma',
    duration: '3 Years (8 Semesters)',
    credits: 96,
    modes: ['On Campus'],
    feeMyrPerYear: 22800,
    feeUsdPerYear: 4100,
    mqaCode: 'A7672',
    modules: ['Architectural Design Studio I–V', 'Tropical Environmental Science', 'Structural Systems', 'Measured Drawing'],
    careers: ['Assistant Architect', 'BIM Coordinator', 'Site Technical Coordinator'],
  },
  {
    slug: 'diploma-in-quantity-surveying',
    title: 'Diploma in Quantity Surveying',
    schoolSlug: 'built-environment',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 20500,
    feeUsdPerYear: 3700,
    mqaCode: null,
    modules: ['Measurement of Building Works', 'Construction Economics', 'Contract Administration', 'Cost Estimating'],
    careers: ['Assistant Quantity Surveyor', 'Contract Executive', 'Cost Estimator'],
  },
  {
    slug: 'diploma-in-building-surveying',
    title: 'Diploma in Building Surveying',
    schoolSlug: 'built-environment',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 20200,
    feeUsdPerYear: 3650,
    mqaCode: null,
    modules: ['Building Pathology', 'Maintenance Management', 'Malaysian Uniform Building By-Laws', 'Inspection Lab'],
    careers: ['Building Inspector', 'Facilities Officer', 'Conservation Assistant'],
  },
  {
    slug: 'bsc-hons-interior-architecture',
    title: 'Bachelor of Science (Hons) in Interior Architecture',
    schoolSlug: 'built-environment',
    level: "Bachelor's",
    duration: '3.5 Years (10 Semesters)',
    credits: 126,
    modes: ['On Campus'],
    feeMyrPerYear: 26200,
    feeUsdPerYear: 4700,
    mqaCode: null,
    modules: ['Adaptive Reuse Studio', 'Sustainable Interior Systems', 'Professional Practice', 'Thesis Design Project'],
    careers: ['Interior Architect', 'Workplace Strategist', 'Hospitality Spatial Lead'],
  },
  {
    slug: 'bsc-hons-construction-management',
    title: 'Bachelor of Science (Hons) in Construction Management',
    schoolSlug: 'built-environment',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 24800,
    feeUsdPerYear: 4450,
    mqaCode: null,
    modules: ['Project Scheduling & Controls', 'OSH & Site Governance', 'Procurement Law', 'Industrial Placement'],
    careers: ['Construction Manager', 'Project Controls Engineer', 'Site Operations Lead'],
  },
  {
    slug: 'certificate-in-architectural-drafting',
    title: 'Certificate in Architectural Drafting & CAD',
    schoolSlug: 'built-environment',
    level: 'Certificate',
    duration: '1.5 Years (4 Semesters)',
    credits: 60,
    modes: ['On Campus'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: 'MQA/FA3366',
    modules: ['Technical Orthographic Drawing', '2D/3D CAD Documentation', 'Building Detailing Basics', 'Site Survey'],
    careers: ['CAD Draughtsperson', 'Architectural Technician'],
  },
  {
    slug: 'master-of-sustainable-built-environment',
    title: 'Master of Sustainable Built Environment',
    schoolSlug: 'built-environment',
    level: "Master's",
    duration: '1.5 Years',
    credits: 40,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Tropical Green Building Standards', 'Urban Microclimate Analysis', 'Life-Cycle Costing', 'Research Thesis'],
    careers: ['Sustainability Consultant', 'Green Building Facilitator', 'Urban Researcher'],
  },

  // 3. Business, Management, Technology & Accounting (10 programmes)
  {
    slug: 'foundation-in-business',
    title: 'Foundation in Business',
    schoolSlug: 'business-management-accounting',
    level: 'Foundation',
    duration: '1 Year (3 Semesters)',
    credits: 50,
    modes: ['On Campus'],
    feeMyrPerYear: 14200,
    feeUsdPerYear: 3000,
    mqaCode: 'MQA/FA15158',
    modules: ['Principles of Economics', 'Introductory Accounting', 'Business Mathematics', 'Critical Thinking'],
    careers: ['Direct entry into ALFA Business, Accounting, and Management degrees'],
  },
  {
    slug: 'diploma-in-business-administration',
    title: 'Diploma in Business Administration',
    schoolSlug: 'business-management-accounting',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 18500,
    feeUsdPerYear: 3300,
    mqaCode: 'MQA/FA8031',
    featured: true,
    modules: ['Organisational Management', 'Financial Accounting', 'Malaysian Commercial Law', 'Operations Planning'],
    careers: ['Operations Executive', 'Business Coordinator', 'SME Manager'],
  },
  {
    slug: 'diploma-in-accounting',
    title: 'Diploma in Accounting',
    schoolSlug: 'business-management-accounting',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 18900,
    feeUsdPerYear: 3400,
    mqaCode: 'MQA/FA8465',
    modules: ['Financial Reporting I & II', 'Cost & Management Accounting', 'Malaysian Taxation', 'Audit Foundations'],
    careers: ['Accounts Executive', 'Audit Assistant', 'Tax Associate'],
  },
  {
    slug: 'diploma-in-human-resource-management',
    title: 'Diploma in Human Resource Management',
    schoolSlug: 'business-management-accounting',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 18400,
    feeUsdPerYear: 3250,
    mqaCode: null,
    modules: ['Malaysian Employment Act 1955', 'Compensation & Benefits', 'Talent Acquisition', 'Industrial Relations'],
    careers: ['HR Executive', 'Payroll & Compliance Officer', 'People Operations Coordinator'],
  },
  {
    slug: 'diploma-in-logistics-supply-chain',
    title: 'Diploma in Logistics & Supply Chain Management',
    schoolSlug: 'business-management-accounting',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 19200,
    feeUsdPerYear: 3450,
    mqaCode: null,
    modules: ['Freight & Port Operations', 'Inventory Analytics', 'Customs & Trade Compliance', 'Warehouse Systems'],
    careers: ['Logistics Planner', 'Procurement Officer', 'Port Operations Executive'],
  },
  {
    slug: 'bachelor-of-business-administration-hons',
    title: 'Bachelor of Business Administration (Hons)',
    schoolSlug: 'business-management-accounting',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 22500,
    feeUsdPerYear: 4100,
    mqaCode: 'MQA/FA14724',
    modules: ['Strategic Management', 'Corporate Finance', 'International Trade', 'Applied Business Research'],
    careers: ['Management Consultant', 'Commercial Manager', 'Corporate Strategist'],
  },
  {
    slug: 'bachelor-of-accounting-hons',
    title: 'Bachelor of Accounting (Hons)',
    schoolSlug: 'business-management-accounting',
    level: "Bachelor's",
    duration: '4 Years (12 Semesters)',
    credits: 135,
    modes: ['On Campus'],
    feeMyrPerYear: 23900,
    feeUsdPerYear: 4300,
    mqaCode: null,
    modules: ['Advanced MFRS Reporting', 'Corporate Audit & Assurance', 'Company Law', 'Accounting Information Systems'],
    careers: ['Chartered Accountant Track', 'Internal Auditor', 'Financial Controller'],
  },
  {
    slug: 'bachelor-of-digital-business-hons',
    title: 'Bachelor of Digital Business & Technology (Hons)',
    schoolSlug: 'business-management-accounting',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 23200,
    feeUsdPerYear: 4200,
    mqaCode: null,
    modules: ['Enterprise Platforms', 'Product Analytics', 'Digital Commerce Law', 'FinTech & Payment Governance'],
    careers: ['Product Analyst', 'Digital Transformation Lead', 'E-Commerce Operations Manager'],
  },
  {
    slug: 'master-of-business-administration',
    title: 'Master of Business Administration (MBA)',
    schoolSlug: 'business-management-accounting',
    level: "Master's",
    duration: '1.5 Years (Full-time) / 2 Years (ODL)',
    credits: 42,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 27500,
    feeUsdPerYear: 4950,
    mqaCode: 'MQA/FA14726',
    featured: true,
    modules: ['Managerial Economics', 'Corporate Governance & Ethics', 'ASEAN Market Strategy', 'Applied Consultancy Project'],
    careers: ['General Manager', 'Director of Operations', 'Strategy Lead'],
  },
  {
    slug: 'phd-in-management',
    title: 'Doctor of Philosophy (PhD) in Management',
    schoolSlug: 'business-management-accounting',
    level: 'PhD',
    duration: '3 Years (Full-time) / 4 Years (Part-time)',
    credits: null,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: 'MQA/FA15094',
    modules: ['Research Philosophy & Methodology', 'Quantitative & Qualitative Design', 'Proposal Defence', 'Doctoral Viva & Thesis'],
    careers: ['University Academic', 'Policy Researcher', 'Chief Strategy Advisor'],
  },

  // 4. Education, Language & General Studies (7 programmes)
  {
    slug: 'diploma-in-early-childhood-education',
    title: 'Diploma in Early Childhood Education',
    schoolSlug: 'education-language-general-studies',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 18200,
    feeUsdPerYear: 3200,
    mqaCode: 'A9699',
    featured: true,
    modules: ['Child Development Psychology', 'Play-Based Curriculum', 'Health, Safety & Nutrition', 'Supervised Practicum'],
    careers: ['Preschool Educator', 'Early Learning Centre Supervisor', 'Curriculum Specialist'],
  },
  {
    slug: 'diploma-in-english-communication',
    title: 'Diploma in English for Professional Communication',
    schoolSlug: 'education-language-general-studies',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 18000,
    feeUsdPerYear: 3150,
    mqaCode: null,
    modules: ['Applied Phonetics & Discourse', 'Workplace Technical Writing', 'Cross-Cultural Pragmatics', 'Public Speaking'],
    careers: ['Corporate Communications Officer', 'Editorial Assistant', 'Language Trainer'],
  },
  {
    slug: 'bachelor-of-early-childhood-education-hons',
    title: 'Bachelor of Early Childhood Education (Hons)',
    schoolSlug: 'education-language-general-studies',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 21800,
    feeUsdPerYear: 3950,
    mqaCode: null,
    modules: ['Inclusive Special Education', 'Early Literacy Assessment', 'Centre Leadership & Licensing', 'Teaching Practicum'],
    careers: ['Early Years Principal', 'Special Needs Coordinator', 'Educational Consultant'],
  },
  {
    slug: 'bachelor-of-education-tesl-hons',
    title: 'Bachelor of Education (TESL) (Hons)',
    schoolSlug: 'education-language-general-studies',
    level: "Bachelor's",
    duration: '3.5 Years (10 Semesters)',
    credits: 124,
    modes: ['On Campus'],
    feeMyrPerYear: 22400,
    feeUsdPerYear: 4050,
    mqaCode: null,
    modules: ['Second Language Acquisition', 'Testing & Evaluation', 'Syntax & Semantics', 'School Teaching Practicum'],
    careers: ['English Language Teacher', 'Academic Coordinator', 'Assessment Designer'],
  },
  {
    slug: 'postgraduate-diploma-in-teaching',
    title: 'Postgraduate Diploma in Higher Education Teaching',
    schoolSlug: 'education-language-general-studies',
    level: "Master's",
    duration: '1 Year',
    credits: 30,
    modes: ['Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Outcome-Based Education (OBE)', 'Assessment Moderation', 'Digital Pedagogy', 'Teaching Portfolio'],
    careers: ['Higher Education Lecturer', 'Academic Quality Officer'],
  },
  {
    slug: 'master-of-education',
    title: 'Master of Education (MEd)',
    schoolSlug: 'education-language-general-studies',
    level: "Master's",
    duration: '1.5 Years',
    credits: 40,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Educational Leadership', 'Curriculum Policy Analysis', 'Research Methods in Education', 'Dissertation'],
    careers: ['School Principal', 'Ministry Policy Analyst', 'Teacher Educator'],
  },
  {
    slug: 'phd-in-education',
    title: 'Doctor of Philosophy (PhD) in Education',
    schoolSlug: 'education-language-general-studies',
    level: 'PhD',
    duration: '3 Years (Full-time)',
    credits: null,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Advanced Qualitative Inquiry', 'Educational Measurement', 'Proposal Defence', 'Doctoral Thesis'],
    careers: ['Education Professor', 'National Curriculum Advisor'],
  },

  // 5. Hospitality & Tourism Management (7 programmes)
  {
    slug: 'diploma-in-culinary-arts',
    title: 'Diploma in Culinary Arts',
    schoolSlug: 'hospitality-tourism',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 23500,
    feeUsdPerYear: 4250,
    mqaCode: 'MQA/FA14848',
    featured: true,
    modules: ['Classical & Asian Hot Kitchen', 'Food Hygiene & HACCP', 'Garde Manger & Butcheries', 'Live Restaurant Practicum'],
    careers: ['Chef de Partie', 'Culinary R&D Specialist', 'Restaurant Kitchen Manager'],
  },
  {
    slug: 'diploma-in-pastry-bakery-arts',
    title: 'Diploma in Pastry & Bakery Arts',
    schoolSlug: 'hospitality-tourism',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 22900,
    feeUsdPerYear: 4150,
    mqaCode: null,
    modules: ['Artisanal Bread & Fermentation', 'Chocolate & Sugar Craft', 'Patisserie Production', 'Bakery Cost Control'],
    careers: ['Pastry Chef', 'Artisan Baker', 'Patisserie Entrepreneur'],
  },
  {
    slug: 'diploma-in-hotel-management',
    title: 'Diploma in Hotel Management',
    schoolSlug: 'hospitality-tourism',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 20800,
    feeUsdPerYear: 3750,
    mqaCode: null,
    modules: ['Front Office & Rooms Division', 'Food & Beverage Service', 'Hospitality Law', 'Hotel Property Systems'],
    careers: ['Front Office Supervisor', 'Guest Relations Manager', 'Resort Operations Executive'],
  },
  {
    slug: 'diploma-in-tourism-management',
    title: 'Diploma in Tourism Management',
    schoolSlug: 'hospitality-tourism',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 19600,
    feeUsdPerYear: 3550,
    mqaCode: 'MQA/FA12167',
    modules: ['Destination Planning', 'Eco-Tourism Policy', 'Tour Operations & Ticketing', 'Cultural Heritage Management'],
    careers: ['Destination Coordinator', 'Travel Operations Manager', 'Tourism Board Officer'],
  },
  {
    slug: 'diploma-in-event-management',
    title: 'Diploma in Event Management',
    schoolSlug: 'hospitality-tourism',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 19400,
    feeUsdPerYear: 3500,
    mqaCode: 'MQA/FA13342',
    modules: ['MICE Production', 'Venue Risk & Crowd Safety', 'Sponsorship & Budgeting', 'Live Event Capstone'],
    careers: ['Conference Producer', 'Exhibition Manager', 'Corporate Events Lead'],
  },
  {
    slug: 'bachelor-of-hospitality-management-hons',
    title: 'Bachelor of Hospitality Management (Hons)',
    schoolSlug: 'hospitality-tourism',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 25400,
    feeUsdPerYear: 4550,
    mqaCode: 'MQA/FA14957',
    modules: ['Hotel Revenue & Asset Strategy', 'Global Service Operations', 'Hospitality HR Leadership', 'Industry Internship'],
    careers: ['Hotel Operations Manager', 'F&B Director', 'Regional Hospitality Analyst'],
  },
  {
    slug: 'certificate-in-culinary-operations',
    title: 'Certificate in Culinary Operations',
    schoolSlug: 'hospitality-tourism',
    level: 'Certificate',
    duration: '1.5 Years (4 Semesters)',
    credits: 60,
    modes: ['On Campus'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Knife Skills & Stocks', 'Halal Kitchen Standards', 'Basic Baking', 'Kitchen Line Practice'],
    careers: ['Commis Chef', 'Catering Line Cook'],
  },

  // 6. Engineering (7 programmes)
  {
    slug: 'foundation-in-science-engineering',
    title: 'Foundation in Science & Engineering',
    schoolSlug: 'engineering',
    level: 'Foundation',
    duration: '1 Year (3 Semesters)',
    credits: 50,
    modes: ['On Campus'],
    feeMyrPerYear: 15200,
    feeUsdPerYear: 3200,
    mqaCode: null,
    modules: ['Engineering Mathematics', 'Applied Physics', 'Chemistry & Materials', 'Computing for Engineers'],
    careers: ['Progression to Engineering, IT, and Healthcare Bachelor’s programmes'],
  },
  {
    slug: 'diploma-in-mechanical-engineering',
    title: 'Diploma in Mechanical Engineering',
    schoolSlug: 'engineering',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus'],
    feeMyrPerYear: 21800,
    feeUsdPerYear: 3950,
    mqaCode: null,
    featured: true,
    modules: ['Statics & Dynamics', 'Thermodynamics Lab', 'Manufacturing Processes', 'CAD Solid Modelling'],
    careers: ['Assistant Mechanical Engineer', 'Maintenance Technician', 'Plant QA Specialist'],
  },
  {
    slug: 'diploma-in-electrical-electronic-engineering',
    title: 'Diploma in Electrical & Electronic Engineering',
    schoolSlug: 'engineering',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus'],
    feeMyrPerYear: 21800,
    feeUsdPerYear: 3950,
    mqaCode: null,
    modules: ['Circuit Theory', 'Digital Electronics', 'Power Distribution', 'Microcontroller Lab'],
    careers: ['Electrical Engineering Technologist', 'Test & Validation Technician'],
  },
  {
    slug: 'diploma-in-mechatronics-engineering',
    title: 'Diploma in Mechatronics Engineering',
    schoolSlug: 'engineering',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 22200,
    feeUsdPerYear: 4000,
    mqaCode: null,
    modules: ['PLC Automation', 'Sensors & Actuators', 'Pneumatics & Hydraulics', 'Industrial Robotics'],
    careers: ['Automation Technician', 'PLC Systems Specialist', 'Robotics Maintenance Lead'],
  },
  {
    slug: 'diploma-in-civil-engineering',
    title: 'Diploma in Civil Engineering',
    schoolSlug: 'engineering',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 92,
    modes: ['On Campus'],
    feeMyrPerYear: 21400,
    feeUsdPerYear: 3900,
    mqaCode: null,
    modules: ['Geotechnical Mechanics', 'Hydraulics & Drainage', 'Surveying Fieldwork', 'Reinforced Concrete Design'],
    careers: ['Site Engineering Assistant', 'Infrastructure Inspector'],
  },
  {
    slug: 'bachelor-of-engineering-technology-industrial-hons',
    title: 'Bachelor of Engineering Technology (Industrial Automation) (Hons)',
    schoolSlug: 'engineering',
    level: "Bachelor's",
    duration: '3.5 Years (10 Semesters)',
    credits: 124,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 26800,
    feeUsdPerYear: 4800,
    mqaCode: null,
    modules: ['Control Systems Design', 'Smart Factory Telemetry', 'Lean Six Sigma', 'Employer Capstone Placement'],
    careers: ['Industrial Automation Engineer', 'Manufacturing Systems Lead'],
  },
  {
    slug: 'master-of-engineering-management',
    title: 'Master of Engineering Management',
    schoolSlug: 'engineering',
    level: "Master's",
    duration: '1.5 Years',
    credits: 40,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Technical Project Governance', 'Reliability & Risk Engineering', 'Industrial Economics', 'Applied Thesis'],
    careers: ['Engineering Manager', 'Plant Director', 'Technical Programme Manager'],
  },

  // 7. Information Technology (8 programmes)
  {
    slug: 'diploma-in-information-technology',
    title: 'Diploma in Information Technology',
    schoolSlug: 'information-technology',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 19900,
    feeUsdPerYear: 3600,
    mqaCode: 'MQA/FA13793',
    featured: true,
    modules: ['Programming Fundamentals', 'Relational Database Systems', 'Web Engineering', 'Operating Systems & Linux'],
    careers: ['Junior Software Developer', 'Systems Administrator', 'Technical Support Analyst'],
  },
  {
    slug: 'diploma-in-computer-science',
    title: 'Diploma in Computer Science',
    schoolSlug: 'information-technology',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 20400,
    feeUsdPerYear: 3700,
    mqaCode: null,
    modules: ['Data Structures & Algorithms', 'Discrete Mathematics', 'Computer Architecture', 'Object-Oriented Systems'],
    careers: ['Software Engineer', 'Backend Developer', 'QA Automation Engineer'],
  },
  {
    slug: 'diploma-in-cybersecurity',
    title: 'Diploma in Cybersecurity',
    schoolSlug: 'information-technology',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus'],
    feeMyrPerYear: 21200,
    feeUsdPerYear: 3850,
    mqaCode: null,
    modules: ['Network Defence', 'Ethical Hacking Lab', 'Cryptography Basics', 'PDPA & Security Governance'],
    careers: ['SOC Analyst', 'Information Security Technician', 'Network Administrator'],
  },
  {
    slug: 'bachelor-of-software-engineering-hons',
    title: 'Bachelor of Software Engineering (Hons)',
    schoolSlug: 'information-technology',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Work-Based Learning'],
    feeMyrPerYear: 25600,
    feeUsdPerYear: 4600,
    mqaCode: null,
    featured: true,
    modules: ['Distributed Architecture', 'Automated Testing & CI/CD', 'Human-Computer Interaction', 'Industry Studio Project'],
    careers: ['Full-Stack Engineer', 'Systems Architect', 'DevOps Engineer'],
  },
  {
    slug: 'bachelor-of-computer-science-data-science-hons',
    title: 'Bachelor of Computer Science (Data Science) (Hons)',
    schoolSlug: 'information-technology',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus'],
    feeMyrPerYear: 26200,
    feeUsdPerYear: 4700,
    mqaCode: null,
    modules: ['Statistical Inference', 'Data Pipelines & Warehousing', 'Applied Machine Learning', 'Ethics in Automated Decisions'],
    careers: ['Data Scientist', 'Machine Learning Engineer', 'Analytics Engineer'],
  },
  {
    slug: 'bachelor-of-information-technology-cloud-hons',
    title: 'Bachelor of Information Technology (Cloud & Networks) (Hons)',
    schoolSlug: 'information-technology',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 24900,
    feeUsdPerYear: 4450,
    mqaCode: null,
    modules: ['Enterprise Networking', 'Cloud Infrastructure Security', 'Container Orchestration', 'Disaster Recovery'],
    careers: ['Cloud Engineer', 'Site Reliability Engineer', 'Infrastructure Architect'],
  },
  {
    slug: 'master-of-information-technology',
    title: 'Master of Information Technology',
    schoolSlug: 'information-technology',
    level: "Master's",
    duration: '1.5 Years',
    credits: 40,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: 'MQA/FA16152',
    modules: ['Enterprise Systems Architecture', 'Cyber Risk Management', 'Applied Research Methods', 'Master’s Project'],
    careers: ['IT Director', 'Principal Systems Architect', 'Security Lead'],
  },
  {
    slug: 'phd-in-computing',
    title: 'Doctor of Philosophy (PhD) in Computing',
    schoolSlug: 'information-technology',
    level: 'PhD',
    duration: '3 Years (Full-time)',
    credits: null,
    modes: ['On Campus'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Doctoral Seminar', 'Empirical Computing Methods', 'Proposal Defence', 'Viva Voce'],
    careers: ['Research Scientist', 'University Lecturer', 'Chief Technologist'],
  },

  // 8. Healthcare (7 programmes)
  {
    slug: 'diploma-in-pharmacy',
    title: 'Diploma in Pharmacy',
    schoolSlug: 'healthcare',
    level: 'Diploma',
    duration: '3 Years (6 Semesters + Clinical)',
    credits: 94,
    modes: ['On Campus'],
    feeMyrPerYear: 25800,
    feeUsdPerYear: 4650,
    mqaCode: null,
    featured: true,
    modules: ['Pharmaceutics & Compounding', 'Pharmacology & Therapeutics', 'Hospital Pharmacy Practicum', 'Malaysian Poisons Act & Ethics'],
    careers: ['Pharmacy Assistant (Hospital & Community)', 'Pharmaceutical QA Technician', 'Clinical Supply Coordinator'],
  },
  {
    slug: 'diploma-in-physiotherapy',
    title: 'Diploma in Physiotherapy',
    schoolSlug: 'healthcare',
    level: 'Diploma',
    duration: '3 Years (6 Semesters + Clinical)',
    credits: 94,
    modes: ['On Campus'],
    feeMyrPerYear: 25200,
    feeUsdPerYear: 4550,
    mqaCode: null,
    modules: ['Musculoskeletal Anatomy', 'Electrotherapy & Rehabilitation', 'Cardiorespiratory Care', 'Hospital Clinical Placement'],
    careers: ['Physiotherapist', 'Rehabilitation Specialist', 'Sports Therapy Practitioner'],
  },
  {
    slug: 'diploma-in-medical-laboratory-technology',
    title: 'Diploma in Medical Laboratory Technology',
    schoolSlug: 'healthcare',
    level: 'Diploma',
    duration: '3 Years (6 Semesters + Clinical)',
    credits: 94,
    modes: ['On Campus'],
    feeMyrPerYear: 24900,
    feeUsdPerYear: 4500,
    mqaCode: null,
    modules: ['Clinical Haematology', 'Medical Microbiology', 'Chemical Pathology', 'Diagnostic Quality Assurance'],
    careers: ['Medical Laboratory Technologist', 'Clinical Diagnostics Analyst'],
  },
  {
    slug: 'diploma-in-healthcare-management',
    title: 'Diploma in Healthcare Management',
    schoolSlug: 'healthcare',
    level: 'Diploma',
    duration: '2.5 Years (7 Semesters)',
    credits: 90,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 19800,
    feeUsdPerYear: 3600,
    mqaCode: null,
    modules: ['Hospital Operations', 'Health Information & PDPA Compliance', 'Medical Billing & Insurance Governance', 'Public Health Policy'],
    careers: ['Hospital Administration Officer', 'Clinic Operations Manager', 'Health Records Supervisor'],
  },
  {
    slug: 'diploma-in-environmental-health',
    title: 'Diploma in Environmental Health',
    schoolSlug: 'healthcare',
    level: 'Diploma',
    duration: '3 Years',
    credits: 92,
    modes: ['On Campus'],
    feeMyrPerYear: 22400,
    feeUsdPerYear: 4050,
    mqaCode: null,
    modules: ['Occupational Hygiene', 'Water & Food Safety Inspection', 'Vector Control', 'Public Health Legislation'],
    careers: ['Environmental Health Officer', 'HSE Compliance Inspector'],
  },
  {
    slug: 'bachelor-of-healthcare-administration-hons',
    title: 'Bachelor of Healthcare Administration (Hons)',
    schoolSlug: 'healthcare',
    level: "Bachelor's",
    duration: '3 Years (9 Semesters)',
    credits: 120,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: 24600,
    feeUsdPerYear: 4400,
    mqaCode: null,
    modules: ['Healthcare Quality Accreditation', 'Health Economics', 'Clinical Governance', 'Hospital Practicum'],
    careers: ['Healthcare Operations Manager', 'Quality & Patient Safety Lead'],
  },
  {
    slug: 'master-of-public-health-management',
    title: 'Master of Public Health Management',
    schoolSlug: 'healthcare',
    level: "Master's",
    duration: '1.5 Years',
    credits: 42,
    modes: ['On Campus', 'Open & Distance Learning (ODL)'],
    feeMyrPerYear: null,
    feeUsdPerYear: null,
    mqaCode: null,
    modules: ['Epidemiology & Biostatistics', 'Health Systems Policy', 'Community Health Evaluation', 'Applied Research Project'],
    careers: ['Public Health Manager', 'Health Policy Researcher', 'NGO Health Director'],
  },
];

function getSchoolPhoto(schoolSlug: string): { src?: string; caption: string; placeholder: string } {
  switch (schoolSlug) {
    case 'visual-communication':
    case 'built-environment':
      return {
        src: EDITORIAL_PHOTOS.designStudio.src,
        caption: EDITORIAL_PHOTOS.designStudio.caption,
        placeholder: '[PHOTO — 16:9] Studio critique and working tables, USJ 1 campus, natural light',
      };
    case 'hospitality-tourism':
      return {
        src: EDITORIAL_PHOTOS.culinaryKitchen.src,
        caption: EDITORIAL_PHOTOS.culinaryKitchen.caption,
        placeholder: '[PHOTO — 16:9] Culinary students plating in the training kitchen, natural light, faces optional',
      };
    case 'healthcare':
      return {
        src: EDITORIAL_PHOTOS.pharmacyLab.src,
        caption: EDITORIAL_PHOTOS.pharmacyLab.caption,
        placeholder: '[PHOTO — 16:9] Pharmacy compounding and analytical lab benches, USJ 1 campus',
      };
    case 'business-management-accounting':
    case 'education-language-general-studies':
      return {
        src: EDITORIAL_PHOTOS.libraryCommons.src,
        caption: EDITORIAL_PHOTOS.libraryCommons.caption,
        placeholder: '[PHOTO — 16:9] Seminar discussion and learning commons, USJ 1 campus',
      };
    default:
      return {
        src: undefined,
        caption: 'Specialist engineering and computing laboratory, USJ 1 campus.',
        placeholder: `[PHOTO — 16:9] ${schoolSlug === 'engineering' ? 'Engineering workshop instrumentation benches and prototyping tools' : 'Information technology laboratory with dual-screen systems workstations'}, USJ 1 campus, natural light`,
      };
  }
}

export const PROGRAMMES: Programme[] = RAW_62_PROGRAMMES.map((item) => {
  const media = getSchoolPhoto(item.schoolSlug);
  const englishRequirement =
    item.level === 'Foundation' || item.level === 'Certificate'
      ? 'IELTS 4.5 / MUET Band 2.5 or PILC Placement'
      : item.level === 'Diploma'
        ? 'IELTS 5.0 / MUET Band 3.0 or PILC Intensive English'
        : item.level === "Bachelor's"
          ? 'IELTS 5.5–6.0 / MUET Band 3.5 or equivalent'
          : 'IELTS 6.0 / MUET Band 4.0 or equivalent';

  const entryRoutes =
    item.level === 'Diploma'
      ? ['SPM / O-Level with minimum 3 credits (subject requirements apply)', 'UEC Grade B in 3 subjects', 'Recognised Certificate (MQF Level 3) with CGPA 2.00', 'APEL (A) T-4 pathway for working adults']
      : item.level === "Bachelor's"
        ? ['STPM / A-Level / Foundation / Matriculation with CGPA ≥ 2.00', 'Recognised Diploma (MQF Level 4) with credit transfer review', 'APEL (A) T-6 assessment pathway']
        : item.level === 'Foundation' || item.level === 'Certificate'
          ? ['SPM / O-Level with minimum 5 credits (Foundation) or 1–3 credits (Certificate)', 'Equivalent international secondary qualification verified by Admissions']
          : ['Recognised Bachelor’s or Master’s degree with minimum CGPA 2.50–2.75', 'Relevant work experience assessment via APEL (A) T-7 where eligible'];

  return {
    slug: item.slug,
    title: item.title,
    schoolSlug: item.schoolSlug,
    level: item.level,
    duration: item.duration,
    credits: item.credits,
    modes: item.modes,
    intakes: ['January', 'May', 'September'],
    mqaCode: item.mqaCode,
    feeMyrPerYear: item.feeMyrPerYear,
    feeUsdPerYear: item.feeUsdPerYear,
    depositMyr: 3000,
    englishRequirement,
    entryRoutes,
    semesters: [
      { semester: 'Year 1 · Core Foundations', modules: item.modules.slice(0, 2) },
      { semester: 'Year 2 · Studio, Lab & Practice', modules: item.modules.slice(2) },
      { semester: 'Final Year · Capstone & Industry Placement', modules: ['Applied Project / Practicum', 'Professional Ethics & MPU'] },
    ],
    careers: item.careers,
    featured: item.featured,
    photoSlot: media.src,
    photoCaption: media.caption,
    photoPlaceholder: media.placeholder,
  };
});

// 163 genuine articles extracted verbatim from the legacy alfa.edu.my WordPress archive (date descending)
export const NEWS_ARTICLES: NewsArticle[] = rawNewsArticles as NewsArticle[];

// Canonical 104-slug legacy news list audited from alfa.edu.my (102 article pages + 2 redirects)
export const LEGACY_NEWS_PAGE_SLUGS: readonly string[] = legacyNewsSlugsData.pages.map((p) => p.slug);
export const LEGACY_NEWS_ALL_SLUGS: readonly string[] = legacyNewsSlugsData.allSlugs;
export const LEGACY_NEWS_REDIRECTS: ReadonlyArray<{
  slug: string;
  legacyPath: string;
  status: number;
  to: string;
}> = legacyNewsSlugsData.redirects;

const LEGACY_NEWS_PAGE_SLUG_SET = new Set<string>(LEGACY_NEWS_PAGE_SLUGS);

// Exact membership in the canonical legacy news list (no slicing, no date filtering)
export const LEGACY_MAP_NEWS_ARTICLES: NewsArticle[] = NEWS_ARTICLES.filter((n) =>
  LEGACY_NEWS_PAGE_SLUG_SET.has(n.sourceSlug)
);

const TYPE_TO_AREA: Record<string, string> = {
  'news-article': 'News',
  'news-index': 'News',
  'programme-detail': 'Programmes',
  'programme-index': 'Programmes',
  school: 'Schools',
  admissions: 'Admissions',
  fees: 'Fees',
  research: 'Research',
  'campus-life': 'Campus Life',
  academic: 'Language Centre',
  about: 'About',
  sdg: 'About',
  contact: 'Contact',
  utility: 'Utility',
};

const ACTION_MAP: Record<string, LegacyUrlMapping['action']> = {
  '200': '200 Page',
  '301': '301 Redirect',
  '410': '410 Gone',
};

// Complete 212 Legacy URL Map built verbatim from legacy-url-map-canonical.json
// Counts: 194 keep_200 ('200 Page') + 13 merge_301 ('301 Redirect') + 5 retire_410 ('410 Gone') = 212
export const LEGACY_URL_MAP: LegacyUrlMapping[] = legacyUrlMapCanonical.entries.map((entry) => ({
  legacyPath: entry.legacyPath,
  type: entry.type,
  action: ACTION_MAP[entry.action] ?? '200 Page',
  canonicalPath: entry.canonicalPath,
  targetRoute: entry.canonicalPath,
  area: TYPE_TO_AREA[entry.type] ?? 'Utility',
  note: entry.note || (entry.action === '301' ? `301 redirect to ${entry.canonicalPath}` : `Canonical ${entry.canonicalPath}`),
}));
