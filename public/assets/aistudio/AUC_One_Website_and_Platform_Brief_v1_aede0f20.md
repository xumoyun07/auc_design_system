# AUC One — website and platform brief for UI/UX design

**Prepared for:** ALFA University College (AUC), Subang Jaya, Malaysia  
**Purpose:** a complete product description of the final public website and the final platform, to be used by a design team or an AI design tool to produce the full UI/UX across devices  
**Version:** 1.0  
**Language of the product:** English and Bahasa Melayu

---

## 0. How to use this document

This is a product brief, not a design specification. It explains what the public website and the platform are, who uses them, what every part does, which rules they must respect, and what counts as good work. It deliberately does **not** prescribe colours, typography, components, grids or motion — those are the designer's job.

The document has two parts. **Part A** is the public website that replaces alfa.edu.my. **Part B** is AUC One, the platform behind it.

What we ask for: a complete, high-fidelity UI/UX design of every area described here, for desktop, tablet and mobile. Each screen should be designed for the device it will actually be used on, not scaled down from a desktop canvas.

What we will judge it on: does it look and feel premium without decoration for its own sake; can a first-time applicant finish an application on a phone in one sitting; can a registrar process fifty files without fatigue; does every state exist (empty, loading, error, no access); does it respect the rules in Part B, sections 7–9.

---

# Part A — The public website

## A1. The job

The university needs a new public website to replace alfa.edu.my. It must carry the same public information as the old site — every programme, every school, every page an applicant might land on — but with a new architecture, a new structure and a new design. The old site is a WordPress brochure; the new one must be the best university website in Malaysia on four measures: efficiency, modernity, taste and security.

It must not be another static site, and it must not be a site that creates chaos with animation, styles and features nobody asked for. The target is calm confidence: premium, fast, obvious to use, and impossible to mistake for a template.

The current site is preserved as a working clone (212 public pages, 62 programmes, 8 schools, 103 news articles and the full asset library). It is the source of truth for content and for the list of pages that must exist.

## A2. Who the site serves

- **Prospective students in Malaysia** — school leavers comparing programmes on a phone, usually at night, often on a slow connection.
- **International applicants** — from more than forty countries; they need fees, visa steps, English requirements and proof that the institution is real.
- **Parents** — they pay, so they look for accreditation, outcomes, safety and contact details.
- **Agents** — they need the programme catalogue, entry requirements and a way to apply on behalf of a student.
- **Current students and staff** — they mostly need a fast route into the portal, plus policies, calendars and contacts.
- **Media, partners and researchers** — they look for leadership, governance, research output and a named contact.

## A3. The benchmark we require before any design

Study the five best university websites in Malaysia — for example Universiti Malaya, USM, UTM, Taylor’s University and Sunway University — and five from the world top 100, for example MIT, Stanford, Oxford, NUS and ETH Zurich. For each, establish three things:

1. **What they do that every serious university site does** — the table stakes.
2. **What makes the strong ones competitive** — the decisions that actually earn applications.
3. **Their gaps, weaknesses and mistakes** — where a better site can win.

Measured on the live sites: only two of ten load images lazily, one declares hreflang, three carry structured data, and half have no usable site search. Malaysian public universities keep fees and entry rules in PDFs; private universities are marketing-led with duplicated programme copy; the global leaders push admissions onto a separate domain. Treat this as a starting point, verify it, and present your own findings before proposing a design.

## A4. What the site must contain

The old site has 212 public URLs. The new site must cover all of them, either as a page or through a deliberate 301 redirect to a better page. The inventory:

| Area | What it contains |
|---|---|
| Home | Position, programmes, proofs, news, how to apply |
| Programmes | 62 programme pages with fee, intakes, duration, MQA reference, entry requirements, modules, careers |
| Schools | 8 school pages with their programmes and staff |
| Admissions | Local, international, English requirements, APEL, how to apply |
| Fees | Tuition, payment methods, scholarships, refund policy |
| Research | Hub, publications, grants, conferences, supervisors |
| News | Index, article pages, archive |
| Campus life | Facilities, student life, accommodation |
| Language centre | PILC courses and placement |
| About | History, leadership, organisation, policies, forms, careers, partners, sustainability |
| Agents | Become an agent; no commission figures anywhere |
| Utility | Search, contact, privacy notice, accessibility statement, 404 |

Programme pages are the heart of the site. Each must read as data, not prose: level, school, duration, modes, intakes, English requirement, MQA code, fee for Malaysian and international students, entry routes, modules by semester, career outcomes, and one clear action. If a fact is not confirmed, the page says so — it never invents a number.

## A5. Rules the university has set

These apply to the public site as much as to the platform.

