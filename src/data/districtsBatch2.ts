import type { DistrictConfig, DistrictMandalRecord } from './districts360';

function mkMandal(
  districtSlug: string,
  divisionSlug: string,
  divisionName: string,
  name: string,
  opts: Partial<DistrictMandalRecord> = {}
): DistrictMandalRecord {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return {
    id: `${districtSlug}-m-${slug}`,
    name,
    slug,
    divisionSlug,
    divisionName,
    classification: opts.classification ?? 'rural_mandal',
    linkedRoute: opts.linkedRoute,
    ulbName: opts.ulbName,
    expectedWards: opts.expectedWards ?? null,
    status: opts.status ?? 'PENDING_VERIFICATION',
    note: opts.note,
  };
}

export const DISTRICTS_BATCH_2: DistrictConfig[] = [
  // 6. ANNAMAYYA DISTRICT — 3 Revenue Divisions, 25 Mandals (G.O.Ms.No.528, eff. 31 Dec 2025)
  {
    slug: 'annamayya',
    name: 'Annamayya District',
    shortName: 'Annamayya',
    code: 'DIST 06 · 25M',
    state: 'Andhra Pradesh',
    hq: 'Madanapalle',
    center: { lat: 13.5503, lng: 78.5029 },
    defaultZoom: 9,
    accentColor: '#B45309',
    summary:
      'Post-31 Dec 2025 restructured Annamayya District headquartered at Madanapalle with 3 Revenue Divisions, 25 Mandals, and 4 tracked ULBs (G.O.Ms.No.528).',
    restructuringNote:
      'G.O.Ms.No.528 (30 Dec 2025, effective 31 Dec 2025) shifted headquarters to Madanapalle, added Chowdepalle, Punganur, Sodam & Somala from Chittoor, and moved 9 former mandals (incl. Rajampet, Nandalur, Veeraballe, T. Sundupalle, Kodur) out. Do not use the old 30-mandal Rayachoti-HQ structure.',
    baselineMetrics: {
      revenueVillages: 362,
      revenueVillagesLabel: 'District demography baseline (362 RV; AUDA schedule lists 378 separately)',
      gramPanchayats: 411,
      gramPanchayatsLabel: 'Official GP directory baseline (cluster-HQ GPs pending LGD check)',
      sourceNote: 'Annamayya portal demography & village-panchayats directory; reconcile with LGD.',
    },
    planningAuthorities: [
      {
        name: 'Annamayya Urban Development Authority (AUDA)',
        gazetteRef: 'AP Gazette Weekly 2026-08-17.405',
        url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-17.405/pdf/',
        note: 'Planning-authority jurisdiction (378 villages in schedule); NOT the revenue district boundary.',
      },
    ],
    historicalTransfers: [
      { record: 'Chowdepalle, Punganur, Sodam, Somala', from: 'Chittoor District', to: 'Annamayya District', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.528' },
      { record: 'Rajampet, Nandalur, Veeraballe, T. Sundupalle', from: 'Annamayya District', to: 'YSR Kadapa District', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.528 / 529' },
      { record: 'Kodur, Penagalur, Chitvel, Pullampeta, Obulavaripalle', from: 'Annamayya District', to: 'Tirupati / Reassigned', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.528' },
    ],
    officialSources: [
      { label: 'Annamayya District Portal', url: 'https://annamayya.ap.gov.in/' },
      { label: 'G.O.Ms.No.528 Restructuring Gazette (Dec 2025)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.959/pdf/' },
      { label: 'Village Panchayats Directory', url: 'https://annamayya.ap.gov.in/village-panchayats/' },
      { label: 'Oct 2026 Municipal Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
    ],
    reconciliationNotes: [
      'Old district demography page still mentions 97 municipal wards, conflicting with Oct 2026 ward schedule (Madanapalle 48 + Punganur 36 + Rayachoti 44 = 128 across 3 municipalities alone).',
      'B. Kothakota Nagar Panchayat ward count is flagged PENDING_VERIFICATION.',
      'Aliases preserved without duplicates: B. Kothakota / Beerongi Kothakota; Chinnamandem / Chinamandem; Valmikipuram / Vayalpad.',
    ],
    divisions: [
      { slug: 'madanapalle-division', name: 'Madanapalle Revenue Division', mandalCount: 11 },
      { slug: 'pileru-division', name: 'Pileru Revenue Division', mandalCount: 8 },
      { slug: 'rayachoti-division', name: 'Rayachoti Revenue Division', mandalCount: 6 },
    ],
    mandals: [
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Madanapalle', { classification: 'urban_mixed', ulbName: 'Madanapalle Municipality', expectedWards: 48, status: 'IMPLEMENTED', note: 'District headquarters; 48 wards per Oct 2026 Gazette.' }),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Nimmanapalle'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Ramasamudram'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Thamballapalle'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Mulakalacheruvu'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Peddamandyam'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Kurabalakota'),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Pedda Thippa Samudram', { note: 'Alias: Peddathippasamudram.' }),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Beerongi Kothakota', { classification: 'urban_mixed', ulbName: 'B. Kothakota Nagar Panchayat', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Alias: B. Kothakota. Verify latest NP ward delimitation.' }),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Chowdepalle', { status: 'IMPLEMENTED', note: 'Transferred from Chittoor District (eff. 31 Dec 2025).' }),
      mkMandal('annamayya', 'madanapalle-division', 'Madanapalle Revenue Division', 'Punganur', { classification: 'urban_mixed', ulbName: 'Punganur Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: 'Transferred from Chittoor District; 36 wards per Oct 2026 Gazette.' }),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Sodam', { status: 'IMPLEMENTED', note: 'Transferred from Chittoor District (eff. 31 Dec 2025).' }),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Somala', { status: 'IMPLEMENTED', note: 'Transferred from Chittoor District (eff. 31 Dec 2025).' }),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Pileru'),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Gurramkonda'),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Kalakada'),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Kambhamvari Palle', { note: 'Alias: Kambhamvaripalle.' }),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Kalikiri'),
      mkMandal('annamayya', 'pileru-division', 'Pileru Revenue Division', 'Valmikipuram', { note: 'Historical alias: Vayalpad.' }),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Rayachoti', { classification: 'urban_mixed', ulbName: 'Rayachoti Municipality', expectedWards: 44, status: 'IMPLEMENTED', note: '44 wards per Oct 2026 Gazette.' }),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Sambepalli'),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Chinnamandem', { note: 'Alias: Chinamandem.' }),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Galiveedu'),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Lakkireddipalli'),
      mkMandal('annamayya', 'rayachoti-division', 'Rayachoti Revenue Division', 'Ramapuram'),
    ],
    ulbs: [
      { id: 'anm-madanapalle', name: 'Madanapalle Municipality', category: 'municipality', divisionName: 'Madanapalle', mandalName: 'Madanapalle', expectedWards: 48, gazetteRef: 'AP Gazette 2026-10-14.896', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED', coords: { lat: 13.5503, lng: 78.5029 } },
      { id: 'anm-punganur', name: 'Punganur Municipality', category: 'municipality', divisionName: 'Madanapalle', mandalName: 'Punganur', expectedWards: 36, gazetteRef: 'AP Gazette 2026-10-14.896', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'anm-rayachoti', name: 'Rayachoti Municipality', category: 'municipality', divisionName: 'Rayachoti', mandalName: 'Rayachoti', expectedWards: 44, gazetteRef: 'AP Gazette 2026-10-14.896', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'anm-bkothakota', name: 'B. Kothakota Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Madanapalle', mandalName: 'Beerongi Kothakota', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Verify current statutory category & separate ward delimitation schedule.' },
    ],
  },

  // 7. YSR KADAPA DISTRICT — 5 Revenue Divisions, 40 Mandals (G.O.Ms.No.529, eff. 31 Dec 2025)
  {
    slug: 'ysr-kadapa',
    name: 'YSR Kadapa District',
    shortName: 'YSR Kadapa',
    code: 'DIST 07 · 40M',
    state: 'Andhra Pradesh',
    hq: 'Kadapa',
    center: { lat: 14.4799, lng: 78.8235 },
    defaultZoom: 9,
    accentColor: '#0F766E',
    summary:
      'Restructured 40-mandal YSR Kadapa District across 5 Revenue Divisions (Badvel, Kadapa, Jammalamadugu, Pulivendula, Rajampet) with 9 ULB entries per G.O.Ms.No.529.',
    restructuringNote:
      'G.O.Ms.No.529 (30 Dec 2025, effective 31 Dec 2025) transferred Rajampet, Nandalur, Veeraballe & T. Sundupalle from Annamayya into the new Rajampet Revenue Division. Old 36- and 51-mandal counts are superseded.',
    baselineMetrics: {
      revenueVillages: 726,
      revenueVillagesLabel: 'Portal baseline (older 32-mandal context — verify for all 40 mandals)',
      gramPanchayats: 619,
      gramPanchayatsLabel: 'Homepage baseline (conflicts with 557 across 32 mandals & old 791)',
      sourceNote: 'Kadapa portal & G.O.Ms.No.529. Reconcile complete 40-mandal GP & RV counts with LGD.',
    },
    historicalTransfers: [
      { record: 'Rajampet, Nandalur, Veeraballe, T. Sundupalle', from: 'Annamayya District', to: 'YSR Kadapa (Rajampet Division)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.529' },
      { record: 'Rayachoti, Sambepalli, Chinnamandem, Galiveedu, Lakkireddipalli, Ramapuram', from: 'Erstwhile Kadapa', to: 'Annamayya District', effectiveDate: '2022-04-04', gazetteRef: '2022 Formation GO' },
    ],
    officialSources: [
      { label: 'YSR Kadapa District Portal', url: 'https://kadapa.ap.gov.in/' },
      { label: 'G.O.Ms.No.529 Restructuring Gazette (Dec 2025)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.960/pdf/' },
      { label: 'Proddatur Oct 2026 Ward Reservation Gazette', url: 'https://cdn.s3waas.gov.in/s37dcd340d84f762eba80aa538b0c527f7/uploads/2026/10/17919095705785.pdf' },
      { label: 'Village & Panchayats Directory', url: 'https://kadapa.ap.gov.in/village-and-panchayats/' },
    ],
    reconciliationNotes: [
      'Kamalapuram is listed as Municipality in older profile vs Nagar Panchayat (23W) in 2026 notices — flagged NEEDS_REVIEW.',
      'Badvel Municipality ward count requires final delimitation Gazette verification.',
      'Municipal ward figures reflect 2026 election/reservation baselines; separate reservation schedules from full delimitation PDFs.',
    ],
    divisions: [
      { slug: 'badvel-division', name: 'Badvel Revenue Division', mandalCount: 9 },
      { slug: 'kadapa-division', name: 'Kadapa Revenue Division', mandalCount: 9 },
      { slug: 'jammalamadugu-division', name: 'Jammalamadugu Revenue Division', mandalCount: 10 },
      { slug: 'pulivendula-division', name: 'Pulivendula Revenue Division', mandalCount: 8 },
      { slug: 'rajampet-division', name: 'Rajampet Revenue Division', mandalCount: 4 },
    ],
    mandals: [
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'S. Mydukur', { classification: 'urban_mixed', ulbName: 'Mydukur Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Sri Avadhutha Kasi Nayana', { note: 'Alias: S.A.K.N.' }),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Kalasapadu'),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Porumamilla'),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'B. Kodur'),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Badvel', { classification: 'urban_mixed', ulbName: 'Badvel Municipality', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Verify current delimitation Gazette ward count.' }),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Gopavaram'),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Brahmamgarimattam', { note: 'Alias: B. Mattam.' }),
      mkMandal('ysr-kadapa', 'badvel-division', 'Badvel Revenue Division', 'Atlur'),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Kadapa', { classification: 'urban_mixed', ulbName: 'Kadapa Municipal Corporation', expectedWards: 60, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Kamalapuram', { classification: 'urban_mixed', ulbName: 'Kamalapuram Nagar Panchayat', expectedWards: 23, status: 'NEEDS_REVIEW', note: 'Older profile lists Municipality vs 2026 NP (23W).' }),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Vallur'),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Chennur'),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Chinthakommadinne', { note: 'Alias: C.K. Dinne.' }),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Pendlimarri'),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Vontimitta'),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Sidhout', { note: 'Historical alias: Siddavatam.' }),
      mkMandal('ysr-kadapa', 'kadapa-division', 'Kadapa Revenue Division', 'Khajipet'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Jammalamadugu', { classification: 'urban_mixed', ulbName: 'Jammalamadugu Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Peddamudium', { note: 'Alias: Peddamudiam.' }),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Mylavaram'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Muddanur'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Kondapuram'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Proddatur', { classification: 'urban_mixed', ulbName: 'Proddatur Municipality', expectedWards: 52, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Rajupalem'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Yerraguntla', { classification: 'urban_mixed', ulbName: 'Yerraguntla Municipality', expectedWards: 28, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Duvvur'),
      mkMandal('ysr-kadapa', 'jammalamadugu-division', 'Jammalamadugu Revenue Division', 'Chapad', { note: 'Alias: Chapadu.' }),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Simhadripuram'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Lingala'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Thondur'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Pulivendula', { classification: 'urban_mixed', ulbName: 'Pulivendula Municipality', expectedWards: 40, status: 'IMPLEMENTED' }),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Vemula'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Vempalli'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Chakrayapet'),
      mkMandal('ysr-kadapa', 'pulivendula-division', 'Pulivendula Revenue Division', 'Veerapanayunipalle', { note: 'Alias: Veerapunayunipalle.' }),
      mkMandal('ysr-kadapa', 'rajampet-division', 'Rajampet Revenue Division', 'Rajampet', { classification: 'urban_mixed', ulbName: 'Rajampet Municipality', expectedWards: 32, status: 'IMPLEMENTED', note: 'Transferred from Annamayya (eff. 31 Dec 2025).' }),
      mkMandal('ysr-kadapa', 'rajampet-division', 'Rajampet Revenue Division', 'Nandalur', { status: 'IMPLEMENTED', note: 'Transferred from Annamayya (eff. 31 Dec 2025).' }),
      mkMandal('ysr-kadapa', 'rajampet-division', 'Rajampet Revenue Division', 'Veeraballe', { status: 'IMPLEMENTED', note: 'Transferred from Annamayya (eff. 31 Dec 2025).' }),
      mkMandal('ysr-kadapa', 'rajampet-division', 'Rajampet Revenue Division', 'T. Sundupalle', { status: 'IMPLEMENTED', note: 'Transferred from Annamayya (eff. 31 Dec 2025).' }),
    ],
    ulbs: [
      { id: 'kdp-mc', name: 'Kadapa Municipal Corporation', category: 'municipal_corporation', divisionName: 'Kadapa', mandalName: 'Kadapa', expectedWards: 60, status: 'IMPLEMENTED', coords: { lat: 14.4799, lng: 78.8235 } },
      { id: 'kdp-proddatur', name: 'Proddatur Municipality', category: 'municipality', divisionName: 'Jammalamadugu', mandalName: 'Proddatur', expectedWards: 52, gazetteUrl: 'https://cdn.s3waas.gov.in/s37dcd340d84f762eba80aa538b0c527f7/uploads/2026/10/17919095705785.pdf', status: 'IMPLEMENTED' },
      { id: 'kdp-pulivendula', name: 'Pulivendula Municipality', category: 'municipality', divisionName: 'Pulivendula', mandalName: 'Pulivendula', expectedWards: 40, status: 'IMPLEMENTED' },
      { id: 'kdp-rajampet', name: 'Rajampet Municipality', category: 'municipality', divisionName: 'Rajampet', mandalName: 'Rajampet', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'kdp-mydukur', name: 'Mydukur Municipality', category: 'municipality', divisionName: 'Badvel', mandalName: 'S. Mydukur', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'kdp-jmd', name: 'Jammalamadugu Municipality', category: 'municipality', divisionName: 'Jammalamadugu', mandalName: 'Jammalamadugu', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'kdp-yerraguntla', name: 'Yerraguntla Municipality', category: 'municipality', divisionName: 'Jammalamadugu', mandalName: 'Yerraguntla', expectedWards: 28, status: 'IMPLEMENTED' },
      { id: 'kdp-badvel', name: 'Badvel Municipality', category: 'municipality', divisionName: 'Badvel', mandalName: 'Badvel', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Confirm final ward delimitation notification.' },
      { id: 'kdp-kamalapuram', name: 'Kamalapuram Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Kadapa', mandalName: 'Kamalapuram', expectedWards: 23, status: 'NEEDS_REVIEW', note: 'Statutory category differs across older district profile vs 2026 notices.' },
    ],
  },

  // 8. KURNOOL DISTRICT — 3 Revenue Divisions, 27 Mandals (G.O.Ms.No.531 Adoni bifurcation)
  {
    slug: 'kurnool',
    name: 'Kurnool District',
    shortName: 'Kurnool',
    code: 'DIST 08 · 27M',
    state: 'Andhra Pradesh',
    hq: 'Kurnool',
    center: { lat: 15.8289, lng: 78.036 },
    defaultZoom: 9,
    accentColor: '#0284C7',
    summary:
      '27-mandal Kurnool District across Adoni (10), Kurnool (8), and Pattikonda (9) Revenue Divisions, reflecting the Adoni-1/Adoni-2 bifurcation and Kurnool MC 68W Gazette.',
    restructuringNote:
      'G.O.Ms.No.531 (30 Dec 2025, effective 31 Dec 2025) split the former Adoni Mandal into Adoni-1 (24 villages) and Adoni-2 (22 villages). Do not use the outdated 26-mandal count.',
    baselineMetrics: {
      revenueVillages: 504,
      revenueVillagesLabel: 'Current village directory (older profiles report 472 / 475)',
      gramPanchayats: 484,
      gramPanchayatsLabel: 'Historical GP baseline (reconcile post-Adoni bifurcation)',
      sourceNote: 'Kurnool portal & G.O.Ms.No.531. Verify Adoni-1 (24V) & Adoni-2 (22V) schedules from PDF.',
    },
    historicalTransfers: [
      { record: 'Former Adoni Mandal → Adoni-1 (24 RV) & Adoni-2 (22 RV)', from: 'Former Adoni Mandal', to: 'Adoni-1 & Adoni-2 (Adoni Division)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.531' },
    ],
    officialSources: [
      { label: 'Kurnool District Portal', url: 'https://kurnool.ap.gov.in/' },
      { label: 'Adoni Bifurcation G.O.Ms.No.531 (Dec 2025)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.962/pdf/' },
      { label: 'Kurnool MC 68-Ward Gazette (Sep 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.537/' },
      { label: 'Oct 2026 Municipal Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
    ],
    reconciliationNotes: [
      'Former Adoni Mandal preserved historically; do not duplicate villages across Adoni-1 and Adoni-2.',
      'Reconcile exact 24 villages (Adoni-1) & 22 villages (Adoni-2) from the G.O.Ms.No.531 Gazette PDF.',
    ],
    divisions: [
      { slug: 'adoni-division', name: 'Adoni Revenue Division', mandalCount: 10 },
      { slug: 'kurnool-division', name: 'Kurnool Revenue Division', mandalCount: 8 },
      { slug: 'pattikonda-division', name: 'Pattikonda Revenue Division', mandalCount: 9 },
    ],
    mandals: [
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Adoni-1', { classification: 'urban_mixed', ulbName: 'Adoni Municipality', expectedWards: 52, status: 'NEEDS_REVIEW', note: 'Bifurcated per G.O.Ms.No.531 (24 villages — exact village list pending PDF import).' }),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Adoni-2', { status: 'NEEDS_REVIEW', note: 'Bifurcated per G.O.Ms.No.531 (22 villages — exact village list pending PDF import).' }),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Mantralayam'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Peddakadubur'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Kosigi'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Kowthalam'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Holagunda'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Yemmiganur', { classification: 'urban_mixed', ulbName: 'Yemmiganur Municipality', expectedWards: 44, status: 'IMPLEMENTED' }),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Nandavaram'),
      mkMandal('kurnool', 'adoni-division', 'Adoni Revenue Division', 'Gonegandla'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Kallur'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Orvakal'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'C. Belagal'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Gudur', { classification: 'urban_mixed', ulbName: 'Gudur Nagar Panchayat', expectedWards: 23, status: 'IMPLEMENTED' }),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Kurnool Urban', { classification: 'urban_mixed', ulbName: 'Kurnool Municipal Corporation', expectedWards: 68, status: 'IMPLEMENTED' }),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Kurnool Rural'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Kodumur'),
      mkMandal('kurnool', 'kurnool-division', 'Kurnool Revenue Division', 'Veldurthy'),
      ...['Halaharvi', 'Alur', 'Aspari', 'Devanakonda', 'Chippagiri', 'Pattikonda', 'Maddikera East', 'Tuggali', 'Krishnagiri'].map((n) =>
        mkMandal('kurnool', 'pattikonda-division', 'Pattikonda Revenue Division', n)
      ),
    ],
    ulbs: [
      { id: 'knl-mc', name: 'Kurnool Municipal Corporation', category: 'municipal_corporation', divisionName: 'Kurnool', mandalName: 'Kurnool Urban', expectedWards: 68, gazetteRef: 'AP Gazette Weekly 2026-09-14.537', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.537/', status: 'IMPLEMENTED', coords: { lat: 15.8289, lng: 78.036 } },
      { id: 'knl-adoni', name: 'Adoni Municipality', category: 'municipality', divisionName: 'Adoni', mandalName: 'Adoni-1', expectedWards: 52, gazetteRef: 'AP Gazette 2026-10-14.896', status: 'IMPLEMENTED' },
      { id: 'knl-yemmiganur', name: 'Yemmiganur Municipality', category: 'municipality', divisionName: 'Adoni', mandalName: 'Yemmiganur', expectedWards: 44, gazetteRef: 'AP Gazette 2026-10-14.896', status: 'IMPLEMENTED' },
      { id: 'knl-gudur', name: 'Gudur Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Kurnool', mandalName: 'Gudur', expectedWards: 23, gazetteRef: 'AP Gazette 2026-10-14.896', status: 'IMPLEMENTED' },
    ],
  },

  // 9. NANDYAL DISTRICT — 4 Revenue Divisions, 29 Mandals (G.O.Ms.No.532 Banaganapalli div)
  {
    slug: 'nandyal',
    name: 'Nandyal District',
    shortName: 'Nandyal',
    code: 'DIST 09 · 29M',
    state: 'Andhra Pradesh',
    hq: 'Nandyal',
    center: { lat: 15.48, lng: 78.48 },
    defaultZoom: 9,
    accentColor: '#4F46E5',
    summary:
      '29-mandal Nandyal District across 4 Revenue Divisions — Atmakur (10), Banaganapalli (5), Dhone (3), and Nandyal (11) — with 6 tracked ULBs.',
    restructuringNote:
      'G.O.Ms.No.532 (30 Dec 2025) created Banaganapalli as the 4th Revenue Division. Do not use the outdated 3-division reports.',
    baselineMetrics: {
      revenueVillages: 449,
      revenueVillagesLabel: 'Historical RV baseline (reconcile against current LGD)',
      gramPanchayats: 489,
      gramPanchayatsLabel: 'Historical GP baseline (reconcile against current directory)',
      sourceNote: 'Nandyal portal & G.O.Ms.No.532. All 29 mandals active under 4 divisions.',
    },
    historicalTransfers: [
      { record: 'Banaganapalli Revenue Division created (5 mandals)', from: 'Former 3-division layout', to: 'Banaganapalli Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.532' },
    ],
    officialSources: [
      { label: 'Nandyal District Portal', url: 'https://nandyal.ap.gov.in/' },
      { label: 'G.O.Ms.No.532 Banaganapalli Div Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.963/' },
      { label: 'Nandyal Municipality Ward Gazette (Sep 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.541/' },
      { label: 'Oct 2026 Municipal Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
    ],
    reconciliationNotes: [
      'Oct 2026 election schedule lists 6 ULBs totalling 212 baseline wards; confirm final ward delimitation PDFs.',
    ],
    divisions: [
      { slug: 'atmakur-division', name: 'Atmakur Revenue Division', mandalCount: 10 },
      { slug: 'banaganapalli-division', name: 'Banaganapalli Revenue Division', mandalCount: 5 },
      { slug: 'dhone-division', name: 'Dhone Revenue Division', mandalCount: 3 },
      { slug: 'nandyal-division', name: 'Nandyal Revenue Division', mandalCount: 11 },
    ],
    mandals: [
      mkMandal('nandyal', 'atmakur-division', 'Atmakur Revenue Division', 'Atmakur', { classification: 'urban_mixed', ulbName: 'Atmakur Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      ...['Bandi Atmakur', 'Jupadu Bunglow', 'Kothapalle', 'Midthur'].map((n) => mkMandal('nandyal', 'atmakur-division', 'Atmakur Revenue Division', n)),
      mkMandal('nandyal', 'atmakur-division', 'Atmakur Revenue Division', 'Nandikotkur', { classification: 'urban_mixed', ulbName: 'Nandikotkur Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      ...['Pagidyala', 'Pamulapadu', 'Srisailam', 'Velgodu'].map((n) => mkMandal('nandyal', 'atmakur-division', 'Atmakur Revenue Division', n)),
      ...['Banaganapalli', 'Koilkuntla', 'Kolimigundla', 'Owk', 'Sanjamala'].map((n) =>
        mkMandal('nandyal', 'banaganapalli-division', 'Banaganapalli Revenue Division', n, { status: 'IMPLEMENTED', note: 'Assigned to Banaganapalli Div per G.O.Ms.No.532.' })
      ),
      mkMandal('nandyal', 'dhone-division', 'Dhone Revenue Division', 'Bethamcherla', { classification: 'urban_mixed', ulbName: 'Bethamcherla Nagar Panchayat', expectedWards: 28, status: 'IMPLEMENTED' }),
      mkMandal('nandyal', 'dhone-division', 'Dhone Revenue Division', 'Dhone', { classification: 'urban_mixed', ulbName: 'Dhone Municipality', expectedWards: 36, status: 'IMPLEMENTED' }),
      mkMandal('nandyal', 'dhone-division', 'Dhone Revenue Division', 'Peapally'),
      mkMandal('nandyal', 'nandyal-division', 'Nandyal Revenue Division', 'Allagadda', { classification: 'urban_mixed', ulbName: 'Allagadda Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      ...['Chagalamarri', 'Dornipadu', 'Gadivemula', 'Gospadu', 'Mahanandi'].map((n) => mkMandal('nandyal', 'nandyal-division', 'Nandyal Revenue Division', n)),
      mkMandal('nandyal', 'nandyal-division', 'Nandyal Revenue Division', 'Nandyal', { classification: 'urban_mixed', ulbName: 'Nandyal Municipality', expectedWards: 52, status: 'IMPLEMENTED' }),
      ...['Panyam', 'Rudravaram', 'Sirvel', 'Uyyalawada'].map((n) => mkMandal('nandyal', 'nandyal-division', 'Nandyal Revenue Division', n)),
    ],
    ulbs: [
      { id: 'ndl-nandyal', name: 'Nandyal Municipality', category: 'municipality', divisionName: 'Nandyal', mandalName: 'Nandyal', expectedWards: 52, gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.541/', status: 'IMPLEMENTED', coords: { lat: 15.48, lng: 78.48 } },
      { id: 'ndl-dhone', name: 'Dhone Municipality', category: 'municipality', divisionName: 'Dhone', mandalName: 'Dhone', expectedWards: 36, status: 'IMPLEMENTED' },
      { id: 'ndl-allagadda', name: 'Allagadda Municipality', category: 'municipality', divisionName: 'Nandyal', mandalName: 'Allagadda', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'ndl-atmakur', name: 'Atmakur Municipality', category: 'municipality', divisionName: 'Atmakur', mandalName: 'Atmakur', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'ndl-nandikotkur', name: 'Nandikotkur Municipality', category: 'municipality', divisionName: 'Atmakur', mandalName: 'Nandikotkur', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'ndl-bethamcherla', name: 'Bethamcherla Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Dhone', mandalName: 'Bethamcherla', expectedWards: 28, status: 'IMPLEMENTED' },
    ],
  },

  // 10. ANANTHAPURAMU DISTRICT — 3 Revenue Divisions (4-vs-3 discrepancy flagged), 32 Mandals
  {
    slug: 'ananthapuramu',
    name: 'Ananthapuramu District',
    shortName: 'Ananthapuramu',
    code: 'DIST 10 · 32M',
    state: 'Andhra Pradesh',
    hq: 'Ananthapuramu',
    center: { lat: 14.68, lng: 77.599 },
    defaultZoom: 9,
    accentColor: '#9333EA',
    summary:
      '32-mandal Ananthapuramu District with 6 tracked ULBs (incl. Ananthapuramu MC 62W) across 3 verified division pages (homepage 4-division discrepancy flagged).',
    restructuringNote:
      'Dedicated official divisions/subdivision pages list 3 divisions (Ananthapuramu, Kalyandurg, Guntakal), while the homepage reports 4. Exact mandal-to-division mapping is flagged NEEDS_REVIEW pending latest Gazette reconciliation.',
    baselineMetrics: {
      revenueVillages: null,
      revenueVillagesLabel: 'Pending LGD import (excludes Sri Sathya Sai District)',
      gramPanchayats: null,
      gramPanchayatsLabel: 'Pending LGD import',
      sourceNote: 'Ananthapuramu portal & Sep 2026 AMC 62-ward Gazette.',
    },
    officialSources: [
      { label: 'Ananthapuramu District Portal', url: 'https://ananthapuramu.ap.gov.in/' },
      { label: 'AMC 62-Ward Delimitation Gazette (Sep 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.534/pdf/' },
      { label: 'Mandal Directory', url: 'https://ananthapuramu.ap.gov.in/mandals/' },
      { label: 'ULB Directory', url: 'https://ananthapuramu.ap.gov.in/municipal-corporation-and-municipalities/' },
    ],
    reconciliationNotes: [
      '4-vs-3 revenue division discrepancy between homepage and dedicated /divisions/ page — flagged NEEDS_REVIEW.',
      'Do not import mandals belonging to Sri Sathya Sai District.',
      'Verify ward counts for Guntakal, Kalyandurg, Rayadurg, Tadipatri, and Gooty against 2026 final delimitation Gazettes.',
    ],
    divisions: [
      { slug: 'ananthapuramu-division', name: 'Ananthapuramu Revenue Division', mandalCount: 12 },
      { slug: 'guntakal-division', name: 'Guntakal Revenue Division', mandalCount: 9 },
      { slug: 'kalyandurg-division', name: 'Kalyandurg Revenue Division', mandalCount: 11 },
    ],
    mandals: [
      mkMandal('ananthapuramu', 'ananthapuramu-division', 'Ananthapuramu Revenue Division', 'Anantapur Urban', { classification: 'urban_mixed', ulbName: 'Ananthapuramu Municipal Corporation', expectedWards: 62, status: 'IMPLEMENTED' }),
      mkMandal('ananthapuramu', 'ananthapuramu-division', 'Ananthapuramu Revenue Division', 'Anantapur Rural'),
      ...['Atmakur', 'Bukkarayasamudram', 'Garladinne', 'Kudair', 'Narpala', 'Putluru', 'Raptadu', 'Singanamala'].map((n) =>
        mkMandal('ananthapuramu', 'ananthapuramu-division', 'Ananthapuramu Revenue Division', n, { status: 'NEEDS_REVIEW', note: 'Confirm division allocation vs 4th-division homepage discrepancy.' })
      ),
      mkMandal('ananthapuramu', 'ananthapuramu-division', 'Ananthapuramu Revenue Division', 'Tadpatri', { classification: 'urban_mixed', ulbName: 'Tadipatri Municipality', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Confirm current division & ward count.' }),
      mkMandal('ananthapuramu', 'ananthapuramu-division', 'Ananthapuramu Revenue Division', 'Yellanur', { status: 'NEEDS_REVIEW' }),
      mkMandal('ananthapuramu', 'guntakal-division', 'Guntakal Revenue Division', 'Gooty', { classification: 'urban_mixed', ulbName: 'Gooty Municipality', expectedWards: null, status: 'NEEDS_REVIEW' }),
      mkMandal('ananthapuramu', 'guntakal-division', 'Guntakal Revenue Division', 'Guntakal', { classification: 'urban_mixed', ulbName: 'Guntakal Municipality', expectedWards: null, status: 'NEEDS_REVIEW' }),
      ...['Pamidi', 'Peddapappur', 'Peddavadugur', 'Uravakonda', 'Vajrakarur', 'Vidapanakal', 'Yadiki'].map((n) =>
        mkMandal('ananthapuramu', 'guntakal-division', 'Guntakal Revenue Division', n, { status: 'NEEDS_REVIEW' })
      ),
      mkMandal('ananthapuramu', 'kalyandurg-division', 'Kalyandurg Revenue Division', 'Kalyandurg', { classification: 'urban_mixed', ulbName: 'Kalyandurg Nagar Panchayat', expectedWards: null, status: 'NEEDS_REVIEW' }),
      mkMandal('ananthapuramu', 'kalyandurg-division', 'Kalyandurg Revenue Division', 'Rayadurg', { classification: 'urban_mixed', ulbName: 'Rayadurg Municipality', expectedWards: null, status: 'NEEDS_REVIEW' }),
      ...['Beluguppa', 'Bommanahal', 'Brahmasamudram', 'D. Hirehal', 'Gummagatta', 'Kambadur', 'Kanekal', 'Kundurpi', 'Settur'].map((n) =>
        mkMandal('ananthapuramu', 'kalyandurg-division', 'Kalyandurg Revenue Division', n, { status: 'NEEDS_REVIEW' })
      ),
    ],
    ulbs: [
      { id: 'atp-mc', name: 'Ananthapuramu Municipal Corporation', category: 'municipal_corporation', divisionName: 'Ananthapuramu', mandalName: 'Anantapur Urban', expectedWards: 62, gazetteRef: 'AP Gazette Weekly 2026-09-14.534', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.534/pdf/', status: 'IMPLEMENTED', coords: { lat: 14.68, lng: 77.599 } },
      { id: 'atp-guntakal', name: 'Guntakal Municipality', category: 'municipality', divisionName: 'Guntakal', mandalName: 'Guntakal', expectedWards: null, status: 'PENDING_VERIFICATION' },
      { id: 'atp-tadipatri', name: 'Tadipatri Municipality', category: 'municipality', divisionName: 'Ananthapuramu', mandalName: 'Tadpatri', expectedWards: null, status: 'PENDING_VERIFICATION' },
      { id: 'atp-rayadurg', name: 'Rayadurg Municipality', category: 'municipality', divisionName: 'Kalyandurg', mandalName: 'Rayadurg', expectedWards: null, status: 'PENDING_VERIFICATION' },
      { id: 'atp-gooty', name: 'Gooty Municipality', category: 'municipality', divisionName: 'Guntakal', mandalName: 'Gooty', expectedWards: null, status: 'PENDING_VERIFICATION' },
      { id: 'atp-kalyandurg', name: 'Kalyandurg Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Kalyandurg', mandalName: 'Kalyandurg', expectedWards: null, status: 'PENDING_VERIFICATION' },
    ],
  },

  // 11. SRI SATHYA SAI DISTRICT — 5 Revenue Divisions (incl. Madakasira), 32 Mandals
  {
    slug: 'sri-sathya-sai',
    name: 'Sri Sathya Sai District',
    shortName: 'Sri Sathya Sai',
    code: 'DIST 11 · 32M',
    state: 'Andhra Pradesh',
    hq: 'Puttaparthi',
    center: { lat: 14.166, lng: 77.811 },
    defaultZoom: 9,
    accentColor: '#DB2777',
    summary:
      '32-mandal Sri Sathya Sai District headquartered at Puttaparthi across 5 Revenue Divisions (incl. Madakasira per G.O.Ms.No.530) with 6 tracked ULBs and separate PUDA layer.',
    restructuringNote:
      'G.O.Ms.No.530 (30 Dec 2025) created the 5th Revenue Division — Madakasira (5 mandals). Do not revert to the 2022 four-division structure.',
    baselineMetrics: {
      revenueVillages: null,
      revenueVillagesLabel: 'Pending LGD import',
      gramPanchayats: null,
      gramPanchayatsLabel: 'Pending LGD import',
      sourceNote: 'Sri Sathya Sai portal, G.O.Ms.No.530 & Oct 2026 ULB schedule.',
    },
    planningAuthorities: [
      {
        name: 'Puttaparthi Urban Development Authority (PUDA)',
        gazetteRef: 'Gazette No. 523 (17 Aug 2026)',
        url: 'https://policyindex.ai/in/gazette/gazette-no-523-municipal-administration-urban-development-department-puttaparthi-urban-development-authority-puda-re-organization-of-uda-inclusion-of-certain-ulbs-mandals-villages-nymiit',
        note: 'Planning-authority layer only; NOT identical to district/mandal/ULB boundaries.',
      },
    ],
    historicalTransfers: [
      { record: 'Madakasira, Gudibanda, Rolla, Amarapuram, Agali', from: 'Penukonda Division (2022)', to: 'Madakasira Revenue Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.530' },
    ],
    officialSources: [
      { label: 'Sri Sathya Sai District Portal', url: 'https://srisathyasai.ap.gov.in/' },
      { label: 'Madakasira Division G.O.Ms.No.530', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.961/' },
      { label: 'Oct 2026 ULB Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-12.831/pdf/' },
      { label: 'Hindupur Final Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.441/pdf/' },
    ],
    reconciliationNotes: [
      'District homepage lists 5 municipalities while 2026 delimitation/election schedule covers 6 ULBs (incl. Puttaparthi 28W).',
      'PUDA planning area is stored as a separate layer from district revenue administration.',
    ],
    divisions: [
      { slug: 'dharmavaram-division', name: 'Dharmavaram Revenue Division', mandalCount: 7 },
      { slug: 'kadiri-division', name: 'Kadiri Revenue Division', mandalCount: 7 },
      { slug: 'puttaparthi-division', name: 'Puttaparthi Revenue Division', mandalCount: 6 },
      { slug: 'penukonda-division', name: 'Penukonda Revenue Division', mandalCount: 7 },
      { slug: 'madakasira-division', name: 'Madakasira Revenue Division', mandalCount: 5 },
    ],
    mandals: [
      mkMandal('sri-sathya-sai', 'dharmavaram-division', 'Dharmavaram Revenue Division', 'Dharmavaram', { classification: 'urban_mixed', ulbName: 'Dharmavaram Municipality', expectedWards: 48, status: 'IMPLEMENTED' }),
      ...['Bathalapalli', 'Chennekothapalli', 'Kanaganapalli', 'Mudigubba', 'Ramagiri', 'Tadimarri'].map((n) => mkMandal('sri-sathya-sai', 'dharmavaram-division', 'Dharmavaram Revenue Division', n)),
      mkMandal('sri-sathya-sai', 'kadiri-division', 'Kadiri Revenue Division', 'Kadiri', { classification: 'urban_mixed', ulbName: 'Kadiri Municipality', expectedWards: 44, status: 'IMPLEMENTED' }),
      ...['Amadagur', 'Gandlapenta', 'Nallacheruvu', 'Nambulapulakunta', 'Talupula', 'Tanakal'].map((n) => mkMandal('sri-sathya-sai', 'kadiri-division', 'Kadiri Revenue Division', n)),
      mkMandal('sri-sathya-sai', 'puttaparthi-division', 'Puttaparthi Revenue Division', 'Puttaparthi', { classification: 'urban_mixed', ulbName: 'Puttaparthi Municipality', expectedWards: 28, status: 'IMPLEMENTED' }),
      ...['Bukkapatnam', 'Kothacheruvu', 'Nallamada', 'Obuladevaracheruvu', 'Gorantla'].map((n) => mkMandal('sri-sathya-sai', 'puttaparthi-division', 'Puttaparthi Revenue Division', n)),
      mkMandal('sri-sathya-sai', 'penukonda-division', 'Penukonda Revenue Division', 'Penukonda', { classification: 'urban_mixed', ulbName: 'Penukonda Nagar Panchayat', expectedWards: 23, status: 'IMPLEMENTED' }),
      mkMandal('sri-sathya-sai', 'penukonda-division', 'Penukonda Revenue Division', 'Hindupur', { classification: 'urban_mixed', ulbName: 'Hindupur Municipality', expectedWards: 52, status: 'IMPLEMENTED' }),
      ...['Somandepalli', 'Roddam', 'Chilamathur', 'Lepakshi', 'Parigi'].map((n) => mkMandal('sri-sathya-sai', 'penukonda-division', 'Penukonda Revenue Division', n)),
      mkMandal('sri-sathya-sai', 'madakasira-division', 'Madakasira Revenue Division', 'Madakasira', { classification: 'urban_mixed', ulbName: 'Madakasira Municipality', expectedWards: 23, status: 'IMPLEMENTED', note: 'New division HQ per G.O.Ms.No.530.' }),
      ...['Gudibanda', 'Rolla', 'Amarapuram', 'Agali'].map((n) => mkMandal('sri-sathya-sai', 'madakasira-division', 'Madakasira Revenue Division', n, { status: 'IMPLEMENTED', note: 'Transferred to Madakasira Division per G.O.Ms.No.530.' })),
    ],
    ulbs: [
      { id: 'sss-hindupur', name: 'Hindupur Municipality', category: 'municipality', divisionName: 'Penukonda', mandalName: 'Hindupur', expectedWards: 52, gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.441/pdf/', status: 'IMPLEMENTED' },
      { id: 'sss-dharmavaram', name: 'Dharmavaram Municipality', category: 'municipality', divisionName: 'Dharmavaram', mandalName: 'Dharmavaram', expectedWards: 48, status: 'IMPLEMENTED' },
      { id: 'sss-kadiri', name: 'Kadiri Municipality', category: 'municipality', divisionName: 'Kadiri', mandalName: 'Kadiri', expectedWards: 44, status: 'IMPLEMENTED' },
      { id: 'sss-puttaparthi', name: 'Puttaparthi Municipality', category: 'municipality', divisionName: 'Puttaparthi', mandalName: 'Puttaparthi', expectedWards: 28, status: 'IMPLEMENTED', coords: { lat: 14.166, lng: 77.811 } },
      { id: 'sss-madakasira', name: 'Madakasira Municipality', category: 'municipality', divisionName: 'Madakasira', mandalName: 'Madakasira', expectedWards: 23, status: 'IMPLEMENTED' },
      { id: 'sss-penukonda', name: 'Penukonda Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Penukonda', mandalName: 'Penukonda', expectedWards: 23, status: 'IMPLEMENTED' },
    ],
  },

  // 12. KAKINADA DISTRICT — 2 Revenue Divisions, 21 Mandals (G.O.Ms.No.518 Samalkota transfer)
  {
    slug: 'kakinada',
    name: 'Kakinada District',
    shortName: 'Kakinada',
    code: 'DIST 12 · 21M',
    state: 'Andhra Pradesh',
    hq: 'Kakinada',
    center: { lat: 16.9604, lng: 82.2381 },
    defaultZoom: 9,
    accentColor: '#0E7490',
    summary:
      '21-mandal Kakinada District across Kakinada (9) and Peddapuram (12) Revenue Divisions, with 7 ULBs led by Kakinada Municipal Corporation (66W Gazette) and 6 SEC Oct 2026 ward schedules.',
    restructuringNote:
      'G.O.Ms.No.518 (30 Dec 2025, effective 31 Dec 2025) transferred Samalkota Mandal from Kakinada Revenue Division to Peddapuram Revenue Division (older portal / 2023 DSR grouped Samalkot under Kakinada as 10+11).',
    baselineMetrics: {
      revenueVillages: 437,
      revenueVillagesLabel: '2023 District Survey Report baseline (separate from 385 GP)',
      gramPanchayats: 385,
      gramPanchayatsLabel: 'G.O.Ms.No.29 (9 Mar 2026) GP re-categorisation total',
      sourceNote: 'Kakinada portal, 2023 DSR, G.O.Ms.No.518, G.O.Ms.No.29 & Oct 2026 SEC/Gazette schedules.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.29 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://teluguhelper.com/wp-content/uploads/2026/03/Kakinada-Re-categorisation-of-GPs-GO.pdf',
      totals: { rurban: 32, grade1: 153, grade2: 88, grade3: 112, total: 385 },
      note: 'Total matches district portal baseline of 385 GPs. Individual GP annexure names remain pending official import (not fabricated).',
    },
    historicalTransfers: [
      { record: 'Samalkota Mandal', from: 'Kakinada Revenue Division', to: 'Peddapuram Revenue Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.518' },
    ],
    officialSources: [
      { label: 'Kakinada District Portal', url: 'https://kakinada.ap.gov.in/' },
      { label: 'Samalkota Transfer G.O.Ms.No.518', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.949/' },
      { label: 'G.O.Ms.No.29 GP Re-categorisation (9 Mar 2026)', url: 'https://teluguhelper.com/wp-content/uploads/2026/03/Kakinada-Re-categorisation-of-GPs-GO.pdf' },
      { label: 'Kakinada MC 66-Ward Gazette (Oct 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.673/' },
      { label: 'Oct 2026 SEC Ward Schedule (2026-10-14.896)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
      { label: 'Gazette No.561 Ward Notification (2026-10-31.988)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-31.988/' },
    ],
    reconciliationNotes: [
      'Older district portal / 2023 DSR grouped Samalkot under Kakinada Division (10+11); current active assignment keeps Samalkota in Peddapuram Division (9+12) per G.O.Ms.No.518.',
      'Kakinada Urban and Kakinada Rural are separate revenue mandals.',
      'Ward counts updated from Oct 2026 SEC schedule (2026-10-14.896) & Gazette 2026-10-21.673: KMC 66W, Peddapuram 32W, Tuni 36W, Samalkota 36W, Pithapuram 36W, Yeleswaram NP 28W, Gollaprolu NP 23W.',
    ],
    divisions: [
      { slug: 'kakinada-division', name: 'Kakinada Revenue Division', mandalCount: 9 },
      { slug: 'peddapuram-division', name: 'Peddapuram Revenue Division', mandalCount: 12 },
    ],
    mandals: [
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Gollaprolu', { classification: 'urban_mixed', ulbName: 'Gollaprolu Nagar Panchayat', expectedWards: 23, status: 'IMPLEMENTED', note: '23W per Oct 2026 SEC schedule.' }),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Kajuluru'),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Kakinada Urban', { classification: 'urban_mixed', ulbName: 'Kakinada Municipal Corporation', expectedWards: 66, status: 'IMPLEMENTED' }),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Kakinada Rural'),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Karapa'),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Kothapalle'),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Pedapudi'),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Pithapuram', { classification: 'urban_mixed', ulbName: 'Pithapuram Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per Oct 2026 SEC schedule.' }),
      mkMandal('kakinada', 'kakinada-division', 'Kakinada Revenue Division', 'Thallarevu'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Gandepalle'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Jaggampeta'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Kirlampudi'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Kotananduru'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Peddapuram', { classification: 'urban_mixed', ulbName: 'Peddapuram Municipality', expectedWards: 32, status: 'IMPLEMENTED', note: '32W per Oct 2026 SEC schedule.' }),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Prathipadu'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Rowthulapudi'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Sankhavaram'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Samalkota', { classification: 'urban_mixed', ulbName: 'Samalkota Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per Oct 2026 SEC schedule. Transferred from Kakinada Div to Peddapuram Div per G.O.Ms.No.518 (eff. 31 Dec 2025).' }),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Thondangi'),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Tuni', { classification: 'urban_mixed', ulbName: 'Tuni Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per Oct 2026 SEC schedule.' }),
      mkMandal('kakinada', 'peddapuram-division', 'Peddapuram Revenue Division', 'Yeleswaram', { classification: 'urban_mixed', ulbName: 'Yeleswaram Nagar Panchayat', expectedWards: 28, status: 'IMPLEMENTED', note: '28W per Oct 2026 SEC schedule.' }),
    ],
    ulbs: [
      { id: 'kkd-mc', name: 'Kakinada Municipal Corporation', category: 'municipal_corporation', divisionName: 'Kakinada', mandalName: 'Kakinada Urban', expectedWards: 66, gazetteRef: 'AP Gazette Weekly 2026-10-21.673', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.673/', status: 'IMPLEMENTED', coords: { lat: 16.9604, lng: 82.2381 } },
      { id: 'kkd-samalkota', name: 'Samalkota Municipality', category: 'municipality', divisionName: 'Peddapuram', mandalName: 'Samalkota', expectedWards: 36, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'kkd-pithapuram', name: 'Pithapuram Municipality', category: 'municipality', divisionName: 'Kakinada', mandalName: 'Pithapuram', expectedWards: 36, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'kkd-peddapuram', name: 'Peddapuram Municipality', category: 'municipality', divisionName: 'Peddapuram', mandalName: 'Peddapuram', expectedWards: 32, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'kkd-tuni', name: 'Tuni Municipality', category: 'municipality', divisionName: 'Peddapuram', mandalName: 'Tuni', expectedWards: 36, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'kkd-yeleswaram', name: 'Yeleswaram Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Peddapuram', mandalName: 'Yeleswaram', expectedWards: 28, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'kkd-gollaprolu', name: 'Gollaprolu Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Kakinada', mandalName: 'Gollaprolu', expectedWards: 23, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
    ],
  },

  // 13. DR. B. R. AMBEDKAR KONASEEMA DISTRICT — 3 Revenue Divisions, 19 Current Mandals (G.O.Ms.No.520)
  {
    slug: 'konaseema',
    name: 'Dr. B. R. Ambedkar Konaseema District',
    shortName: 'Konaseema',
    code: 'DIST 13 · 19M',
    state: 'Andhra Pradesh',
    hq: 'Amalapuram',
    center: { lat: 16.5833, lng: 82.0167 },
    defaultZoom: 10,
    accentColor: '#059669',
    summary:
      'Post-31 Dec 2025 Konaseema District headquartered at Amalapuram with 19 current mandals across 3 Revenue Divisions after transferring 3 mandals to East Godavari (G.O.Ms.No.520).',
    restructuringNote:
      'G.O.Ms.No.520 (30 Dec 2025, effective 31 Dec 2025) transferred Mandapeta, Rayavaram & Kapileswarapuram from Konaseema to East Godavari District. Active counts use 19 mandals & 342 GPs (G.O.Ms.No.25) so zero cross-district duplication occurs with East Godavari (22M).',
    baselineMetrics: {
      revenueVillages: 316,
      revenueVillagesLabel: '316 (village directory) vs 329 (legacy summary) — reconcile post-transfer',
      gramPanchayats: 342,
      gramPanchayatsLabel: '342 per G.O.Ms.No.25 (19 mandals) vs 385 older 22-mandal profile',
      sourceNote: 'Konaseema portal, G.O.Ms.No.520, G.O.Ms.No.25 (9 Mar 2026) & Oct 2026 SEC schedule.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.25 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://teluguhelper.com/wp-content/uploads/2026/03/Dr.B.R.Ambedkar-Konaseema-Re-categorisation-of-GPs-GO.pdf',
      totals: { rurban: 14, grade1: 157, grade2: 73, grade3: 98, total: 342 },
      note: 'Covers the 19 current mandals post-G.O.Ms.No.520. Conflicts with legacy 22-mandal portal figure of 385 GPs (preserved for audit only). Individual GP annexure names remain pending official import.',
    },
    historicalTransfers: [
      { record: 'Mandapeta, Rayavaram, Kapileswarapuram', from: 'Konaseema (Ramachandrapuram Div)', to: 'East Godavari (Rajamahendravaram Div)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.520' },
    ],
    officialSources: [
      { label: 'Konaseema District Portal', url: 'https://konaseema.ap.gov.in/' },
      { label: 'G.O.Ms.No.520 Transfer Gazette (Dec 2025)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.951/' },
      { label: 'G.O.Ms.No.25 GP Re-categorisation (9 Mar 2026)', url: 'https://teluguhelper.com/wp-content/uploads/2026/03/Dr.B.R.Ambedkar-Konaseema-Re-categorisation-of-GPs-GO.pdf' },
      { label: 'Oct 2026 SEC Ward Schedule (2026-10-14.896)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
      { label: 'East Godavari Transfer Notice', url: 'https://eastgodavari.ap.gov.in/notice/restructuring-of-east-godavari-and-dr-b-r-ambedkar-konaseema-districts-shifting-of-mandals-from-one-district-to-another-district-final-notification/' },
    ],
    reconciliationNotes: [
      'Older portal pages list 22 mandals / 385 GPs / 329 RV; active data strictly tracks 19 mandals & 342 GPs (G.O.Ms.No.25) to avoid duplicating Mandapeta, Rayavaram & Kapileswarapuram with East Godavari.',
      'Revenue village directory lists 316 villages vs 329 in legacy summary — pending post-transfer LGD village import.',
      'ULB ward counts updated from Oct 2026 SEC schedule (2026-10-14.896): Amalapuram 36W, Ramachandrapuram 32W, Mummidivaram NP 23W.',
      'Mandapeta Municipality jurisdiction moved under East Godavari post-G.O.Ms.No.520 (flagged NEEDS_REVIEW on East Godavari).',
      'River-delta/coastal land-use notes: never infer aquaculture or CRZ approvals from locality names.',
    ],
    divisions: [
      { slug: 'amalapuram-division', name: 'Amalapuram Revenue Division', mandalCount: 10 },
      { slug: 'ramachandrapuram-division', name: 'Ramachandrapuram Revenue Division', mandalCount: 3 },
      { slug: 'kothapeta-division', name: 'Kothapeta Revenue Division', mandalCount: 6 },
    ],
    mandals: [
      mkMandal('konaseema', 'amalapuram-division', 'Amalapuram Revenue Division', 'Amalapuram', { classification: 'urban_mixed', ulbName: 'Amalapuram Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per Oct 2026 SEC schedule.' }),
      mkMandal('konaseema', 'amalapuram-division', 'Amalapuram Revenue Division', 'Mummidivaram', { classification: 'urban_mixed', ulbName: 'Mummidivaram Nagar Panchayat', expectedWards: 23, status: 'IMPLEMENTED', note: '23W per Oct 2026 SEC schedule.' }),
      ...['Allavaram', 'I. Polavaram', 'Katrenikona', 'Malikipuram', 'Mamikiduru', 'Sakhinetipalli', 'Uppalaguptam', 'Razole'].map((n) =>
        mkMandal('konaseema', 'amalapuram-division', 'Amalapuram Revenue Division', n === 'Mamikiduru' ? 'Mamidikuduru' : n)
      ),
      mkMandal('konaseema', 'ramachandrapuram-division', 'Ramachandrapuram Revenue Division', 'Alamuru'),
      mkMandal('konaseema', 'ramachandrapuram-division', 'Ramachandrapuram Revenue Division', 'K. Gangavaram'),
      mkMandal('konaseema', 'ramachandrapuram-division', 'Ramachandrapuram Revenue Division', 'Ramachandrapuram', { classification: 'urban_mixed', ulbName: 'Ramachandrapuram Municipality', expectedWards: 32, status: 'IMPLEMENTED', note: '32W per Oct 2026 SEC schedule.' }),
      ...['Ainavilli', 'Ambajipeta', 'Atreyapuram', 'Kothapeta', 'P. Gannavaram', 'Ravulapalem'].map((n) =>
        mkMandal('konaseema', 'kothapeta-division', 'Kothapeta Revenue Division', n)
      ),
    ],
    ulbs: [
      { id: 'ksm-amalapuram', name: 'Amalapuram Municipality', category: 'municipality', divisionName: 'Amalapuram', mandalName: 'Amalapuram', expectedWards: 36, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED', coords: { lat: 16.5833, lng: 82.0167 } },
      { id: 'ksm-rcp', name: 'Ramachandrapuram Municipality', category: 'municipality', divisionName: 'Ramachandrapuram', mandalName: 'Ramachandrapuram', expectedWards: 32, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
      { id: 'ksm-mummidivaram', name: 'Mummidivaram Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Amalapuram', mandalName: 'Mummidivaram', expectedWards: 23, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/', status: 'IMPLEMENTED' },
    ],
  },

  // 14. EAST GODAVARI DISTRICT — 2 Revenue Divisions, 22 Mandals
  {
    slug: 'east-godavari',
    name: 'East Godavari District',
    shortName: 'East Godavari',
    code: 'DIST 14 · 22M',
    state: 'Andhra Pradesh',
    hq: 'Rajamahendravaram',
    center: { lat: 17.0052, lng: 81.7778 },
    defaultZoom: 9,
    accentColor: '#EA580C',
    summary:
      '22-mandal East Godavari District headquartered at Rajamahendravaram across Rajamahendravaram (13, incl. transferred Mandapeta, Rayavaram & Kapileswarapuram) and Kovvur (9) Revenue Divisions.',
    restructuringNote:
      'G.O.Ms.No.520 (effective 31 Dec 2025) added Mandapeta, Rayavaram & Kapileswarapuram from Konaseema District. Historical 19-mandal structure is superseded.',
    baselineMetrics: {
      revenueVillages: 311,
      revenueVillagesLabel: 'Homepage summary (older 2023 DSR reports 271 RV)',
      gramPanchayats: null,
      gramPanchayatsLabel: 'Pending post-transfer LGD reconciliation',
      sourceNote: 'East Godavari portal & G.O.Ms.No.520.',
    },
    historicalTransfers: [
      { record: 'Mandapeta, Rayavaram, Kapileswarapuram', from: 'Konaseema District', to: 'East Godavari (Rajamahendravaram Div)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.520' },
    ],
    officialSources: [
      { label: 'East Godavari District Portal', url: 'https://eastgodavari.ap.gov.in/' },
      { label: 'G.O.Ms.No.520 Transfer Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2025-12-30.951/pdf/' },
      { label: 'Kovvur 2026 Ward Reservation Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-13.843/pdf/' },
      { label: 'Nidadavole 32-Ward Gazette (Oct 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-13.853/pdf/' },
    ],
    reconciliationNotes: [
      'Confirm Rajamahendravaram MC & Kovvur Municipality final ward delimitation counts and Mandapeta ULB district transfer notification.',
    ],
    divisions: [
      { slug: 'rajamahendravaram-division', name: 'Rajamahendravaram Revenue Division', mandalCount: 13 },
      { slug: 'kovvur-division', name: 'Kovvur Revenue Division', mandalCount: 9 },
    ],
    mandals: [
      ...['Seethanagaram', 'Korukonda', 'Gokavaram', 'Rajanagaram', 'Rajahmundry Rural'].map((n) => mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', n)),
      mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', 'Rajahmundry Urban', { classification: 'urban_mixed', ulbName: 'Rajamahendravaram Municipal Corporation', expectedWards: null, status: 'IMPLEMENTED' }),
      ...['Kadiam', 'Rangampeta', 'Anaparthi', 'Biccavole'].map((n) => mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', n)),
      mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', 'Mandapeta', { classification: 'urban_mixed', ulbName: 'Mandapeta Municipality', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Transferred from Konaseema (eff. 31 Dec 2025); verify ULB district code.' }),
      mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', 'Rayavaram', { status: 'IMPLEMENTED', note: 'Transferred from Konaseema (eff. 31 Dec 2025).' }),
      mkMandal('east-godavari', 'rajamahendravaram-division', 'Rajamahendravaram Revenue Division', 'Kapileswarapuram', { status: 'IMPLEMENTED', note: 'Transferred from Konaseema (eff. 31 Dec 2025).' }),
      mkMandal('east-godavari', 'kovvur-division', 'Kovvur Revenue Division', 'Kovvur', { classification: 'urban_mixed', ulbName: 'Kovvur Municipality', expectedWards: null, status: 'PENDING_VERIFICATION' }),
      ...['Chagallu', 'Tallapudi'].map((n) => mkMandal('east-godavari', 'kovvur-division', 'Kovvur Revenue Division', n)),
      mkMandal('east-godavari', 'kovvur-division', 'Kovvur Revenue Division', 'Nidadavole', { classification: 'urban_mixed', ulbName: 'Nidadavole Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      ...['Undrajavaram', 'Peravali', 'Devarapalle', 'Gopalapuram', 'Nallajerla'].map((n) => mkMandal('east-godavari', 'kovvur-division', 'Kovvur Revenue Division', n)),
    ],
    ulbs: [
      { id: 'egd-rmc', name: 'Rajamahendravaram Municipal Corporation', category: 'municipal_corporation', divisionName: 'Rajamahendravaram', mandalName: 'Rajahmundry Urban', expectedWards: null, status: 'PENDING_VERIFICATION', coords: { lat: 17.0052, lng: 81.7778 } },
      { id: 'egd-kovvur', name: 'Kovvur Municipality', category: 'municipality', divisionName: 'Kovvur', mandalName: 'Kovvur', expectedWards: null, status: 'PENDING_VERIFICATION' },
      { id: 'egd-nidadavole', name: 'Nidadavole Municipality', category: 'municipality', divisionName: 'Kovvur', mandalName: 'Nidadavole', expectedWards: 32, gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-13.853/pdf/', status: 'IMPLEMENTED' },
      { id: 'egd-mandapeta', name: 'Mandapeta Municipality', category: 'municipality', divisionName: 'Rajamahendravaram', mandalName: 'Mandapeta', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Confirm ULB district transfer following G.O.Ms.No.520.' },
    ],
  },

  // 15. WEST GODAVARI DISTRICT — 3 Revenue Divisions, 20 Mandals, 6 ULBs (252W total)
  {
    slug: 'west-godavari',
    name: 'West Godavari District',
    shortName: 'West Godavari',
    code: 'DIST 15 · 20M',
    state: 'Andhra Pradesh',
    hq: 'Bhimavaram',
    center: { lat: 16.5448, lng: 81.5216 },
    defaultZoom: 10,
    accentColor: '#15803D',
    summary:
      '20-mandal West Godavari District headquartered at Bhimavaram across 3 Revenue Divisions with 6 ULBs (252 verified/scheduled wards per Oct & Nov 2026 SEC notifications) and separate BHIMA UDA layer.',
    restructuringNote:
      'Post-April 2022 district (HQ Bhimavaram) excludes Eluru & East Godavari mandals. District profile lists 318 RV (vs 324 in 2023 DSR) and 409 GPs (195 Narasapuram + 214 Bhimavaram Panchayat Divs) — keep strictly separated.',
    baselineMetrics: {
      revenueVillages: 318,
      revenueVillagesLabel: '318 district profile RV (vs 324 in 2023 DSR; distinct from 409 GP)',
      gramPanchayats: 409,
      gramPanchayatsLabel: '195 Narasapuram + 214 Bhimavaram Panchayat Div (notified/non-notified tracked separately)',
      sourceNote: 'West Godavari portal, 2023 DSR, Oct 2026 schedule & Nov 2026 SEC Notification No.1490/SEC-F1/2026-3.',
    },
    historicalTransfers: [
      { record: 'Reorganized West Godavari District (Eluru carved out)', from: 'Former Composite West Godavari', to: 'West Godavari (HQ Bhimavaram)', effectiveDate: '2022-04-04', gazetteRef: 'AP District Reorganization 2022' },
      { record: '19-mandal snapshot vs current 20-mandal directory (Ganapavaram assignment note)', from: 'Oct 2024 Gazette snapshot', to: 'West Godavari (20 mandals)', effectiveDate: '2024-10-16', gazetteRef: 'Rc.No.ESE02-12021-Dt.16.10.2024' },
    ],
    planningAuthorities: [
      {
        name: 'Bhimavaram Urban Development Authority (BHIMA UDA)',
        gazetteRef: 'G.O.Ms.No.181 (17 Aug 2026)',
        url: 'https://thecivilcity.com/ulb-uda-finder.php',
        note: 'Covers 6 ULBs (Akividu, Bhimavaram, Narasapur, Palacollu, Tadepalligudem, Tanuku). Separate from revenue boundaries.',
      },
    ],
    officialSources: [
      { label: 'West Godavari District Portal', url: 'https://westgodavari.ap.gov.in/' },
      { label: 'West Godavari Revenue Divisions', url: 'https://westgodavari.ap.gov.in/revenue-division/' },
      { label: 'West Godavari Mandals', url: 'https://westgodavari.ap.gov.in/mandal/' },
      { label: 'West Godavari Village Panchayats', url: 'https://westgodavari.ap.gov.in/village-panchayats/' },
      { label: 'West Godavari District Panchayat Office', url: 'https://westgodavari.ap.gov.in/district-panchayat-office/' },
      { label: 'Oct 2026 Municipal Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
      { label: 'Nov 2026 SEC Notification (188W across 4 ULBs)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-11-12.1088/pdf/' },
      { label: 'Tanuku Ward Reservation Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-31.990/' },
    ],
    reconciliationNotes: [
      'Nov 2026 SEC Notification No.1490/SEC-F1/2026-3 (12 Nov 2026) lists Palacole 44W, Bhimavaram 52W, Tadepalligudem 48W & Tanuku 44W (188W), combined with Narasapur 36W & Akividu NP 28W for 252W across all 6 ULBs.',
      'Reconcile Ganapavaram cross-district portal note (appears in both West Godavari 20-mandal directory and Eluru 28-entry list) and 318 RV vs 324 DSR RV figure.',
      'Do not classify Bhimavaram as a Municipal Corporation without a legally effective notification.',
    ],
    divisions: [
      { slug: 'bhimavaram-division', name: 'Bhimavaram Revenue Division', mandalCount: 7 },
      { slug: 'narasapuram-division', name: 'Narasapuram Revenue Division', mandalCount: 8 },
      { slug: 'tadepalligudem-division', name: 'Tadepalligudem Revenue Division', mandalCount: 5 },
    ],
    mandals: [
      mkMandal('west-godavari', 'bhimavaram-division', 'Bhimavaram Revenue Division', 'Akividu', { classification: 'urban_mixed', ulbName: 'Akividu Nagar Panchayat', expectedWards: 28, status: 'IMPLEMENTED' }),
      mkMandal('west-godavari', 'bhimavaram-division', 'Bhimavaram Revenue Division', 'Bhimavaram', { classification: 'urban_mixed', ulbName: 'Bhimavaram Municipality', expectedWards: 52, status: 'IMPLEMENTED', note: '52W per Nov 2026 SEC Notification No.1490/SEC-F1/2026-3.' }),
      mkMandal('west-godavari', 'bhimavaram-division', 'Bhimavaram Revenue Division', 'Ganapavaram', { status: 'NEEDS_REVIEW', note: 'Cross-district assignment note vs Eluru portal; verify final Gazette.' }),
      ...['Kalla', 'Palacoderu', 'Undi', 'Veeravasaram'].map((n) => mkMandal('west-godavari', 'bhimavaram-division', 'Bhimavaram Revenue Division', n)),
      ...['Achanta', 'Mogalthur'].map((n) => mkMandal('west-godavari', 'narasapuram-division', 'Narasapuram Revenue Division', n)),
      mkMandal('west-godavari', 'narasapuram-division', 'Narasapuram Revenue Division', 'Narasapuram', { classification: 'urban_mixed', ulbName: 'Narasapur Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: 'Alias: Narsapur.' }),
      mkMandal('west-godavari', 'narasapuram-division', 'Narasapuram Revenue Division', 'Palacole', { classification: 'urban_mixed', ulbName: 'Palacole Municipality', expectedWards: 44, status: 'IMPLEMENTED', note: 'Alias: Palakollu. 44W per Nov 2026 SEC Notification No.1490/SEC-F1/2026-3.' }),
      ...['Penugonda', 'Penumantra', 'Poduru', 'Yelamanchili'].map((n) => mkMandal('west-godavari', 'narasapuram-division', 'Narasapuram Revenue Division', n)),
      ...['Attili', 'Iragavaram', 'Pentapadu'].map((n) => mkMandal('west-godavari', 'tadepalligudem-division', 'Tadepalligudem Revenue Division', n)),
      mkMandal('west-godavari', 'tadepalligudem-division', 'Tadepalligudem Revenue Division', 'Tadepalligudem', { classification: 'urban_mixed', ulbName: 'Tadepalligudem Municipality', expectedWards: 48, status: 'IMPLEMENTED', note: '48W per Nov 2026 SEC Notification No.1490/SEC-F1/2026-3.' }),
      mkMandal('west-godavari', 'tadepalligudem-division', 'Tadepalligudem Revenue Division', 'Tanuku', { classification: 'urban_mixed', ulbName: 'Tanuku Municipality', expectedWards: 44, status: 'IMPLEMENTED', note: '44W per Nov 2026 SEC Notification No.1490/SEC-F1/2026-3.' }),
    ],
    ulbs: [
      { id: 'wgd-bhimavaram', name: 'Bhimavaram Municipality', category: 'municipality', divisionName: 'Bhimavaram', mandalName: 'Bhimavaram', expectedWards: 52, gazetteRef: 'SEC No.1490/SEC-F1/2026-3 (12 Nov 2026)', status: 'IMPLEMENTED', coords: { lat: 16.5448, lng: 81.5216 } },
      { id: 'wgd-narasapur', name: 'Narasapur Municipality', category: 'municipality', divisionName: 'Narasapuram', mandalName: 'Narasapuram', expectedWards: 36, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', status: 'IMPLEMENTED' },
      { id: 'wgd-palacole', name: 'Palacole Municipality', category: 'municipality', divisionName: 'Narasapuram', mandalName: 'Palacole', expectedWards: 44, gazetteRef: 'SEC No.1490/SEC-F1/2026-3 (12 Nov 2026)', status: 'IMPLEMENTED' },
      { id: 'wgd-tadepalligudem', name: 'Tadepalligudem Municipality', category: 'municipality', divisionName: 'Tadepalligudem', mandalName: 'Tadepalligudem', expectedWards: 48, gazetteRef: 'SEC No.1490/SEC-F1/2026-3 (12 Nov 2026)', status: 'IMPLEMENTED' },
      { id: 'wgd-tanuku', name: 'Tanuku Municipality', category: 'municipality', divisionName: 'Tadepalligudem', mandalName: 'Tanuku', expectedWards: 44, gazetteRef: 'SEC No.1490/SEC-F1/2026-3 (12 Nov 2026)', status: 'IMPLEMENTED' },
      { id: 'wgd-akividu', name: 'Akividu Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Bhimavaram', mandalName: 'Akividu', expectedWards: 28, gazetteRef: 'SEC Oct 2026 (2026-10-14.896)', status: 'IMPLEMENTED' },
    ],
  },

  // 16. ELURU DISTRICT — 3 Revenue Divisions, 28 Mandal Entries (Eluru Urban/Rural note)
  {
    slug: 'eluru',
    name: 'Eluru District',
    shortName: 'Eluru',
    code: 'DIST 16 · 28M',
    state: 'Andhra Pradesh',
    hq: 'Eluru',
    center: { lat: 16.7107, lng: 81.1009 },
    defaultZoom: 9,
    accentColor: '#0369A1',
    summary:
      '28-entry Eluru District across Eluru (12), Nuzvid (6), and Jangareddygudem (10) Revenue Divisions with 4 ULBs (Eluru MC 62W, Nuzvid 36W, Jangareddygudem 32W, Chintalapudi NP) and separate ELUDA layer.',
    restructuringNote:
      '15 Jun 2023 G.O.Ms.No.1974 bifurcated Eluru into Eluru Urban & Eluru Rural; older tehsil list shows 27 mandals vs 28 entries on current directory. Reconcile exact current count & Ganapavaram transfer review with LGD.',
    baselineMetrics: {
      revenueVillages: 664,
      revenueVillagesLabel: 'Homepage village summary (verify RV vs GP separately)',
      gramPanchayats: 546,
      gramPanchayatsLabel: '546 GPs (portal) vs 542 Sarpanch posts (Oct 2026 election report)',
      sourceNote: 'Eluru portal, Oct 2026 EMC 62W Gazette & ELUDA Gazette No. 526.',
    },
    historicalTransfers: [
      { record: 'Eluru District formed (West Godavari + 8 mandals from former Krishna)', from: 'Composite West Godavari & Krishna', to: 'Eluru District', effectiveDate: '2022-04-04', gazetteRef: 'AP District Reorganization 2022' },
      { record: 'Eluru Urban / Eluru Rural bifurcation', from: 'Single Eluru Mandal', to: 'Eluru Urban & Eluru Rural', effectiveDate: '2023-06-15', gazetteRef: 'G.O.Ms.No.1974' },
      { record: 'Ganapavaram transfer review flag', from: 'Eluru / West Godavari boundary', to: 'Pending LGD verification', effectiveDate: '2023-01-01', gazetteRef: 'Cross-district review flag' },
      { record: 'Divisional/mandal restructuring reference', from: 'Prior revenue mapping', to: 'Eluru, Nuzvid & Jangareddygudem Divs', effectiveDate: '2024-10-16', gazetteRef: 'Rc.No.ESE02-12021-Dt.16.10.2024' },
    ],
    planningAuthorities: [
      {
        name: 'Eluru Urban Development Authority (ELUDA)',
        gazetteRef: 'Gazette No. 526 (17 Aug 2026)',
        url: 'https://policyindex.ai/in/gazette/gazette-no-526-municipal-administration-and-urban-development-department-town-planning-eluda-eluru-urban-development-authority-general-town-planning-scheme-gis-based-master-plan-ifjhxk',
        note: 'Planning-authority layer spanning parts of Eluru (incl. Kaikaluru, Kalidindi, Mandavalli, Mudinepalle & Dwaraka Tirumala) and NTR Districts. Do NOT assign NTR locations inside ELUDA to Eluru District.',
      },
    ],
    officialSources: [
      { label: 'Eluru District Portal', url: 'https://eluru.ap.gov.in/' },
      { label: 'Eluru Tehsils', url: 'https://eluru.ap.gov.in/tehsil/' },
      { label: 'Eluru Subdivisions & Blocks', url: 'https://eluru.ap.gov.in/subdivision-blocks/' },
      { label: 'Eluru Mandal-wise Villages', url: 'https://eluru.ap.gov.in/mandal-wise-villages/' },
      { label: 'Eluru MC 62-Ward Gazette (Oct 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.876/pdf/' },
      { label: 'Oct 2026 ULB Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
    ],
    reconciliationNotes: [
      'Eluru Urban / Rural 15 Jun 2023 bifurcation (G.O.Ms.No.1974) flagged NEEDS_REVIEW vs single Eluru entry on older tehsil list.',
      '546 GPs on portal vs 542 Sarpanch posts in Oct 2026 election report — reconcile 4-post variance.',
      'Ganapavaram appears under review across Eluru & West Godavari listings; verify statutory parent district before deduplication.',
      'Chintalapudi Nagar Panchayat legal category & ward count flagged NEEDS_REVIEW.',
    ],
    divisions: [
      { slug: 'eluru-division', name: 'Eluru Revenue Division', mandalCount: 12 },
      { slug: 'nuzvid-division', name: 'Nuzvid Revenue Division', mandalCount: 6 },
      { slug: 'jangareddygudem-division', name: 'Jangareddygudem Revenue Division', mandalCount: 10 },
    ],
    mandals: [
      mkMandal('eluru', 'eluru-division', 'Eluru Revenue Division', 'Eluru', { classification: 'urban_mixed', ulbName: 'Eluru Municipal Corporation', expectedWards: 62, status: 'NEEDS_REVIEW', note: 'Bifurcated into Eluru Urban & Eluru Rural (G.O.Ms.No.1974, 15 Jun 2023); verify LGD entries.' }),
      mkMandal('eluru', 'eluru-division', 'Eluru Revenue Division', 'Ganapavaram', { status: 'NEEDS_REVIEW', note: '2023 transfer review flag vs West Godavari portal listing.' }),
      ...['Denduluru', 'Pedavegi', 'Pedapadu', 'Unguturu', 'Bhimadole', 'Nidamarru', 'Kaikaluru', 'Mandavalli', 'Kalidindi', 'Mudinepalle'].map((n) =>
        mkMandal('eluru', 'eluru-division', 'Eluru Revenue Division', n)
      ),
      mkMandal('eluru', 'nuzvid-division', 'Nuzvid Revenue Division', 'Nuziveedu', { classification: 'urban_mixed', ulbName: 'Nuzvid Municipality', expectedWards: 36, status: 'IMPLEMENTED' }),
      ...['Agiripalli', 'Chatrai', 'Musunuru'].map((n) => mkMandal('eluru', 'nuzvid-division', 'Nuzvid Revenue Division', n)),
      mkMandal('eluru', 'nuzvid-division', 'Nuzvid Revenue Division', 'Chintalapudi', { classification: 'urban_mixed', ulbName: 'Chintalapudi Nagar Panchayat', expectedWards: null, status: 'NEEDS_REVIEW' }),
      mkMandal('eluru', 'nuzvid-division', 'Nuzvid Revenue Division', 'Lingapalem'),
      ...['Kamavarapukota', 'T. Narasapuram'].map((n) => mkMandal('eluru', 'jangareddygudem-division', 'Jangareddygudem Revenue Division', n)),
      mkMandal('eluru', 'jangareddygudem-division', 'Jangareddygudem Revenue Division', 'Jangareddygudem', { classification: 'urban_mixed', ulbName: 'Jangareddygudem Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      ...['Polavaram', 'Buttaigudem', 'Jeelugumilli', 'Koyyalagudem', 'Kukunoor', 'Velairpad', 'Dwaraka Tirumala'].map((n) =>
        mkMandal('eluru', 'jangareddygudem-division', 'Jangareddygudem Revenue Division', n)
      ),
    ],
    ulbs: [
      { id: 'elr-mc', name: 'Eluru Municipal Corporation', category: 'municipal_corporation', divisionName: 'Eluru', mandalName: 'Eluru', expectedWards: 62, gazetteRef: 'AP Gazette 2026-10-14.876', status: 'IMPLEMENTED', coords: { lat: 16.7107, lng: 81.1009 } },
      { id: 'elr-nuzvid', name: 'Nuzvid Municipality', category: 'municipality', divisionName: 'Nuzvid', mandalName: 'Nuziveedu', expectedWards: 36, status: 'IMPLEMENTED' },
      { id: 'elr-jrg', name: 'Jangareddygudem Municipality', category: 'municipality', divisionName: 'Jangareddygudem', mandalName: 'Jangareddygudem', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'elr-chintalapudi', name: 'Chintalapudi Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Nuzvid', mandalName: 'Chintalapudi', expectedWards: null, status: 'NEEDS_REVIEW' },
    ],
  },

  // 17. KRISHNA DISTRICT — 3 Revenue Divisions, 26 Map-Based Mandal Units (Sep 2026 district map)
  {
    slug: 'krishna',
    name: 'Krishna District',
    shortName: 'Krishna Dist',
    code: 'DIST 17 · 26M',
    state: 'Andhra Pradesh',
    hq: 'Machilipatnam',
    center: { lat: 16.1844, lng: 81.1349 },
    defaultZoom: 10,
    accentColor: '#1D4ED8',
    summary:
      '26 map-based mandal units in Krishna District (Sep 2026 revenue map; 25 under single-Machilipatnam GP scope) across Gudivada (7), Vuyyuru (7), and Machilipatnam (12) Revenue Divisions with 5 tracked ULBs and separate MDA layer.',
    restructuringNote:
      'Stale 53-entry /mandals/ webpage contains NTR & Eluru mandals and is EXCLUDED. G.O.Ms.No.30 (497 GPs) uses the 25-mandal single-Machilipatnam scope — do NOT arbitrarily split or duplicate GPs between Machilipatnam North & South.',
    baselineMetrics: {
      revenueVillages: 502,
      revenueVillagesLabel: 'September 2026 revenue map baseline',
      gramPanchayats: 497,
      gramPanchayatsLabel: 'G.O.Ms.No.30 (9 Mar 2026) — 25-mandal single-Machilipatnam scope',
      sourceNote: 'Sep 2026 Krishna Revenue Map, G.O.Ms.No.30 & 2026 delimitation Gazettes.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.30 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://www.scribd.com/document/1070470120/2026PR-40806-MS30-E-krishna',
      totals: { rurban: 17, grade1: 109, grade2: 95, grade3: 276, total: 497 },
      note: 'Covers 25 mandals using a single Machilipatnam entry. Do NOT arbitrarily split or duplicate these 497 GPs between Machilipatnam North and Machilipatnam South. Individual GP names remain pending official annexure import.',
    },
    historicalTransfers: [
      { record: 'NTR District carved out (Vijayawada, Nandigama, Tiruvuru corridors)', from: 'Former Composite Krishna District', to: 'NTR District', effectiveDate: '2022-04-04', gazetteRef: 'AP District Reorganization 2022' },
      { record: 'Vuyyuru Revenue Division created', from: 'Gudivada & Machilipatnam Divisions', to: 'Vuyyuru Revenue Division', effectiveDate: '2024-01-01', gazetteRef: '2024 Revenue Division Restructuring' },
      { record: 'Machilipatnam map split (25 → 26 mandal units)', from: 'Single Machilipatnam Mandal', to: 'Machilipatnam North & Machilipatnam South', effectiveDate: '2026-09-01', gazetteRef: 'Sep 2026 Krishna Revenue Map' },
    ],
    planningAuthorities: [
      {
        name: 'Machilipatnam Development Authority (MDA)',
        gazetteRef: 'PMAY-U / AP ULB listing',
        url: 'https://pmay-urban.gov.in/list-ulb.pdf',
        note: 'Planning authority kept strictly separate from Machilipatnam Municipal Corporation & revenue boundaries.',
      },
    ],
    officialSources: [
      { label: 'Krishna District Portal', url: 'https://krishna.ap.gov.in/' },
      { label: 'Sep 2026 Revenue Division Map (PDF)', url: 'https://cdn.s3waas.gov.in/s3c399862d3b9d6b76c8436e924a68c45b/uploads/2026/09/17906867419417.pdf' },
      { label: 'G.O.Ms.No.30 GP Re-categorisation (9 Mar 2026)', url: 'https://www.scribd.com/document/1070470120/2026PR-40806-MS30-E-krishna' },
      { label: 'Machilipatnam MC 60-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-15.558/' },
      { label: 'Gudivada 48-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-17.659/pdf/' },
      { label: 'YSR Tadigadapa 48-Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-11-12.1088/pdf/' },
    ],
    reconciliationNotes: [
      'G.O.Ms.No.30 (497 GPs) maps 25 mandals using single Machilipatnam scope; Sep 2026 revenue map lists 26 mandal units (Machilipatnam North & South). Never duplicate GPs across North & South.',
      'Vuyyuru Municipality listed at 32W per Oct 2026 SEC schedule (flagged NEEDS_REVIEW vs older NP classification).',
      'Pedana (28W vs older 23W) and YSR Tadigadapa (48W) remain flagged NEEDS_REVIEW pending final statutory PDF check; Gudivada verified at 48W.',
    ],
    divisions: [
      { slug: 'gudivada-division', name: 'Gudivada Revenue Division', mandalCount: 7 },
      { slug: 'vuyyuru-division', name: 'Vuyyuru Revenue Division', mandalCount: 7 },
      { slug: 'machilipatnam-division', name: 'Machilipatnam Revenue Division', mandalCount: 12 },
    ],
    mandals: [
      ...['Bapulapadu', 'Gannavaram', 'Unguturu', 'Nandivada'].map((n) => mkMandal('krishna', 'gudivada-division', 'Gudivada Revenue Division', n)),
      mkMandal('krishna', 'gudivada-division', 'Gudivada Revenue Division', 'Gudivada', { classification: 'urban_mixed', ulbName: 'Gudivada Municipality', expectedWards: 48, status: 'IMPLEMENTED' }),
      ...['Pedaparupudi', 'Gudlavalleru'].map((n) => mkMandal('krishna', 'gudivada-division', 'Gudivada Revenue Division', n)),
      mkMandal('krishna', 'vuyyuru-division', 'Vuyyuru Revenue Division', 'Penamaluru', { classification: 'urban_mixed', ulbName: 'YSR Tadigadapa Municipality', expectedWards: 48, status: 'NEEDS_REVIEW', note: 'Verify statutory category & boundary overlap with VJA South growth corridor.' }),
      mkMandal('krishna', 'vuyyuru-division', 'Vuyyuru Revenue Division', 'Kankipadu'),
      mkMandal('krishna', 'vuyyuru-division', 'Vuyyuru Revenue Division', 'Vuyyuru', { classification: 'urban_mixed', ulbName: 'Vuyyuru Municipality', expectedWards: 32, status: 'NEEDS_REVIEW', note: '32W per Oct 2026 SEC schedule; verify vs older NP classification.' }),
      ...['Thotlavalluru', 'Pamidimukkala', 'Pamarru', 'Movva'].map((n) => mkMandal('krishna', 'vuyyuru-division', 'Vuyyuru Revenue Division', n)),
      ...['Bantumilli', 'Kruthivennu'].map((n) => mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', n)),
      mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', 'Pedana', { classification: 'urban_mixed', ulbName: 'Pedana Municipality', expectedWards: 28, status: 'NEEDS_REVIEW', note: '2026 election notes list 28W vs older 23W.' }),
      mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', 'Guduru'),
      mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', 'Machilipatnam North', { classification: 'urban_mixed', ulbName: 'Machilipatnam Municipal Corporation', expectedWards: 60, status: 'IMPLEMENTED', note: 'Split from single Machilipatnam on Sep 2026 map; G.O.Ms.No.30 GP count not duplicated.' }),
      mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', 'Machilipatnam South', { note: 'Split from single Machilipatnam on Sep 2026 map; G.O.Ms.No.30 GP count not duplicated.' }),
      ...['Ghantasala', 'Challapalli', 'Mopidevi', 'Avanigadda', 'Koduru', 'Nagayalanka'].map((n) => mkMandal('krishna', 'machilipatnam-division', 'Machilipatnam Revenue Division', n)),
    ],
    ulbs: [
      { id: 'kri-mc', name: 'Machilipatnam Municipal Corporation', category: 'municipal_corporation', divisionName: 'Machilipatnam', mandalName: 'Machilipatnam North / South', expectedWards: 60, gazetteRef: 'AP Gazette Weekly 2026-09-15.558', status: 'IMPLEMENTED', coords: { lat: 16.1844, lng: 81.1349 } },
      { id: 'kri-gudivada', name: 'Gudivada Municipality', category: 'municipality', divisionName: 'Gudivada', mandalName: 'Gudivada', expectedWards: 48, gazetteRef: 'AP Gazette Weekly 2026-10-17.659', status: 'IMPLEMENTED' },
      { id: 'kri-tadigadapa', name: 'YSR Tadigadapa ULB', category: 'municipality', divisionName: 'Vuyyuru', mandalName: 'Penamaluru', expectedWards: 48, gazetteRef: 'AP Gazette 2026-11-12.1088', status: 'NEEDS_REVIEW' },
      { id: 'kri-pedana', name: 'Pedana Municipality', category: 'municipality', divisionName: 'Machilipatnam', mandalName: 'Pedana', expectedWards: 28, status: 'NEEDS_REVIEW' },
      { id: 'kri-vuyyuru', name: 'Vuyyuru Municipality', category: 'municipality', divisionName: 'Vuyyuru', mandalName: 'Vuyyuru', expectedWards: 32, status: 'NEEDS_REVIEW', note: '32W per Oct 2026 SEC schedule; confirm upgrade status vs older NP listing.' },
    ],
  },

  // 18. NTR DISTRICT — 3 Revenue Divisions, 20 Mandals (Links to live Vijayawada 360° 86W!)
  {
    slug: 'ntr',
    name: 'NTR District',
    shortName: 'NTR Dist',
    code: 'DIST 18 · 20M',
    state: 'Andhra Pradesh',
    hq: 'Vijayawada',
    center: { lat: 16.51155, lng: 80.668213 },
    defaultZoom: 10,
    accentColor: '#0B2545',
    summary:
      '20-mandal NTR District headquartered at Vijayawada across Tiruvuru (5), Nandigama (7), and Vijayawada (8) Revenue Divisions, directly linking to the live 86-ward Vijayawada 360° Explorer.',
    restructuringNote:
      'Vijayawada Central, East, North, West & Rural remain separate revenue mandals — never merge Vijayawada Rural into Vijayawada Municipal Corporation (VMC 86W).',
    baselineMetrics: {
      revenueVillages: 321,
      revenueVillagesLabel: '321 (demography) vs 305 inhabited + 16 uninhabited (district profile)',
      gramPanchayats: 288,
      gramPanchayatsLabel: 'G.O.Ms.No.34 (9 Mar 2026) GP re-categorisation total',
      sourceNote: 'NTR portal, G.O.Ms.No.34, VMC 86-ward schedule & Kondapalli 40-ward Gazette.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.34 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://studybizz.com/schemes/wp-content/uploads/2026/03/NTR-Re-categorisation-of-GPs-GO.pdf',
      totals: { rurban: 14, grade1: 94, grade2: 65, grade3: 115, total: 288 },
      note: 'Matches NTR demography baseline of 288 GPs across 20 mandals. Individual GP annexure names remain pending official import (not fabricated).',
    },
    historicalTransfers: [
      { record: 'NTR District formed (HQ Vijayawada)', from: 'Former Composite Krishna District', to: 'NTR District', effectiveDate: '2022-04-04', gazetteRef: 'AP District Reorganization 2022' },
      { record: 'Nandigama & Tiruvuru Revenue Divisions formalized', from: 'Prior revenue structure', to: 'Nandigama (7M) & Tiruvuru (5M) Divisions', effectiveDate: '2024-10-16', gazetteRef: 'Rc.No.ESE02-12021-Dt.16.10.2024' },
    ],
    officialSources: [
      { label: 'NTR District Portal', url: 'https://ntr.ap.gov.in/' },
      { label: 'NTR Mandal-wise Villages', url: 'https://ntr.ap.gov.in/mandal-wise-villages/' },
      { label: 'G.O.Ms.No.34 GP Re-categorisation (9 Mar 2026)', url: 'https://studybizz.com/schemes/wp-content/uploads/2026/03/NTR-Re-categorisation-of-GPs-GO.pdf' },
      { label: 'VMC 86-Ward Schedule (Oct 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-12.832/pdf/' },
      { label: 'Kondapalli 40-Ward Gazette (Aug 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.438/pdf/' },
      { label: 'Oct 2026 Municipal Ward Schedule', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.896/pdf/' },
    ],
    reconciliationNotes: [
      'Ibrahimpatnam vs Kondapalli ULB discrepancy flagged NEEDS_REVIEW: demography reports 5 municipalities + 1 MC vs district profile 4 + 1 MC; SEC Oct 2026 lists Nandigama (32W), Jaggayyapeta (36W), Kondapalli (40W), Tiruvuru (28W). Never treat Ibrahimpatnam and Kondapalli as the same ULB.',
      'Revenue village totals reconcile 321 (demography) = 305 inhabited + 16 uninhabited (district profile).',
      'A. Konduru (Atlapragada Konduru) and G. Konduru (Gaddamanugu Konduru) aliases mapped without duplicates.',
    ],
    divisions: [
      { slug: 'tiruvuru-division', name: 'Tiruvuru Revenue Division', mandalCount: 5 },
      { slug: 'nandigama-division', name: 'Nandigama Revenue Division', mandalCount: 7 },
      { slug: 'vijayawada-division', name: 'Vijayawada Revenue Division', mandalCount: 8 },
    ],
    mandals: [
      mkMandal('ntr', 'tiruvuru-division', 'Tiruvuru Revenue Division', 'A. Konduru', { note: 'Alias: Atlapragada Konduru.' }),
      mkMandal('ntr', 'tiruvuru-division', 'Tiruvuru Revenue Division', 'Gampalagudem'),
      mkMandal('ntr', 'tiruvuru-division', 'Tiruvuru Revenue Division', 'Reddigudem'),
      mkMandal('ntr', 'tiruvuru-division', 'Tiruvuru Revenue Division', 'Tiruvuru', { classification: 'urban_mixed', ulbName: 'Tiruvuru Municipality', expectedWards: 28, status: 'IMPLEMENTED' }),
      mkMandal('ntr', 'tiruvuru-division', 'Tiruvuru Revenue Division', 'Vissannapeta'),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Chandarlapadu'),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Jaggayyapeta', { classification: 'urban_mixed', ulbName: 'Jaggayyapeta Municipality', expectedWards: 36, status: 'IMPLEMENTED' }),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Kanchikacherla'),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Nandigama', { classification: 'urban_mixed', ulbName: 'Nandigama Municipality', expectedWards: 32, status: 'IMPLEMENTED' }),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Penuganchiprolu'),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Vatsavai'),
      mkMandal('ntr', 'nandigama-division', 'Nandigama Revenue Division', 'Veerullapadu'),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'G. Konduru', { note: 'Alias: Gaddamanugu Konduru.' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Ibrahimpatnam', { classification: 'urban_mixed', ulbName: 'Kondapalli Municipality (separate Ibrahimpatnam ULB flagged)', expectedWards: 40, status: 'NEEDS_REVIEW', note: 'Kondapalli Municipality 40W verified separately; do NOT merge with Ibrahimpatnam ULB pending Gazette confirmation.' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Mylavaram'),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Vijayawada Rural', { status: 'IMPLEMENTED', note: 'Kept distinct from VMC.' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Vijayawada Central', { classification: 'urban_mixed', ulbName: 'Vijayawada Municipal Corporation', expectedWards: 86, linkedRoute: { type: 'vja360' }, status: 'VERIFIED' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Vijayawada East', { classification: 'urban_mixed', ulbName: 'Vijayawada Municipal Corporation', expectedWards: 86, linkedRoute: { type: 'vja360' }, status: 'VERIFIED' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Vijayawada North', { classification: 'urban_mixed', ulbName: 'Vijayawada Municipal Corporation', expectedWards: 86, linkedRoute: { type: 'vja360' }, status: 'VERIFIED' }),
      mkMandal('ntr', 'vijayawada-division', 'Vijayawada Revenue Division', 'Vijayawada West', { classification: 'urban_mixed', ulbName: 'Vijayawada Municipal Corporation', expectedWards: 86, linkedRoute: { type: 'vja360' }, status: 'VERIFIED' }),
    ],
    ulbs: [
      { id: 'ntr-vmc', name: 'Vijayawada Municipal Corporation', category: 'municipal_corporation', divisionName: 'Vijayawada', mandalName: 'Vijayawada Urban Mandals', expectedWards: 86, gazetteRef: 'AP Gazette 2026-10-12.832', linkedRoute: { type: 'vja360' }, status: 'VERIFIED', coords: { lat: 16.51155, lng: 80.668213 } },
      { id: 'ntr-kondapalli', name: 'Kondapalli Municipality', category: 'municipality', divisionName: 'Vijayawada', mandalName: 'Ibrahimpatnam', expectedWards: 40, gazetteRef: 'AP Gazette Weekly 2026-08-20.438', status: 'IMPLEMENTED', note: 'Distinct ULB from Ibrahimpatnam.' },
      { id: 'ntr-jaggayyapeta', name: 'Jaggayyapeta Municipality', category: 'municipality', divisionName: 'Nandigama', mandalName: 'Jaggayyapeta', expectedWards: 36, status: 'IMPLEMENTED' },
      { id: 'ntr-nandigama', name: 'Nandigama Municipality', category: 'municipality', divisionName: 'Nandigama', mandalName: 'Nandigama', expectedWards: 32, status: 'IMPLEMENTED' },
      { id: 'ntr-tiruvuru', name: 'Tiruvuru Municipality', category: 'municipality', divisionName: 'Tiruvuru', mandalName: 'Tiruvuru', expectedWards: 28, status: 'IMPLEMENTED' },
      { id: 'ntr-ibrahimpatnam', name: 'Ibrahimpatnam ULB', category: 'municipality', divisionName: 'Vijayawada', mandalName: 'Ibrahimpatnam', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Do NOT treat as Kondapalli Municipality. Demography reports 5 municipalities + 1 MC vs profile 4 + 1 MC; verify separate notification.' },
    ],
  },

  // 19. SRIKAKULAM DISTRICT — 3 Revenue Divisions, 30 Mandals (G.O.Ms.No.514 Nandigam→Tekkali)
  {
    slug: 'srikakulam',
    name: 'Srikakulam District',
    shortName: 'Srikakulam',
    code: 'DIST 19 · 30M',
    state: 'Andhra Pradesh',
    hq: 'Srikakulam',
    center: { lat: 18.3, lng: 83.9 },
    defaultZoom: 9,
    accentColor: '#0D9488',
    summary:
      '30-mandal coastal Srikakulam District across Palasa (7), Tekkali (10, incl. Nandigam), and Srikakulam (13) Revenue Divisions with 6 Gazette-referenced ULBs totaling 212 wards (Palakonda & Rajam flagged NEEDS_REVIEW for cross-district boundary reconciliation).',
    restructuringNote:
      'G.O.Ms.No.514 (Rc.No.2922/2025/H5, 30 Dec 2025, effective 31 Dec 2025) moved Nandigam Mandal from Palasa to Tekkali Division. Legacy 38-mandal, 1,865-village, and 1,091-GP figures on older portal pages are NOT treated as current totals.',
    baselineMetrics: {
      revenueVillages: 1465,
      revenueVillagesLabel: 'Current district homepage baseline (older page lists 1,865)',
      gramPanchayats: 1091,
      gramPanchayatsLabel: 'Historical GP baseline (do not treat as current without LGD check)',
      sourceNote: 'Srikakulam portal, G.O.Ms.No.514 (30 Dec 2025) & 2026 delimitation Gazettes.',
    },
    historicalTransfers: [
      { record: 'Nandigam Mandal', from: 'Palasa Revenue Division', to: 'Tekkali Revenue Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.514 / Rc.No.2922/2025/H5' },
    ],
    officialSources: [
      { label: 'Srikakulam District Portal', url: 'https://srikakulam.ap.gov.in/' },
      { label: 'G.O.Ms.No.514 Nandigam Transfer (Dec 2025)', url: 'https://cdn.s3waas.gov.in/s3f899139df5e1059396431415e770c6dd/uploads/2025/12/17671056397212.pdf' },
      { label: 'Srikakulam MC 60-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.667/' },
      { label: 'Amadalavalasa 28-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.675/' },
      { label: 'Ichchapuram 28-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.432/' },
      { label: 'Palasa-Kasibugga 36-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.431/' },
      { label: 'Palakonda 28-Ward Gazette (Cross-Ref)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.430/' },
      { label: 'Rajam 32-Ward Gazette (Cross-Ref)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.666/' },
    ],
    reconciliationNotes: [
      'ULB baseline (212W across 6 Gazette-referenced ULBs): Srikakulam MC (60W), Amadalavalasa (28W), Ichchapuram (28W), Palasa-Kasibugga (36W), plus cross-district reconciliation entries Palakonda NP (28W) and Rajam NP/Municipality (32W).',
      'CROSS-DISTRICT CONFLICT: Palakonda also belongs to Parvathipuram Manyam District revenue setup, and Rajam belongs to Vizianagaram (Cheepurupalli Div) revenue setup — both are explicitly flagged NEEDS_REVIEW.',
      'Coastal zone notice: never infer CRZ permission, coastal development eligibility, or title validity from location alone.',
    ],
    divisions: [
      { slug: 'palasa-division', name: 'Palasa Revenue Division', mandalCount: 7 },
      { slug: 'tekkali-division', name: 'Tekkali Revenue Division', mandalCount: 10 },
      { slug: 'srikakulam-division', name: 'Srikakulam Revenue Division', mandalCount: 13 },
    ],
    mandals: [
      mkMandal('srikakulam', 'palasa-division', 'Palasa Revenue Division', 'Ichchapuram', { classification: 'urban_mixed', ulbName: 'Ichchapuram Municipality', expectedWards: 28, status: 'IMPLEMENTED', note: '28W per Aug 2026 Gazette (2026-08-20.432).' }),
      ...['Kaviti', 'Sompeta', 'Kanchili'].map((n) => mkMandal('srikakulam', 'palasa-division', 'Palasa Revenue Division', n)),
      mkMandal('srikakulam', 'palasa-division', 'Palasa Revenue Division', 'Palasa', { classification: 'urban_mixed', ulbName: 'Palasa-Kasibugga Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per Aug 2026 Gazette (2026-08-20.431).' }),
      ...['Mandasa', 'Vajrapukotturu'].map((n) => mkMandal('srikakulam', 'palasa-division', 'Palasa Revenue Division', n)),
      ...['Tekkali', 'Santhabommali', 'Kotabommali', 'Pathapatnam', 'Meliaputti', 'Saravakota', 'Kothuru', 'Hiramandalam', 'Laxminarasupeta'].map((n) =>
        mkMandal('srikakulam', 'tekkali-division', 'Tekkali Revenue Division', n)
      ),
      mkMandal('srikakulam', 'tekkali-division', 'Tekkali Revenue Division', 'Nandigam', { status: 'IMPLEMENTED', note: 'Transferred from Palasa Div to Tekkali Div per G.O.Ms.No.514 (eff. 31 Dec 2025).' }),
      mkMandal('srikakulam', 'srikakulam-division', 'Srikakulam Revenue Division', 'Srikakulam', { classification: 'urban_mixed', ulbName: 'Srikakulam Municipal Corporation', expectedWards: 60, status: 'IMPLEMENTED', note: '60W per Oct 2026 Gazette (2026-10-21.667).' }),
      mkMandal('srikakulam', 'srikakulam-division', 'Srikakulam Revenue Division', 'Gara'),
      mkMandal('srikakulam', 'srikakulam-division', 'Srikakulam Revenue Division', 'Amadalavalasa', { classification: 'urban_mixed', ulbName: 'Amadalavalasa Municipality', expectedWards: 28, status: 'IMPLEMENTED', note: '28W per Oct 2026 Gazette (2026-10-21.675).' }),
      ...['Ponduru', 'Sarubujjili', 'Burja', 'Narasannapeta', 'Polaki', 'Etcherla', 'Laveru', 'Ranastalam', 'Ganguvarisigadam', 'Jalumuru'].map((n) =>
        mkMandal('srikakulam', 'srikakulam-division', 'Srikakulam Revenue Division', n)
      ),
    ],
    ulbs: [
      { id: 'skm-mc', name: 'Srikakulam Municipal Corporation', category: 'municipal_corporation', divisionName: 'Srikakulam', mandalName: 'Srikakulam', expectedWards: 60, gazetteRef: 'AP Gazette Weekly 2026-10-21.667', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.667/', status: 'IMPLEMENTED', coords: { lat: 18.3, lng: 83.9 } },
      { id: 'skm-palasa', name: 'Palasa-Kasibugga Municipality', category: 'municipality', divisionName: 'Palasa', mandalName: 'Palasa', expectedWards: 36, gazetteRef: 'AP Gazette Weekly 2026-08-20.431', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.431/', status: 'IMPLEMENTED' },
      { id: 'skm-amadalavalasa', name: 'Amadalavalasa Municipality', category: 'municipality', divisionName: 'Srikakulam', mandalName: 'Amadalavalasa', expectedWards: 28, gazetteRef: 'AP Gazette Weekly 2026-10-21.675', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.675/', status: 'IMPLEMENTED' },
      { id: 'skm-ichchapuram', name: 'Ichchapuram Municipality', category: 'municipality', divisionName: 'Palasa', mandalName: 'Ichchapuram', expectedWards: 28, gazetteRef: 'AP Gazette Weekly 2026-08-20.432', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.432/', status: 'IMPLEMENTED' },
      { id: 'skm-palakonda', name: 'Palakonda Nagar Panchayat (Cross-District Ref)', category: 'nagar_panchayat', divisionName: 'Legacy / Cross-Ref', mandalName: 'Palakonda', expectedWards: 28, gazetteRef: 'AP Gazette Weekly 2026-08-20.430', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.430/', status: 'NEEDS_REVIEW', note: 'Verify current parent district vs Parvathipuram Manyam District.' },
      { id: 'skm-rajam', name: 'Rajam Nagar Panchayat / Municipality (Cross-District Ref)', category: 'nagar_panchayat', divisionName: 'Legacy / Cross-Ref', mandalName: 'Rajam', expectedWards: 32, gazetteRef: 'AP Gazette Weekly 2026-10-21.666', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.666/', status: 'NEEDS_REVIEW', note: 'Oct 2026 Gazette classifies Rajam as Municipality (32W); verify current parent district vs Vizianagaram.' },
    ],
  },

  // 20. VIZIANAGARAM DISTRICT — 3 Revenue Divisions, 27 Mandals, 4 ULBs (153W baseline)
  {
    slug: 'vizianagaram',
    name: 'Vizianagaram District',
    shortName: 'Vizianagaram',
    code: 'DIST 20 · 27M',
    state: 'Andhra Pradesh',
    hq: 'Vizianagaram',
    center: { lat: 18.1067, lng: 83.3956 },
    defaultZoom: 9,
    accentColor: '#7C3AED',
    summary:
      '27-mandal Vizianagaram District across Vizianagaram (11), Cheepurupalli (8), and Bobbili (8) Revenue Divisions — anchored by 4 ULBs totaling 153 Gazette wards (VZM MC 62W, Bobbili 36W, Nellimarla NP 23W, Rajam Municipality 32W).',
    restructuringNote:
      'Post-2022 27-mandal structure excludes the old 34-mandal/1,551-village totals and Parvathipuram Manyam ULBs (Salur & Parvathipuram). Older municipal directory labels Rajam as Nagar Panchayat, superseded by Oct 2026 Gazette classifying Rajam Municipality (32W).',
    baselineMetrics: {
      revenueVillages: 982,
      revenueVillagesLabel: 'Current district homepage summary (reconcile vs APSAC DSR)',
      gramPanchayats: 920,
      gramPanchayatsLabel: 'Legacy 34-mandal GP total (do NOT publish as current without LGD check)',
      sourceNote: 'Vizianagaram portal, APSAC DSR & 2026 delimitation Gazettes.',
    },
    officialSources: [
      { label: 'Vizianagaram District Portal', url: 'https://vizianagaram.ap.gov.in/' },
      { label: 'Current Divisions & Mandals', url: 'https://vizianagaram.ap.gov.in/divisions-and-mandals/' },
      { label: 'Mandal-wise Villages & GPs', url: 'https://vizianagaram.ap.gov.in/mandal-wise-villages/' },
      { label: 'Vizianagaram MC 62-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.426/' },
      { label: 'Bobbili Municipality 36-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.418/' },
      { label: 'Nellimarla NP 23-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.417/' },
      { label: 'Rajam Municipality 32-Ward Gazette', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.666/' },
    ],
    reconciliationNotes: [
      'Combined ULB ward baseline: 4 ULBs = 153 Gazette wards (Vizianagaram MC 62W, Bobbili 36W, Nellimarla NP 23W, Rajam Municipality 32W).',
      'RAJAM CLASSIFICATION UPDATE: Older district directory calls Rajam a Nagar Panchayat; Oct 2026 Gazette (2026-10-21.666) identifies Rajam Municipality (32W). Cross-district reference vs Srikakulam flagged NEEDS_REVIEW.',
      'Legacy 920 GP total reflects older 34-mandal boundary — verify current 27-mandal GP count against LGD before displaying live totals.',
      'Salur & Parvathipuram belong to Parvathipuram Manyam District.',
    ],
    divisions: [
      { slug: 'vizianagaram-division', name: 'Vizianagaram Revenue Division', mandalCount: 11 },
      { slug: 'cheepurupalli-division', name: 'Cheepurupalli Revenue Division', mandalCount: 8 },
      { slug: 'bobbili-division', name: 'Bobbili Revenue Division', mandalCount: 8 },
    ],
    mandals: [
      mkMandal('vizianagaram', 'vizianagaram-division', 'Vizianagaram Revenue Division', 'Vizianagaram', { classification: 'urban_mixed', ulbName: 'Vizianagaram Municipal Corporation', expectedWards: 62, status: 'IMPLEMENTED', note: '62W per 19 Aug 2026 Gazette (2026-08-19.426).' }),
      ...['Gantyada', 'Pusapatirega', 'Denkada', 'Bhogapuram', 'Srungavarapukota', 'Jami', 'Vepada', 'Lakkavarapukota', 'Kothavalasa'].map((n) =>
        mkMandal('vizianagaram', 'vizianagaram-division', 'Vizianagaram Revenue Division', n)
      ),
      mkMandal('vizianagaram', 'vizianagaram-division', 'Vizianagaram Revenue Division', 'Nellimarla', { classification: 'urban_mixed', ulbName: 'Nellimarla Nagar Panchayat', expectedWards: 23, status: 'IMPLEMENTED', note: '23W per 19 Aug 2026 Gazette (2026-08-19.417).' }),
      ...['Cheepurupalli', 'Garividi', 'Gurla', 'Merakamudidam'].map((n) =>
        mkMandal('vizianagaram', 'cheepurupalli-division', 'Cheepurupalli Revenue Division', n)
      ),
      mkMandal('vizianagaram', 'cheepurupalli-division', 'Cheepurupalli Revenue Division', 'Rajam', { classification: 'urban_mixed', ulbName: 'Rajam Municipality', expectedWards: 32, status: 'NEEDS_REVIEW', note: 'Oct 2026 Gazette (2026-10-21.666) identifies Rajam Municipality (32W), superseding old NP listing. Cross-district ref vs Srikakulam flagged.' }),
      ...['Vangara', 'Regidi Amadalavalasa', 'Santhakaviti'].map((n) =>
        mkMandal('vizianagaram', 'cheepurupalli-division', 'Cheepurupalli Revenue Division', n)
      ),
      mkMandal('vizianagaram', 'bobbili-division', 'Bobbili Revenue Division', 'Bobbili', { classification: 'urban_mixed', ulbName: 'Bobbili Municipality', expectedWards: 36, status: 'IMPLEMENTED', note: '36W per 19 Aug 2026 Gazette (2026-08-19.418).' }),
      ...['Ramabhadrapuram', 'Badangi', 'Therlam', 'Mentada', 'Gajapathinagaram', 'Dattirajeru', 'Bondapalli'].map((n) =>
        mkMandal('vizianagaram', 'bobbili-division', 'Bobbili Revenue Division', n)
      ),
    ],
    ulbs: [
      { id: 'vzm-mc', name: 'Vizianagaram Municipal Corporation', category: 'municipal_corporation', divisionName: 'Vizianagaram', mandalName: 'Vizianagaram', expectedWards: 62, gazetteRef: 'AP Gazette Weekly 2026-08-19.426', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.426/', status: 'IMPLEMENTED', coords: { lat: 18.1067, lng: 83.3956 } },
      { id: 'vzm-bobbili', name: 'Bobbili Municipality', category: 'municipality', divisionName: 'Bobbili', mandalName: 'Bobbili', expectedWards: 36, gazetteRef: 'AP Gazette Weekly 2026-08-19.418', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.418/', status: 'IMPLEMENTED' },
      { id: 'vzm-nellimarla', name: 'Nellimarla Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Vizianagaram', mandalName: 'Nellimarla', expectedWards: 23, gazetteRef: 'AP Gazette Weekly 2026-08-19.417', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.417/', status: 'IMPLEMENTED' },
      { id: 'vzm-rajam', name: 'Rajam Municipality', category: 'municipality', divisionName: 'Cheepurupalli', mandalName: 'Rajam', expectedWards: 32, gazetteRef: 'AP Gazette Weekly 2026-10-21.666', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.666/', status: 'NEEDS_REVIEW', note: 'Older directory labels Rajam a Nagar Panchayat; Oct 2026 Gazette governs Municipality status (32W). Verify cross-district ref vs Srikakulam.' },
    ],
  },

  // 21. ALLURI SITHARAMA RAJU DISTRICT — 1 Revenue Division, 11 Mandals, 0 ULBs, 244 GPs (ITDA / Agency)
  {
    slug: 'alluri-sitharama-raju',
    name: 'Alluri Sitharama Raju District',
    shortName: 'ASR (Paderu)',
    code: 'DIST 21 · 11M',
    state: 'Andhra Pradesh',
    hq: 'Paderu',
    center: { lat: 18.0833, lng: 82.6667 },
    defaultZoom: 9,
    accentColor: '#166534',
    summary:
      'Restructured 11-mandal tribal & hill district headquartered at Paderu (1 Revenue Division, 0 Municipalities, 244 GPs per G.O.Ms.No.19 dated 09 Mar 2026) with ITDA Paderu scheduled-area legal verification safeguards.',
    restructuringNote:
      'Effective 31 Dec 2025, 12 former mandals (Rampachodavaram, Devipatnam, Y. Ramavaram, Gurthedu, Addateegala, Gangavaram, Maredumilli, Rajavommangi, Yetapaka, Chinturu, Kunavaram, Vara Ramachandrapuram) moved to Polavaram District. Do NOT use the old 22-mandal structure or APSAC 2023 DSR counts.',
    specialGovernanceNote:
      'Scheduled Tribal / ITDA Paderu Agency Area — property listings require mandatory legal review (Scheduled Area transfer restrictions, forest/FRA status, assigned/government land status, road access). Paderu & Araku Valley are NOT notified municipalities — zero municipal wards fabricated.',
    baselineMetrics: {
      revenueVillages: 2140,
      revenueVillagesLabel: 'Portal baseline — reconcile post-31 Dec 2025 boundary vs Polavaram',
      gramPanchayats: 244,
      gramPanchayatsLabel: '244 GPs per G.O.Ms.No.19 (09 Mar 2026): 16 Rurban, 61 Gr-I, 112 Gr-II, 55 Gr-III',
      sourceNote: 'ASR portal, G.O.Ms.No.19 (09 Mar 2026) & ITDA Paderu.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.19 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://teluguhelper.com/wp-content/uploads/2026/03/Alluri-Sitarama-Raju-Re-categorisation-of-GPs-GO.pdf',
      totals: { rurban: 16, grade1: 61, grade2: 112, grade3: 55, total: 244 },
      mandalMatrix: [
        { mandal: 'Ananthagiri', rurban: 0, grade1: 4, grade2: 18, grade3: 2, total: 24 },
        { mandal: 'Araku Valley', rurban: 3, grade1: 7, grade2: 4, grade3: 0, total: 14 },
        { mandal: 'Chintapalle', rurban: 4, grade1: 13, grade2: 0, grade3: 0, total: 17 },
        { mandal: 'Dumbriguda', rurban: 1, grade1: 6, grade2: 11, grade3: 0, total: 18 },
        { mandal: 'G. Madugula', rurban: 3, grade1: 6, grade2: 8, grade3: 0, total: 17 },
        { mandal: 'Gudem Kotha Veedhi', rurban: 3, grade1: 9, grade2: 3, grade3: 1, total: 16 },
        { mandal: 'Hukumpeta', rurban: 0, grade1: 3, grade2: 13, grade3: 17, total: 33 },
        { mandal: 'Koyyuru', rurban: 0, grade1: 2, grade2: 16, grade3: 15, total: 33 },
        { mandal: 'Munchingiputtu', rurban: 0, grade1: 3, grade2: 17, grade3: 3, total: 23 },
        { mandal: 'Paderu', rurban: 1, grade1: 4, grade2: 8, grade3: 13, total: 26 },
        { mandal: 'Pedabayalu', rurban: 1, grade1: 4, grade2: 14, grade3: 4, total: 23 },
      ],
      note: 'Individual GP names queued for import from G.O.Ms.No.19 annexures; category totals match the official abstract (244 GPs).',
    },
    planningAuthorities: [
      {
        name: 'ITDA Paderu (Tribal Development Administration)',
        gazetteRef: 'Scheduled Area Reference Layer',
        url: 'https://itdapaderu.com/en/',
        note: 'Separate governance & tribal development layer — NOT a municipal or revenue boundary. Land transfers require legal review.',
      },
    ],
    historicalTransfers: [
      { record: 'Rampachodavaram, Devipatnam, Y. Ramavaram, Gurthedu, Addateegala, Gangavaram, Maredumilli, Rajavommangi', from: 'Former ASR District (22M)', to: 'Polavaram District (Rampachodavaram Div)', effectiveDate: '2025-12-31', gazetteRef: 'AP Gazette 2025-12-30.948' },
      { record: 'Yetapaka, Chinturu, Kunavaram, Vara Ramachandrapuram', from: 'Former ASR District (22M)', to: 'Polavaram District (Chinturu Div)', effectiveDate: '2025-12-31', gazetteRef: 'AP Gazette 2025-12-30.948' },
    ],
    officialSources: [
      { label: 'Alluri Sitharama Raju District Portal', url: 'https://allurisitharamaraju.ap.gov.in/' },
      { label: 'District History & 2025 Restructuring', url: 'https://allurisitharamaraju.ap.gov.in/history/' },
      { label: 'G.O.Ms.No.19 GP Re-categorisation (244 GPs)', url: 'https://teluguhelper.com/wp-content/uploads/2026/03/Alluri-Sitarama-Raju-Re-categorisation-of-GPs-GO.pdf' },
      { label: 'ITDA Paderu Portal', url: 'https://itdapaderu.com/en/' },
    ],
    reconciliationNotes: [
      '0 Statutory Municipalities / Nagar Panchayats reported — municipal ward fields are intentionally empty (never invented).',
      'Aliases preserved: Chintapalle / Chinthapalli; G. Madugula / G.Madugula; Gudem Kotha Veedhi / G.K. Veedhi; Munchingiputtu / Munchingi Puttu; Pedabayalu / Peda Bayalu.',
      'Portal 2,140 villages figure & APSAC 2023 DSR reflect pre-reorganisation counts — reconcile against post-31 Dec 2025 boundary.',
    ],
    divisions: [
      { slug: 'paderu-division', name: 'Paderu Revenue Division', mandalCount: 11 },
    ],
    mandals: [
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Ananthagiri', { status: 'IMPLEMENTED', note: '24 GPs per G.O.Ms.No.19; Scheduled Area legal check required.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Araku Valley', { status: 'IMPLEMENTED', note: '14 GPs (3 Rurban); tourism locality — NOT a municipality.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Chintapalle', { status: 'IMPLEMENTED', note: 'Alias: Chinthapalli. 17 GPs (4 Rurban); legal check required.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Dumbriguda', { status: 'IMPLEMENTED', note: '18 GPs (1 Rurban); legal check required.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'G. Madugula', { status: 'IMPLEMENTED', note: 'Alias: Ganagaraju Madugula. 17 GPs (3 Rurban).' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Gudem Kotha Veedhi', { status: 'IMPLEMENTED', note: 'Alias: G.K. Veedhi. 16 GPs (3 Rurban).' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Hukumpeta', { status: 'IMPLEMENTED', note: '33 GPs per G.O.Ms.No.19; legal check required.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Koyyuru', { status: 'IMPLEMENTED', note: '33 GPs per G.O.Ms.No.19; legal check required.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Munchingiputtu', { status: 'IMPLEMENTED', note: 'Alias: Munchingi Puttu. 23 GPs per G.O.Ms.No.19.' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Paderu', { status: 'IMPLEMENTED', note: 'District HQ (rural/agency — NOT a municipality). 26 GPs (1 Rurban).' }),
      mkMandal('alluri-sitharama-raju', 'paderu-division', 'Paderu Revenue Division', 'Pedabayalu', { status: 'IMPLEMENTED', note: 'Alias: Peda Bayalu. 23 GPs (1 Rurban).' }),
    ],
    ulbs: [],
  },

  // 22. ANAKAPALLI DISTRICT — 3 Revenue Divisions (incl. Adduroad Junction), 24 Mandals
  {
    slug: 'anakapalli',
    name: 'Anakapalli District',
    shortName: 'Anakapalli',
    code: 'DIST 22 · 24M',
    state: 'Andhra Pradesh',
    hq: 'Anakapalli',
    center: { lat: 17.68, lng: 83.02 },
    defaultZoom: 9,
    accentColor: '#C2410C',
    summary:
      '24-mandal Anakapalli District across Anakapalli (10), Narsipatnam (7), and Adduroad Junction (7, created per G.O.Ms.No.515) with Narsipatnam (40W) & Yelamanchili (32W) Municipalities.',
    restructuringNote:
      'G.O.Ms.No.515 (30 Dec 2025, effective 31 Dec 2025) created the 3rd Revenue Division — Adduroad Junction. Old 2-division / 25-mandal demography figures are superseded.',
    baselineMetrics: {
      revenueVillages: 753,
      revenueVillagesLabel: 'Older homepage village baseline (verify current RV)',
      gramPanchayats: 646,
      gramPanchayatsLabel: '2025 GP re-categorisation total (replaces older 661)',
      sourceNote: 'Anakapalli portal, G.O.Ms.No.515 & 2026 delimitation Gazettes.',
    },
    planningAuthorities: [
      {
        name: 'Visakhapatnam Metropolitan Region Development Authority (VMRDA)',
        gazetteRef: 'Gazette No. 522 (17 Aug 2026)',
        url: 'https://policyindex.ai/in/gazette/gazette-no-522-municipal-administration-urban-development-department-visakhapatnam-metropolitan-region-development-authority-vmrda-reorganisation-of-development-area-inclusion-of-ntkvhb',
        note: 'Spans multiple districts — NOT identical to Anakapalli District or GVMC limits.',
      },
    ],
    historicalTransfers: [
      { record: 'Adduroad Junction Revenue Division created (7 mandals)', from: 'Former 2-division layout', to: 'Adduroad Junction Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.515' },
    ],
    officialSources: [
      { label: 'Anakapalli District Portal', url: 'https://anakapalli.ap.gov.in/' },
      { label: 'Narsipatnam 40-Ward Gazette (Sep 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.524/pdf/' },
      { label: 'Yelamanchili 32-Ward Gazette (Oct 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_extraordinary.2026-10-14.867/pdf/' },
      { label: '2025 GP Re-categorisation GO', url: 'https://teluguhelper.com/wp-content/uploads/2026/03/Anakapalli-Re-categorisation-of-GPs-GO.pdf' },
    ],
    reconciliationNotes: [
      'Anakapalli town municipal status vs GVMC arrangement flagged NEEDS_REVIEW — not assumed independent without current notification.',
      'Industrial belts (Atchutapuram, Parawada) flagged for industrial compliance verification.',
    ],
    divisions: [
      { slug: 'anakapalli-division', name: 'Anakapalli Revenue Division', mandalCount: 10 },
      { slug: 'narsipatnam-division', name: 'Narsipatnam Revenue Division', mandalCount: 7 },
      { slug: 'adduroad-junction-division', name: 'Adduroad Junction Revenue Division', mandalCount: 7 },
    ],
    mandals: [
      mkMandal('anakapalli', 'anakapalli-division', 'Anakapalli Revenue Division', 'Anakapalli', { classification: 'urban_mixed', status: 'NEEDS_REVIEW', note: 'District HQ; verify current independent ULB vs GVMC status.' }),
      ...['Butchayyapeta', 'Kasimkota', 'Chodavaram', 'Devarapalli', 'K. Kotapadu', 'Munagapaka', 'Parawada', 'Sabbavaram', 'Cheedikada'].map((n) =>
        mkMandal('anakapalli', 'anakapalli-division', 'Anakapalli Revenue Division', n)
      ),
      ...['Madugula', 'Golugonda', 'Makavarapalem'].map((n) => mkMandal('anakapalli', 'narsipatnam-division', 'Narsipatnam Revenue Division', n)),
      mkMandal('anakapalli', 'narsipatnam-division', 'Narsipatnam Revenue Division', 'Narsipatnam', { classification: 'urban_mixed', ulbName: 'Narsipatnam Municipality', expectedWards: 40, status: 'IMPLEMENTED' }),
      ...['Nathavaram', 'Ravikamatham', 'Rolugunta'].map((n) => mkMandal('anakapalli', 'narsipatnam-division', 'Narsipatnam Revenue Division', n)),
      mkMandal('anakapalli', 'adduroad-junction-division', 'Adduroad Junction Revenue Division', 'Yelamanchili', { classification: 'urban_mixed', ulbName: 'Yelamanchili Municipality', expectedWards: 32, status: 'IMPLEMENTED', note: 'Alias: Elamanchili.' }),
      ...['Rambilli', 'Atchutapuram', 'Nakkapalli', 'Payakaraopeta', 'Kotauratla', 'S. Rayavaram'].map((n) =>
        mkMandal('anakapalli', 'adduroad-junction-division', 'Adduroad Junction Revenue Division', n, { status: 'IMPLEMENTED', note: 'Under Adduroad Junction Div per G.O.Ms.No.515.' })
      ),
    ],
    ulbs: [
      { id: 'akp-narsipatnam', name: 'Narsipatnam Municipality', category: 'municipality', divisionName: 'Narsipatnam', mandalName: 'Narsipatnam', expectedWards: 40, gazetteRef: 'AP Gazette Weekly 2026-09-14.524', status: 'IMPLEMENTED' },
      { id: 'akp-yelamanchili', name: 'Yelamanchili Municipality', category: 'municipality', divisionName: 'Adduroad Junction', mandalName: 'Yelamanchili', expectedWards: 32, gazetteRef: 'AP Gazette 2026-10-14.867', status: 'IMPLEMENTED' },
    ],
  },

  // 23. VISAKHAPATNAM DISTRICT — 2 Revenue Divisions, 11 Mandals, GVMC 120 Wards
  {
    slug: 'visakhapatnam',
    name: 'Visakhapatnam District',
    shortName: 'Visakhapatnam',
    code: 'DIST 23 · 11M',
    state: 'Andhra Pradesh',
    hq: 'Visakhapatnam',
    center: { lat: 17.6801, lng: 83.2016 },
    defaultZoom: 11,
    accentColor: '#0284C7',
    summary:
      '11-mandal Visakhapatnam District across Bheemunipatnam (5) and Visakhapatnam (6) Revenue Divisions, anchored by Greater Visakhapatnam Municipal Corporation (GVMC — 120 wards Gazette).',
    restructuringNote:
      'Post-2022 district has 11 mandals (do NOT import legacy 43/46-mandal or 925-GP figures). GVMC zones & 120 wards are strictly separate from revenue mandals and VMRDA boundaries.',
    baselineMetrics: {
      revenueVillages: 160,
      revenueVillagesLabel: 'Homepage: 160 (APSAC 2023 DSR: 156; LGD summary: 165)',
      gramPanchayats: 79,
      gramPanchayatsLabel: 'LGD-derived 2026 summary (4 rural blocks — verify vs DPO)',
      sourceNote: 'Visakhapatnam portal, APSAC DSR & GVMC 120-ward Gazette (14 Sep 2026).',
    },
    planningAuthorities: [
      {
        name: 'Visakhapatnam Metropolitan Region Development Authority (VMRDA)',
        gazetteRef: 'Gazette No. 522 (17 Aug 2026)',
        url: 'https://www.gvmc.gov.in/',
        note: 'Regional planning authority distinct from GVMC municipal limits and revenue district borders.',
      },
    ],
    officialSources: [
      { label: 'Visakhapatnam District Portal', url: 'https://visakhapatnam.ap.gov.in/' },
      { label: 'GVMC 120-Ward Final Gazette (Sep 2026)', url: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.555/' },
      { label: 'GVMC Official Website', url: 'https://www.gvmc.gov.in/' },
      { label: 'APSAC District Survey Report (PDF)', url: 'https://apsac.ap.gov.in/wp-content/uploads/2025/09/DSR-Reports/visakhapatnam.pdf' },
    ],
    reconciliationNotes: [
      'GVMC expanded from 98 to 120 wards per Roc. No. 00165/2026/TP Section/G1/G2 (14 Sep 2026); keep old 98-ward records historical only.',
      'Reconcile village totals (156 vs 160 vs 165) and verify current GVMC zone list (Bheemunipatnam, Madhurawada, Asilmetta, Suryabagh, Gnanapuram, Gajuwaka, Pendurthi).',
    ],
    divisions: [
      { slug: 'bheemunipatnam-division', name: 'Bheemunipatnam Revenue Division', mandalCount: 5 },
      { slug: 'visakhapatnam-division', name: 'Visakhapatnam Revenue Division', mandalCount: 6 },
    ],
    mandals: [
      mkMandal('visakhapatnam', 'bheemunipatnam-division', 'Bheemunipatnam Revenue Division', 'Anandapuram'),
      mkMandal('visakhapatnam', 'bheemunipatnam-division', 'Bheemunipatnam Revenue Division', 'Bheemunipatnam', { note: 'Alias: Bheemili.' }),
      mkMandal('visakhapatnam', 'bheemunipatnam-division', 'Bheemunipatnam Revenue Division', 'Visakhapatnam Rural', { status: 'IMPLEMENTED', note: 'Kept distinct from GVMC urban wards.' }),
      mkMandal('visakhapatnam', 'bheemunipatnam-division', 'Bheemunipatnam Revenue Division', 'Seethammadhara', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'bheemunipatnam-division', 'Bheemunipatnam Revenue Division', 'Padmanabham'),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Mulagada', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Maharanipeta', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Gopalapatnam', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Gajuwaka', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Pedagantyada', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
      mkMandal('visakhapatnam', 'visakhapatnam-division', 'Visakhapatnam Revenue Division', 'Pendurthi', { classification: 'urban_mixed', ulbName: 'GVMC', expectedWards: 120, status: 'IMPLEMENTED' }),
    ],
    ulbs: [
      { id: 'vsk-gvmc', name: 'Greater Visakhapatnam Municipal Corporation (GVMC)', category: 'municipal_corporation', divisionName: 'Visakhapatnam / Bheemunipatnam', mandalName: 'GVMC Urban Limits', expectedWards: 120, gazetteRef: 'Roc.No.00165/2026 (14 Sep 2026)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.555/', status: 'IMPLEMENTED', coords: { lat: 17.6801, lng: 83.2016 }, note: 'Expanded from 98 to 120 wards; textual boundary GIS import pending.' },
    ],
  },
];
