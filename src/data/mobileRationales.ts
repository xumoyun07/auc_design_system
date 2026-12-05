export interface MobileRationale {
  template: string;
  removed: string;
  merged: string;
  promoted: string;
  why: string;
}

export const MOBILE_RATIONALES: MobileRationale[] = [
  {
    template: 'Public Home (Part A)',
    removed: 'Secondary desktop metadata columns, multi-column school summary prose, and desktop archive links.',
    merged: 'Institutional proof figures merged into a compact 2x2 tabular strip directly under the hero.',
    promoted: 'Single primary headline, 4:5 campus hero crop, and one unmistakable "Explore 62 Programmes" / "Start Application" CTA.',
    why: 'School leavers browsing at night on a 360px phone need institutional proof and programme entry within two thumb scrolls.',
  },
  {
    template: 'Programmes Index (A4 / A03)',
    removed: 'Desktop side-rail filter panel, per-row thumbnails, and multi-column career previews.',
    merged: 'School, Level, and Study Mode selectors merged into a single expandable filter drawer with active count.',
    promoted: 'Single scannable programme rows showing title, level, RM/USD fee, and one-tap Shortlist toggle (≥44px target).',
    why: 'Comparing 62 programmes on 360px fails if desktop cards stack vertically into endless scrolling.',
  },
  {
    template: 'Programme Detail (A4)',
    removed: 'Sidebar anchor navigation and third inline photo (capped at 2 inline photos on mobile).',
    merged: 'Malaysian (RM) and International (USD) fees merged into a tabbed two-line ledger above the fold.',
    promoted: 'Fee, duration, MQA reference ("To be confirmed" if unconfirmed), entry routes, and sticky ≤15% height Apply bar.',
    why: 'Parents and international applicants verify cost, duration, and accreditation before reading syllabus prose.',
  },
  {
    template: 'Admissions & Journey F1 (A05–A14)',
    removed: 'Long multi-section prose layout and parallel sidebar summaries.',
    merged: 'Multi-page academic, English, and document instructions merged into a focused single-column numbered stepper.',
    promoted: 'Save-draft resilience, passport vs preferred name toggle, and single primary Next/Submit button per step.',
    why: 'A first-time applicant must finish Journey F1 on a phone in one sitting on an unstable connection.',
  },
  {
    template: 'Registrar Queue & Lecturer Attendance (R01 / L04)',
    removed: 'Dense secondary columns (address, intake metadata) on phones; desktop preserves full 200-row high-density table.',
    merged: 'Student identity, status, and attendance % merged into compact scannable mobile rows with instant detail sheet.',
    promoted: 'One-tap Present/Absent toggle per student in L04 with visible offline sync queue indicator.',
    why: 'Lecturers mark attendance one-handed in offline classrooms; registrars triage exceptions cleanly on mobile.',
  },
];