1. **Agents.** The public site carries the agent application form and explains the process. It must never publish commission rates or a price list; commission is agreed privately between the university and each agent. The platform records which agent referred each student.
2. **Payment.** Billplz is the confirmed gateway. The public site never takes card details: it explains fees and links to the portal where the student pays.
3. **Confidential documents.** Contracts, insurance and internal strategy documents are not published; only public policies and student-facing information appear.
4. **Personal data.** PDPA applies. No student or staff personal data appears in public pages, no real names or photographs without consent, and analytics run without cookies.
5. **NDA.** No internal document is reproduced on the site.

## A6. Mobile is a design, not a fallback

Before any page is adapted, analyse it: what is the page for, who arrives on it, what does the desktop version do, and what does a person need in the first two screens on a phone. Then design the mobile version as its own composition — remove what is not needed, merge what belongs together, promote what matters — rather than shrinking the desktop page.

Every mobile page must be defensible in one sentence: what was removed, what was merged, what moved, and why. Examples of the standard expected: the home page keeps one message and one action; the programme index turns filters into a compact control and each programme into a single scannable row; the programme page puts fee, duration and entry requirements above the fold; admissions becomes a stepper instead of a long document; news becomes a single column with a lead story.

Verify at 320, 360 and 390 pixels. There must be no horizontal scrolling, no hover-only affordance, no target under 44 pixels, and no page that is simply the desktop layout stacked.

## A7. What counts as good

- **Premium, not minimal and not decorated.** It should feel designed by people with taste: strong typography, real photography, considered spacing. No carousels, no parallax, no autoplaying video, no animation that exists to impress.
- **Fast.** Largest Contentful Paint under 2.5 seconds on a throttled phone, no layout shift, no render-blocking surprises.
- **Accessible.** WCAG 2.2 AA: keyboard, screen reader, contrast, reduced motion, meaningful link text.
- **Findable.** Structured data for the institution, programmes and news; clean URLs; a sitemap; and every old URL answered with a 200 or a 301.
- **Safe.** Strict security headers, no third-party scripts before consent, forms protected against abuse, no personal data in URLs.
- **Bilingual.** English and Bahasa Melayu, with the language choice remembered and hreflang declared.

## A8. Technology and libraries

The site is built in React and TypeScript (Next.js App Router), server-rendered and largely static, with a headless content source. Use the libraries that genuinely raise quality — for example motion for considered interaction, Radix primitives for accessible dialogs and sheets, cmdk for a command palette, react-hook-form with zod for forms, sonner for feedback, Leaflet for the campus map — and justify each one against a performance budget of roughly 150 KB of JavaScript per route. Do not add GSAP, Three.js, Lottie, UI kits or carousel libraries.

Interactive features that make the site useful rather than decorative: programme search with filters held in the URL, a saved shortlist, side-by-side programme comparison, a command palette, and forms that validate properly. Every interactive block needs empty, loading and error states.

## A9. What to deliver for the website

1. The benchmark report from A3, with the universal patterns, the competitive advantages and the gaps you found.
2. A page map covering all 212 legacy URLs, showing what becomes a page and what becomes a redirect.
3. Designs for every page at desktop (1440), tablet (834) and phone (390 and 360).
4. The mobile rationale for each template: what was removed, merged or moved, and why.
5. States: empty, loading, error, not-found, and the form states (validation, success, failure).
6. A short note on how the design system scales to the platform in Part B.

## A10. Acceptance for the website

- Every one of the 212 legacy URLs is covered by a page or a redirect.
- Every programme page carries fee, intakes, duration, MQA reference and entry requirements — or says explicitly that they are being confirmed.
- No commission rates, no card forms, no personal data, no internal documents.
- The mobile version of every page is a composition, not a shrink, and works at 360 pixels.
- The benchmark analysis exists and the design answers it.

# Part B — The platform

## B1. The institution

ALFA University College is a private higher-education institution in USJ 1, Subang Jaya, Selangor. It began as a design school, became a college, and has been a university college since the early 2020s. It now teaches 3,276 students — about half of them international, from more than forty countries — across eight schools and 62 programmes, from foundation and diploma to master's and PhD.

Eight schools: Visual Communication; Built Environment; Business, Management, Technology & Accounting; Education, Language & General Studies; Hospitality & Tourism Management; Engineering; Information Technology; Healthcare. Programmes are taught on campus, in open and distance learning mode, and in work-based mode with employers.

Around 390 academic and associated staff and 80–100 professional staff run the institution. It is accredited by the Malaysian Qualifications Agency, holds ISO certification, and recruits through a small network of education agents abroad.

### The problem this platform solves

Today the institution runs on a legacy student management system, an older student portal, a WordPress website, Google Forms for applications, spreadsheets for agent tracking, and email for everything between them. An applicant fills a form and then has no idea what happened. A registrar keeps two records of the same student. Finance reconciles bank transfers by hand. Agents ask for status by email. Nobody can answer a simple question — how many students from Nigeria are at offer stage for the September intake — without three days of work.

AUC One replaces that with one system of record, one login, and one place where a student, an applicant, an agent and a member of staff each see exactly what they need.

---

## B2. What AUC One is

AUC One is the operating system of the institution. It covers the whole student lifecycle and the academic and financial operations around it:

- from first enquiry to graduation and alumni relations;
- from agent recruitment to commission-free referral records;
- from invoice to payment, refund and general-ledger export;
- from contract to teaching load to leave;
- from programme approval to module registration to results.

It is built as one codebase — React Native with TypeScript — that runs as a web application, as native iOS and Android apps, and inside a desktop shell for Windows and macOS. A student on a phone, a lecturer on a tablet in a classroom and a registrar on a desktop see the same data, designed for the device in their hand.

There is no separate mobile app with fewer features. The mobile experience is a first-class design of the same product.

---

## B3. Users

Eleven roles. Some are external, some internal, and one is read-only by design.

| Role | Who they are | What they do in the platform |
|---|---|---|
| Applicant | A prospective student, Malaysian or international | Creates an account, applies, uploads documents, tracks status, accepts an offer, pays the deposit, follows the visa case |
| Agent | An education agent recruiting for AUC abroad | Applies to represent AUC, submits applications on behalf of students, uploads their documents, tracks their status; no commission figures anywhere |
| Student | Enrolled at any level | Sees timetable, attendance, assessments, results; registers modules; pays fees; requests letters and transcripts; tracks visa, hostel and graduation |
| Lecturer | Academic staff teaching or supervising | Marks attendance, enters and moderates grades, manages assessments, supervises postgraduates, messages students |
| Admissions Officer | Reviews applications and issues offers | Works the queue, verifies documents, builds offers, manages intakes, agents and enquiries |
| Registrar | Owns records and academic regulations | Student records, registration administration, results board, graduation, transcripts, programme versions |
| Finance Officer | Fees and money | Invoices, payments and reconciliation, refunds, scholarships, loans and sponsors, GL export |
| HR Officer | Staff and workload | Staff records, contracts, leave, teaching workload, recruitment, payroll export |
| Management | Vice-Chancellor, Managing Director, Deans | Read-only dashboards and reports: admissions, finance, academic performance, exceptions |
| Administrator | IT and system owner | Users and roles, permissions, integrations, audit log, data protection, reference data, settings |
| Auditor | Internal auditor | Read-only evidence: audit trail, access reviews, compliance reports |

A person can hold more than one role (a lecturer who is also a programme leader, for example). Roles are additive; permissions are the union, never a subtraction.

---

## B4. What the platform does: 22 modules

### Admissions and recruitment

1. **Enquiries and CRM.** Every enquiry, from a fair, a website form, WhatsApp or an agent, becomes a lead with a source, an owner and a follow-up date. Campaigns and conversion are visible by source and country.
2. **Applications, offers and acceptance.** An application carries personal details, academic history, English proficiency, documents and programme choice. Admissions reviews, verifies documents, issues an offer with conditions and a fee schedule, and the applicant accepts and pays a deposit. Every step is timestamped.
3. **Visa cases (EMGS).** International applicants get a case that mirrors the EMGS stages: offer letter, submission, approval, eVAL, single-entry visa, arrival, student pass. The student and the international office see the same state.
4. **Agents and referral attribution.** Agents apply to represent AUC, are approved or rejected, and manage their own applicants. The platform records which agent referred which student. It does **not** hold commission rates or price lists: commercial terms are private between the university and each agent.
5. **Programme catalogue.** Every programme with level, school, MQA reference, credits, duration, modes, intakes and entry requirements. Versions are kept, because a student admitted in 2024 must still have the regulations they were admitted under.

### Student lifecycle

6. **Student record.** One record per student: identity, contact, nationality, passport and visa, programme, status, academic history, documents, financial standing. Every change is audited.
7. **Registration.** Module selection for a semester, with prerequisites, clash detection, credit limits and advisor or registrar approval. Windows open and close on dates set by the registrar.
8. **Timetable, rooms and teaching load.** Classes, rooms, lecturers and semester weeks. Teaching load feeds HR.
9. **Attendance.** Captured by the lecturer in class, ideally on a phone, and it must work when the classroom Wi-Fi does not. Students see their own percentage and absences; the registrar sees exceptions.
10. **Assessment, moderation, results, graduation.** Assessment structure per module, marks entry, internal moderation, results board, release, appeals, graduation eligibility and the ceremony list.
11. **Student requests.** Letters (enrolment, visa, bank), transcripts, deferment, withdrawal, appeals. Each is a request with a status, a responsible office and a deadline.
12. **Postgraduate.** Supervision, milestones, progress reviews, proposal defence, viva, corrections, grants.
13. **APEL.** Portfolio submission, assessment, credit award for prior experiential learning, with its own assessors and fees.

### Money

14. **Fees, invoices, payments, refunds.** Invoices per semester with lines by programme and nationality, payment plans, receipts, refunds with approval, and scholarships applied to invoices.
15. **Loans, sponsors and receivables.** PTPTN and other loan bodies, corporate sponsors, ageing of receivables, and the general-ledger export accounting expects.
16. **Online payment.** Students pay through Billplz, which is the confirmed payment gateway. The platform hands off to Billplz, receives the result and reconciles it. Card data never touches AUC One.

### People and operations

17. **HR.** Staff records, contracts with expiry alerts and e-signature, leave requests and approvals, teaching and non-teaching workload, recruitment pipeline, monthly payroll export.
18. **Hostel.** Allocation, room inventory, hostel fees, check-in and check-out.
19. **Documents and e-signature.** Versions, access rights, retention periods and signatures for offer letters, contracts, policies and transcripts.
20. **Notifications.** In-app, email and WhatsApp, with templates per event and per role, and a preference centre that respects PDPA consent.
21. **Audit trail and compliance.** Who did what, when, from where, and what changed — for every record that matters. Evidence is exportable for MQA and internal audit.
22. **Reporting and statutory returns.** Enrolment, results, finance, attendance, agent performance, statutory returns, board pack. Every number has a definition, an owner and a date.

Integrations: EMGS, Billplz, the accounting package, payroll, the learning platform, and the library and door-access systems. Each integration has a visible status, a failure behaviour and a named owner.

---

## B5. The pages of the platform

The list below is the coverage map: every area and every screen the platform needs. It is not a layout instruction. For each screen, the design should decide the structure that serves the task best on each device.

Device priority means: **Phone first** — the primary use happens on a phone, so design that first; **Desktop first, mobile read** — a dense staff workspace, with a workable mobile version for checking; **Both** — genuinely used on both.

Template for each screen: *the purpose it serves*. The design must also include empty, loading, error and no-access states wherever they can occur.

### Applicant (18 screens)

*Prospective student, not yet enrolled.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| A01 | Sign in and create account | Email OTP access for applicants | Must | Phone first, then desktop |
| A02 | Applicant dashboard | Status, next action, deadlines | Must | Phone first, then desktop |
| A03 | Programme finder | Search 62 programmes, filters, shortlist | Must | Phone first, then desktop |
| A04 | Programme shortlist | Saved programmes side by side | Should | Phone first, then desktop |
| A05 | Start application | Choose programme, intake, study mode | Must | Phone first, then desktop |
| A06 | Personal details | Identity, contact, nationality | Must | Phone first, then desktop |
| A07 | Academic history | Qualifications with certificates | Must | Phone first, then desktop |
| A08 | English proficiency | IELTS, MUET, equivalent | Must | Phone first, then desktop |
| A09 | Documents upload | Passport, transcripts, photo, health form | Must | Phone first, then desktop |
| A10 | Review and submit | Check all sections before submission | Must | Phone first, then desktop |
| A11 | Application status | Timeline: submitted, reviewed, offer, visa | Must | Phone first, then desktop |
| A12 | Offer and acceptance | Read offer, accept, pay deposit | Must | Phone first, then desktop |
| A13 | Deposit payment | Billplz checkout handoff | Must | Phone first, then desktop |
| A14 | Visa tracker | EMGS stages and eVAL | Must | Phone first, then desktop |
| A15 | Messages | Thread with admissions | Should | Phone first, then desktop |
| A16 | Notifications | Deadlines, document requests | Should | Phone first, then desktop |
| A17 | Profile and settings | Contact details, language, password | Should | Phone first, then desktop |
| A18 | Help and FAQ | Answers before applying | Could | Phone first, then desktop |

### Agent (12 screens)

*Recruitment agent; no commission data in the platform.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| G01 | Agent sign in | Separate agent account | Must | Phone first, then desktop |
| G02 | Agent dashboard | Applicants by stage, actions due | Must | Phone first, then desktop |
| G03 | My applicants | All applicants referred by this agent | Must | Phone first, then desktop |
| G04 | New student application | Start an application on behalf | Must | Phone first, then desktop |
| G05 | Applicant detail | Status, documents, offer, messages | Must | Phone first, then desktop |
| G06 | Document upload | Checklist and missing items | Must | Phone first, then desktop |
| G07 | Referral record | Which students this agent referred | Must | Phone first, then desktop |
| G08 | Messages | Thread with admissions | Should | Phone first, then desktop |
| G09 | Agent profile and agreement | Company, licence, status | Should | Phone first, then desktop |
| G10 | Notifications | Status changes, document requests | Should | Phone first, then desktop |
| G11 | Become an agent | Public application to represent ALFA | Should | Phone first, then desktop |
| G12 | Help and guidelines | Process, documents, timelines | Could | Phone first, then desktop |

### Student (22 screens)

*Enrolled student, all levels.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| S01 | Student dashboard | Today, deadlines, balance, alerts | Must | Phone first, then desktop |
| S02 | My programme | Programme, modules, progress | Must | Phone first, then desktop |
| S03 | Timetable | Week and day view, room, lecturer | Must | Phone first, then desktop |
| S04 | Attendance | Per module, percentage, absences | Must | Phone first, then desktop |
| S05 | Assessments and deadlines | What is due and when | Must | Phone first, then desktop |
| S06 | Results | Grades by semester, GPA | Must | Phone first, then desktop |
| S07 | Fees and invoices | Balance, due dates, invoice list | Must | Phone first, then desktop |
| S08 | Pay now | Billplz checkout | Must | Phone first, then desktop |
| S09 | Payment history | Receipts and statements | Should | Phone first, then desktop |
| S10 | Registration | Module selection with prerequisites | Must | Phone first, then desktop |
| S11 | Module detail | Outline, lecturer, materials | Should | Phone first, then desktop |
| S12 | Course materials | Links to LMS, files, reading | Could | Phone first, then desktop |
| S13 | Requests | Letters, transcript, deferment, appeal | Must | Phone first, then desktop |
| S14 | Request status | Track each request | Must | Phone first, then desktop |
| S15 | Hostel | Allocation, room, fees | Should | Phone first, then desktop |
| S16 | Library account | Loans, holds, fines | Could | Phone first, then desktop |
| S17 | Messages | Registry, finance, lecturer | Should | Phone first, then desktop |
| S18 | Notifications | Everything important | Must | Phone first, then desktop |
| S19 | Profile and documents | Personal data, passport, IC | Must | Phone first, then desktop |
| S20 | Visa and passport | Student pass validity, renewals | Must | Phone first, then desktop |
| S21 | Graduation status | Eligibility, ceremony, documents | Could | Phone first, then desktop |
| S22 | Help | Who to ask | Could | Phone first, then desktop |

### Lecturer (12 screens)

*Academic staff teaching or supervising.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| L01 | Lecturer dashboard | Today's classes, marking due, alerts | Must | Phone first, then desktop |
| L02 | My classes | Modules taught this semester | Must | Phone first, then desktop |
| L03 | Class roster | Students, attendance, grades | Must | Phone first, then desktop |
| L04 | Mark attendance | One tap per student, works offline | Must | Phone first, then desktop |
| L05 | Grade entry | Marks per assessment | Must | Phone first, then desktop |
| L06 | Moderation and submission | Send results to registrar | Must | Phone first, then desktop |
| L07 | Assessment setup | Weights, deadlines, rubrics | Should | Phone first, then desktop |
| L08 | Student academic profile | History, attendance, results | Should | Phone first, then desktop |
| L09 | Supervision | Postgraduate milestones and meetings | Should | Phone first, then desktop |
| L10 | Messages | With students and registry | Could | Phone first, then desktop |
| L11 | Notifications | Deadlines and approvals | Should | Phone first, then desktop |
| L12 | My timetable | Teaching and consultation hours | Could | Phone first, then desktop |

### Admissions Officer (9 screens)

*Reviews applications and issues offers.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| O01 | Admissions queue | Applications by stage and intake | Must | Desktop first, mobile read |
| O02 | Application review | Documents, eligibility, notes | Must | Desktop first, mobile read |
| O03 | Document verification | Mark verified, request missing | Must | Desktop first, mobile read |
| O04 | Offer builder | Programme, intake, conditions, fees | Must | Desktop first, mobile read |
| O05 | Intake dashboard | Targets, offers, deposits, visas | Should | Desktop first, mobile read |
| O06 | Enquiries CRM | Leads, source, follow-up | Should | Desktop first, mobile read |
| O07 | Agent management | Agents, referrals, documents | Should | Desktop first, mobile read |
| O08 | Notifications | New applications, expiring offers | Should | Desktop first, mobile read |
| O09 | Admissions reports | Conversion by country and school | Could | Desktop first, mobile read |

### Registrar (12 screens)

*Owns student records, results, graduation.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| R01 | Registrar dashboard | Registration, results, graduation | Must | Desktop first, mobile read |
| R02 | Student search | Find any student or record | Must | Desktop first, mobile read |
| R03 | Student record 360 | Everything about one student | Must | Desktop first, mobile read |
| R04 | Registration administration | Approve, override, close windows | Must | Desktop first, mobile read |
| R05 | Results board | Moderate, approve, release | Must | Desktop first, mobile read |
| R06 | Graduation list | Eligibility and ceremony list | Should | Desktop first, mobile read |
| R07 | Transcripts | Issue and track | Should | Desktop first, mobile read |
| R08 | Academic calendar | Terms, weeks, deadlines | Should | Desktop first, mobile read |
| R09 | Module catalogue | Modules, credits, prerequisites | Should | Desktop first, mobile read |
| R10 | Programme versions | MQA references and versions | Should | Desktop first, mobile read |
| R11 | Notifications | Approvals waiting | Should | Desktop first, mobile read |
| R12 | Registry reports | Statutory returns | Could | Desktop first, mobile read |

### Finance Officer (10 screens)

*Invoices, payments, refunds, reconciliation.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| F01 | Finance dashboard | Receivables, collections, refunds | Must | Desktop first, mobile read |
| F02 | Invoices | All invoices with filters | Must | Desktop first, mobile read |
| F03 | Invoice detail | Lines, payments, adjustments | Must | Desktop first, mobile read |
| F04 | Payments and reconciliation | Match Billplz and bank transfers | Must | Desktop first, mobile read |
| F05 | Refunds | Request, approve, pay out | Must | Desktop first, mobile read |
| F06 | Scholarships and discounts | Awards applied to invoices | Should | Desktop first, mobile read |
| F07 | Loans and sponsors | PTPTN, sponsors, disbursement | Should | Desktop first, mobile read |
| F08 | GL export | Journal to accounting | Should | Desktop first, mobile read |
| F09 | Finance reports | Ageing, collection, by school | Could | Desktop first, mobile read |
| F10 | Notifications | Failed payments, disputes | Should | Desktop first, mobile read |

### HR Officer (9 screens)

*Contracts, leave, workload, recruitment.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| H01 | HR dashboard | Headcount, leave, contracts | Must | Desktop first, mobile read |
| H02 | Staff directory | Find staff and roles | Must | Desktop first, mobile read |
| H03 | Staff record | Contract, qualifications, workload | Must | Desktop first, mobile read |
| H04 | Leave requests | Apply and approve | Must | Desktop first, mobile read |
| H05 | Teaching workload | Hours per staff against norm | Should | Desktop first, mobile read |
| H06 | Recruitment | Vacancies and candidates | Should | Desktop first, mobile read |
| H07 | Payroll export | Monthly file for payroll | Should | Desktop first, mobile read |
| H08 | Contracts and documents | E-signature and expiry | Should | Desktop first, mobile read |
| H09 | Notifications | Approvals, expiring contracts | Should | Desktop first, mobile read |

### Management (8 screens)

*VC, MD, Deans: read-only dashboards.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| M01 | Executive dashboard | Admissions, finance, academic health | Must | Both |
| M02 | Admissions funnel | Enquiries to enrolment by intake | Should | Both |
| M03 | Finance KPIs | Collection, arrears, cost | Should | Both |
| M04 | Academic performance | Pass rates, results, attendance | Should | Both |
| M05 | Enrolment mix | By school, level, nationality | Should | Both |
| M06 | Reports library | Saved and scheduled reports | Should | Both |
| M07 | Alerts and exceptions | What needs attention | Should | Both |
| M08 | Data export | CSV, PDF, board pack | Could | Both |

### Administrator (10 screens)

*IT and system configuration.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| D01 | System dashboard | Health, jobs, integrations | Must | Desktop first, mobile read |
| D02 | Users and roles | Create, disable, assign | Must | Desktop first, mobile read |
| D03 | Permissions matrix | Role by module access | Must | Desktop first, mobile read |
| D04 | Integrations | EMGS, Billplz, LMS, accounting, payroll | Must | Desktop first, mobile read |
| D05 | Audit log | Who did what, when | Must | Desktop first, mobile read |
| D06 | Data protection | Consent, retention, erasure requests | Must | Desktop first, mobile read |
| D07 | Notification templates | Email, SMS, WhatsApp copy | Should | Desktop first, mobile read |
| D08 | Reference data | Schools, programmes, intakes, rooms | Should | Desktop first, mobile read |
| D09 | System settings | Branding, languages, policies | Should | Desktop first, mobile read |
| D10 | Backup and incidents | Restore tests, incident log | Should | Desktop first, mobile read |

### Auditor (4 screens)

*Internal auditor, read-only evidence.*

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| U01 | Audit dashboard | Evidence coverage and open findings | Should | Desktop first, mobile read |
| U02 | Evidence search | Find records by student, user, date | Should | Desktop first, mobile read |
| U03 | Compliance reports | PDPA, MQA, financial controls | Should | Desktop first, mobile read |
| U04 | Access review | Who has access to what | Could | Desktop first, mobile read |

### Shared screens (all roles)

| ID | Screen | Purpose | Priority | Devices |
|---|---|---|---|---|
| X01 | Sign in and MFA | One entry for every role | Must | Both |
| X02 | Global search and command palette | Jump to any record or action | Must | Both |
| X03 | Notification centre | All roles, grouped by priority | Must | Both |
| X04 | Profile and preferences | Name, photo, language, password | Must | Both |
| X05 | Empty states | What to do when there is nothing | Must | Both |
| X06 | Error and offline states | Recover without losing work | Must | Both |
| X07 | Permission denied | Explain and offer a path | Must | Both |
| X08 | Help centre | Answers per role | Could | Both |

---

## B6. Core journeys

These are the paths that must feel effortless. Each one crosses several screens and at least one role boundary.

**F1. Application to enrolment** — A05 -> A06 -> A07 -> A08 -> A09 -> A10 -> A11 -> A12 -> A13 -> A14 -> S01
**F2. Agent refers a student** — G11 -> G02 -> G04 -> G06 -> G05 -> G07
**F3. Student pays fees** — S07 -> S08 -> S09
**F4. Semester registration** — S10 -> S11 -> R04
**F5. Attendance in class** — L04 -> S04 -> R01
**F6. Results release** — L05 -> L06 -> R05 -> S06
**F7. Transcript request** — S13 -> S14 -> R07
**F8. Hostel allocation** — S15 -> R04
**F9. APEL claim** — S13 -> R03 -> R05
**F10. Staff leave** — H04 -> H01
**F11. Monthly leadership review** — M01 -> M02 -> M03 -> M07 -> M08
**F12. Offline attendance capture** — L04 -> X06

The most important of them is **F1, application to enrolment**: it is the only journey a person takes before they trust us with money and documents. On a phone, on a slow connection, without a laptop.

---

## B7. Rules the platform must express

- **One login.** Every role enters through the same sign-in, with two-factor authentication for staff, admissions and finance.
- **Application statuses** move only forward: draft, submitted, under review, documents requested, offer issued, offer accepted, deposit paid, visa in progress, enrolled, withdrawn, rejected. Nobody skips a stage; every change carries a person, a time and a reason.
- **Offers** carry programme, intake, mode, fee schedule, conditions and an expiry date. An expired offer cannot be accepted.
- **Deposits** are paid through Billplz. Until the payment is confirmed by Billplz, the application does not move to deposit paid.
- **Visa cases** cannot advance to eVAL without a confirmed deposit and complete documents; a rejection returns the case to a documented state with the reason recorded.
- **Registration** is only possible inside the window set by the registrar, with prerequisites met, no timetable clash, and within credit limits. Overrides require registrar approval and a reason.
- **Attendance** below the threshold set per programme triggers an alert to the student, the lecturer and the registrar.
- **Results** go from entered to moderated to approved to released; a student cannot see a mark before release, and a released mark can only change through an appeal.
- **Fees** are invoiced in ringgit for Malaysian students and in US dollars for international students; both are recorded, one ledger currency.
- **Refunds** require a request, an approval and evidence of payment; the gateway result is stored, not recomputed.
- **Documents** have retention periods by type; nothing is deleted before its period; deletion is soft and audited.
- **Agent attribution**: the referring agent is recorded on the student, immutably, from the first application. Commission figures are never stored or displayed.
- **Every write is audited**: user, role, time, IP, before and after.

---

## B8. Constraints from the university

These are negotiated positions, not preferences.

1. **Agent recruitment.** The agent area covers the application form, submission of student applications and status tracking for the agent's own applicants. Commission price lists will not be provided and must not appear anywhere in the platform. The platform records which agent referred each student; commercial terms are handled directly between the university and each agent.
2. **Online fee payment.** Students pay fees through the platform. Billplz is the confirmed gateway. The provider contract is commercial and will not be shared; technical access details are supplied by the university through a secure channel during the build. The design must assume a hosted checkout handoff, not a card form inside the platform.
3. **Confidential documents.** Contracts, insurance policies and internal strategic documents are supplied only as summaries. The platform should not assume access to full commercial documents.
4. **Personal data.** Anything containing student or staff personal information — application samples, EMGS rejection notices, scholarship registers, loan records, staff lists — is anonymised, redacted or replaced with synthetic data in the same format, under the Personal Data Protection Act 2010. Designs must use synthetic data only.
5. **Non-disclosure.** An NDA is in place before any university document is shared. The design work must not reproduce internal documents verbatim in mockups.

---

## B9. Data protection and security, as the user experiences it

- Consent is explicit and separate from terms; marketing consent can be withdrawn without losing access.
- A person sees exactly their own data, and staff see the minimum needed for their role.
- Sensitive documents (passport, medical, disciplinary) are marked and controlled separately from ordinary documents.
- Every role has a visible 'why can I see this' — the record shows who has accessed it.
- Sessions expire; devices can be reviewed and revoked; staff actions are traceable.
- There is a visible path to request access, correction or deletion, and to report a data concern.

---

## B10. Devices and environments

- **Web on desktop** — the working environment for admissions, registry, finance, HR and administration. Dense, keyboard-friendly, made for long sessions and large tables.
- **Tablet** — used on campus: attendance, student services counters, management review. Touch-first, portrait and landscape.
- **Phone** — the primary device for applicants, students and lecturers. Slow networks, one hand, interruptions, offline classrooms.
- **Desktop application** — a shell for staff who need printing, scanning and file access at the registry counter.

Requirements that apply across devices: everything important reachable in a few taps; no dead ends; forms that survive a lost connection; large enough targets; readable in sunlight; and a mobile design that is composed for the phone rather than a compressed desktop page.

---

## B11. Language and formats

- Interface in English and Bahasa Melayu. The choice is remembered per person, and documents are produced in the language the student chose.
- Dates in Malaysian format (8 November 2026), times in 24-hour, currency as RM 12,500 and USD 2,800, with tabular figures so amounts line up.
- Names, addresses and qualifications follow Malaysian convention. International applicants may have one name, or a passport name that differs from their preferred name — the platform must handle both.

---

## B12. What good looks like

- **Premium, not decorated.** It should look like a serious institution that cares about craft, not like a template and not like a marketing landing page. No carousels, no parallax, no animation that exists to impress.
- **Calm under density.** Staff screens carry many rows and many actions; the design must stay legible at 200 rows and at 320 pixels wide.
- **The mobile version is a design, not a fallback.** Every screen must answer: what does the person need here, in one hand, in twenty seconds?
- **Failure is designed.** Slow network, expired session, rejected document, payment failed, no permission — each has a clear, calm state and a next step.
- **Accessibility is not optional**: keyboard, screen reader, contrast, reduced motion, and no meaning carried by colour alone.
- **Speed is part of the design.** The heaviest screens are staff tables; they must stay responsive on a normal laptop.

---

## B13. What we ask the designer to produce

1. A complete set of screens covering Part B, section 5, each designed for its devices.
2. The four states for every screen where they apply: default, empty, loading, error, plus no-access.
3. The twelve journeys in Part B, section 6, shown end to end.
4. A responsive set: desktop (1440), tablet (834), phone (390 and 360).
5. Flows for the staff roles that work in bulk: queue, review, approve, reject, release.
6. A short rationale for the mobile design of the five most important screens: what was removed, merged or moved, and why.
7. Synthetic data only, with realistic Malaysian and international names, programmes from the catalogue, and amounts in RM and USD.

---

## B14. Acceptance checklist

- Every role in Part B, section 3 has its screens, and every module in Part B, section 4 is represented.
- Every screen has a mobile version that is a design, not a shrink.
- Empty, loading, error and no-access states exist where they can occur.
- No commission figures, price lists or rate cards anywhere.
- No card forms: payment is a Billplz handoff.
- No real personal data; no identifiable student photos.
- The twelve journeys are complete and have no dead ends.
- Staff tables remain usable at 200 rows and on a phone.
- The applicant journey on a phone can be completed in one sitting.
- Nothing in the design contradicts Part B, section 7 and 8.

---

## Appendix A. Vocabulary

**Programme** — a qualification (Diploma in Pharmacy). **Module** — a subject within it. **Intake** — a starting cohort (January, May, September). **Offer** — the admission decision and its conditions. **eVAL** — the Electronic Visa Approval Letter issued through EMGS. **APEL** — accreditation of prior experiential learning. **PTPTN** — the Malaysian national student loan scheme. **Registry** — the office that owns student records. **Block** — a scheduled teaching activity. **Semester** — a study period within an academic session.

## Appendix B. Synthetic data

Use Malaysian names with Malay, Chinese and Indian naming conventions, and international names from Nigeria, China, Bangladesh, Indonesia, Pakistan, Sri Lanka and Central Asia. Student numbers follow the format AUC-2026-00417. Phone numbers use the +60 1x-xxx xxxx pattern. Addresses use real Selangor districts but fictional street numbers. Amounts are plausible: diploma tuition RM 18,000–28,000 per year, international USD 3,000–5,000, deposit RM 3,000.

