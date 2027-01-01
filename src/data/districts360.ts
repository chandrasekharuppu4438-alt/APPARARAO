import { DISTRICTS_BATCH_2 } from './districtsBatch2';
import { DISTRICTS_BATCH_3 } from './districtsBatch3';

export type DistrictEntityType = 'urban_mixed' | 'rural_mandal';

export type UlbCategory = 'municipal_corporation' | 'municipality' | 'nagar_panchayat';

export type DistrictVerificationStatus =
  | 'VERIFIED'
  | 'PENDING_VERIFICATION'
  | 'NEEDS_REVIEW'
  | 'IMPLEMENTED';

export interface DistrictMandalRecord {
  id: string;
  name: string;
  slug: string;
  divisionSlug: string;
  divisionName: string;
  classification: DistrictEntityType;
  linkedRoute?:
    | { type: 'vja360' }
    | { type: 'guntur360' }
    | { type: 'mtmc360' }
    | { type: 'regional360'; citySlug: string };
  ulbName?: string;
  expectedWards?: number | null;
  status: DistrictVerificationStatus;
  note?: string;
}

export interface DistrictUlbRecord {
  id: string;
  name: string;
  category: UlbCategory;
  divisionName: string;
  mandalName: string;
  expectedWards: number | null;
  lgdNote?: string;
  gazetteRef?: string;
  gazetteUrl?: string;
  status: DistrictVerificationStatus;
  linkedRoute?:
    | { type: 'vja360' }
    | { type: 'guntur360' }
    | { type: 'mtmc360' }
    | { type: 'regional360'; citySlug: string };
  coords?: { lat: number; lng: number };
  note?: string;
}

export interface DistrictDivisionRecord {
  slug: string;
  name: string;
  mandalCount: number;
}

export interface DistrictConfig {
  slug: string;
  name: string;
  shortName: string;
  code: string;
  state: string;
  hq: string;
  center: { lat: number; lng: number };
  defaultZoom: number;
  accentColor: string;
  summary: string;
  restructuringNote: string;
  baselineMetrics: {
    revenueVillages: number | null;
    revenueVillagesLabel: string;
    gramPanchayats: number | null;
    gramPanchayatsLabel: string;
    villageSecretariats?: number | null;
    sourceNote: string;
  };
  officialSources: Array<{ label: string; url: string }>;
  reconciliationNotes: string[];
  specialGovernanceNote?: string;
  planningAuthorities?: Array<{ name: string; gazetteRef: string; url: string; note: string }>;
  historicalTransfers?: Array<{
    record: string;
    from: string;
    to: string;
    effectiveDate: string;
    gazetteRef: string;
  }>;
  gpRecategorisation?: {
    orderRef: string;
    orderDate: string;
    sourceUrl: string;
    totals: { rurban: number; grade1: number; grade2: number; grade3: number; total: number };
    mandalMatrix?: Array<{
      mandal: string;
      rurban: number;
      grade1: number;
      grade2: number;
      grade3: number;
      total: number;
    }>;
    note?: string;
  };
  divisions: DistrictDivisionRecord[];
  mandals: DistrictMandalRecord[];
  ulbs: DistrictUlbRecord[];
}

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

const CORE_DISTRICTS_360: DistrictConfig[] = [
  // 1. GUNTUR DISTRICT — 2 Revenue Divisions, 18 Mandals
  {
    slug: 'guntur',
    name: 'Guntur District',
    shortName: 'Guntur Dist',
    code: 'DIST 01 · 18M',
    state: 'Andhra Pradesh',
    hq: 'Guntur',
    center: { lat: 16.3067, lng: 80.4365 },
    defaultZoom: 10,
    accentColor: '#D97706',
    summary:
      'Complete 18-mandal geographic coverage across Guntur (10) and Tenali (8) Revenue Divisions, uniting GMC (76W), MTMC (62W), Tenali (52W), Ponnur (40W), Kollipara GP (14 RV / 20 GP), and all rural mandals.',
    restructuringNote:
      'Current 2-division, 18-mandal statutory structure per Guntur District official directory.',
    baselineMetrics: {
      revenueVillages: null,
      revenueVillagesLabel: 'Verify via guntur.ap.gov.in',
      gramPanchayats: null,
      gramPanchayatsLabel: 'Verify via LGD portal',
      sourceNote: 'Per-mandal RV/GP counts are verified live inside linked hubs (e.g., Kollipara 14/20, Tadikonda 12/15, Prathipadu 10/16, Phirangipuram 14/17, Pedakakani 10/12, Medikonduru 13/14, Vatticherukuru 13/17).',
    },
    officialSources: [
      { label: 'Guntur District Villages', url: 'https://guntur.ap.gov.in/villages/' },
      { label: 'Guntur STD & PIN Codes', url: 'https://guntur.ap.gov.in/std-pin-codes/' },
      { label: 'Local Government Directory', url: 'https://lgdirectory.gov.in/' },
    ],
    reconciliationNotes: [
      'Guntur East & West contain GMC urban wards (76W Gazette); keep urban municipal wards strictly separate from rural Panchayat wards.',
      'Mangalagiri & Tadepalle include MTMC Core (62W) plus merged villages; rural boundary limits outside MTMC remain separate.',
      'APCRDA planning boundaries are distinct from revenue mandal & Gram Panchayat administrative boundaries.',
      'Kollipara (Tenali Rev. Div.) is a rural Gram Panchayat (LGD 200293) with 14 revenue villages & 20 GPs — NOT a municipality.',
    ],
    divisions: [
      { slug: 'guntur-division', name: 'Guntur Revenue Division', mandalCount: 10 },
      { slug: 'tenali-division', name: 'Tenali Revenue Division', mandalCount: 8 },
    ],
    mandals: [
      // Guntur Division (10)
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Guntur East', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'guntur360' },
        ulbName: 'Guntur Municipal Corporation',
        expectedWards: 76,
        status: 'VERIFIED',
        note: 'Core GMC urban zone (76W combined with Guntur West).',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Guntur West', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'guntur360' },
        ulbName: 'Guntur Municipal Corporation',
        expectedWards: 76,
        status: 'VERIFIED',
        note: 'Core GMC urban zone (76W combined with Guntur East).',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Medikonduru', {
        linkedRoute: { type: 'regional360', citySlug: 'medikonduru' },
        status: 'IMPLEMENTED',
        note: '13 RV, 14 GP linked.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Pedakakani', {
        linkedRoute: { type: 'regional360', citySlug: 'pedakakani' },
        status: 'IMPLEMENTED',
        note: '10 RV, 12 GP linked.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Pedanandipadu', {
        status: 'PENDING_VERIFICATION',
        note: 'Rural mandal inventory queued for LGD import.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Phirangipuram', {
        linkedRoute: { type: 'regional360', citySlug: 'phirangipuram' },
        status: 'IMPLEMENTED',
        note: '14 RV, 17 GP linked.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Prathipadu', {
        linkedRoute: { type: 'regional360', citySlug: 'prathipadu' },
        status: 'IMPLEMENTED',
        note: '10 RV, 16 GP linked.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Tadikonda', {
        linkedRoute: { type: 'regional360', citySlug: 'tadikonda' },
        status: 'IMPLEMENTED',
        note: '12 RV, 15 GP linked.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Thullur', {
        status: 'PENDING_VERIFICATION',
        note: 'Capital-region mandal; keep APCRDA boundary separate from GP limits.',
      }),
      mkMandal('guntur', 'guntur-division', 'Guntur Revenue Division', 'Vatticherukuru', {
        linkedRoute: { type: 'regional360', citySlug: 'vatticherukuru' },
        status: 'IMPLEMENTED',
        note: '13 RV, 17 GP linked; PIN 522212/522017 pending check.',
      }),
      // Tenali Division (8)
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Mangalagiri', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'mtmc360' },
        ulbName: 'Mangalagiri–Tadepalli Municipal Corporation',
        expectedWards: 62,
        status: 'VERIFIED',
        note: 'MTMC Core (62W combined with Tadepalle).',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Tadepalle', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'mtmc360' },
        ulbName: 'Mangalagiri–Tadepalli Municipal Corporation',
        expectedWards: 62,
        status: 'VERIFIED',
        note: 'MTMC Core (62W combined with Mangalagiri).',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Duggirala', {
        status: 'PENDING_VERIFICATION',
        note: 'Rural mandal queued for official LGD RV/GP import.',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Kollipara', {
        linkedRoute: { type: 'regional360', citySlug: 'kollipara' },
        status: 'IMPLEMENTED',
        note: '14 RV, 20 GP linked (LGD 200293, PIN 522304).',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Chebrolu', {
        status: 'PENDING_VERIFICATION',
        note: 'Rural mandal queued for official LGD RV/GP import.',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Kakumanu', {
        status: 'PENDING_VERIFICATION',
        note: 'Rural mandal queued for official LGD RV/GP import.',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Ponnur', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'ponnur' },
        ulbName: 'Ponnur Municipality',
        expectedWards: 40,
        status: 'VERIFIED',
        note: 'Official 40-ward Gazette (17 Oct 2026, G.653).',
      }),
      mkMandal('guntur', 'tenali-division', 'Tenali Revenue Division', 'Tenali', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'tenali' },
        ulbName: 'Tenali Municipality',
        expectedWards: 52,
        status: 'VERIFIED',
        note: 'Official 52-ward Gazette (19 Aug 2026, #428).',
      }),
    ],
    ulbs: [
      {
        id: 'gnt-ulb-gmc',
        name: 'Guntur Municipal Corporation (GMC)',
        category: 'municipal_corporation',
        divisionName: 'Guntur Revenue Division',
        mandalName: 'Guntur East / Guntur West',
        expectedWards: 76,
        gazetteRef: 'AP Gazette 15 Sep 2026 · Roc.No.997422/2026/G1',
        status: 'VERIFIED',
        linkedRoute: { type: 'guntur360' },
        coords: { lat: 16.3067, lng: 80.4365 },
      },
      {
        id: 'gnt-ulb-mtmc',
        name: 'Mangalagiri–Tadepalli Municipal Corporation (MTMC)',
        category: 'municipal_corporation',
        divisionName: 'Tenali Revenue Division',
        mandalName: 'Mangalagiri / Tadepalle',
        expectedWards: 62,
        gazetteRef: 'AP Gazette 17 Oct 2026 (final 62 wards)',
        status: 'VERIFIED',
        linkedRoute: { type: 'mtmc360' },
        coords: { lat: 16.4307, lng: 80.5681 },
      },
      {
        id: 'gnt-ulb-tenali',
        name: 'Tenali Municipality',
        category: 'municipality',
        divisionName: 'Tenali Revenue Division',
        mandalName: 'Tenali',
        expectedWards: 52,
        gazetteRef: 'AP Weekly Gazette 19 Aug 2026 (#428) · Roc.No.272/2026/G1',
        gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.428/',
        status: 'VERIFIED',
        linkedRoute: { type: 'regional360', citySlug: 'tenali' },
        coords: { lat: 16.239, lng: 80.645 },
      },
      {
        id: 'gnt-ulb-ponnur',
        name: 'Ponnur Municipality',
        category: 'municipality',
        divisionName: 'Tenali Revenue Division',
        mandalName: 'Ponnur',
        expectedWards: 40,
        gazetteRef: 'AP Gazette 17 Oct 2026 (G.653) · Roc.No.224/2026/G1',
        gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-17.653/',
        status: 'VERIFIED',
        linkedRoute: { type: 'regional360', citySlug: 'ponnur' },
        coords: { lat: 16.0684, lng: 80.5522 },
      },
    ],
  },

  // 2. BAPATLA DISTRICT — 25 Mandals (baseline), 3 Verified Municipalities (124 Wards)
  {
    slug: 'bapatla',
    name: 'Bapatla District',
    shortName: 'Bapatla Dist',
    code: 'DIST 02 · 25M',
    state: 'Andhra Pradesh',
    hq: 'Bapatla',
    center: { lat: 15.9044, lng: 80.4675 },
    defaultZoom: 10,
    accentColor: '#0891B2',
    summary:
      'Complete 25-mandal baseline across Bapatla (12) and Chirala (13) division groupings, anchored by 3 confirmed municipalities (124 Gazette wards: Bapatla 44, Chirala 44, Repalle 36) plus Martur, Parchur & Inkollu GP hubs.',
    restructuringNote:
      'IMPORTANT: G.O.Ms.No.523 (30 Dec 2025) moved Addanki-belt mandals (Addanki, Ballikurava, Janakavarampanguluru, Korisapadu, Santhamaguluru) into Prakasam District. All 25 baseline mandals remain tracked here with explicit reconciliation flags pending final LGD sync.',
    baselineMetrics: {
      revenueVillages: 278,
      revenueVillagesLabel: '278 baseline',
      gramPanchayats: 461,
      gramPanchayatsLabel: '461 baseline',
      villageSecretariats: 443,
      sourceNote: 'Per bapatla.ap.gov.in baseline directory; reconcile after Dec 2025 restructuring.',
    },
    officialSources: [
      { label: 'Bapatla District Portal', url: 'https://bapatla.ap.gov.in/' },
      { label: 'Bapatla Mandals / Tehsils', url: 'https://bapatla.ap.gov.in/tehsil/' },
      { label: 'Bapatla Village Panchayats', url: 'https://bapatla.ap.gov.in/village-panchayats/' },
      { label: 'Bapatla Municipalities', url: 'https://bapatla.ap.gov.in/public-utility-category/municipality/' },
    ],
    reconciliationNotes: [
      'Combined verified municipal baseline: 3 municipalities = 124 Gazette wards (Bapatla 44W, Chirala 44W, Repalle 36W).',
      'Addanki, Ballikurava, Janakavarampanguluru, Korisapadu & Santhamaguluru appear on older Bapatla portal lists but align with Prakasam (Addanki Revenue Division) under G.O.Ms.No.523 (30 Dec 2025). Marked NEEDS_REVIEW.',
      'Bapatla Municipality LGD 251760 is a secondary listing pending live LGD confirmation; old 34-ward arrangement is superseded by 44-ward Oct 2026 Gazette.',
    ],
    divisions: [
      { slug: 'bapatla-division', name: 'Bapatla Revenue-Division Group', mandalCount: 12 },
      { slug: 'chirala-division', name: 'Chirala Revenue-Division Group', mandalCount: 13 },
    ],
    mandals: [
      ...['Tsundur', 'Amruthalur', 'Vemuru', 'Kollur', 'Bhattiprolu', 'Cherukupalle', 'Nizampatnam', 'Nagaram', 'Pittalavanipalem', 'Karlapalem'].map((n) =>
        mkMandal('bapatla', 'bapatla-division', 'Bapatla Revenue-Division Group', n, { status: 'PENDING_VERIFICATION' })
      ),
      mkMandal('bapatla', 'bapatla-division', 'Bapatla Revenue-Division Group', 'Repalle', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'repalle' },
        ulbName: 'Repalle Municipality',
        expectedWards: 36,
        status: 'VERIFIED',
        note: 'Official 36-ward Gazette (22 Aug 2026, #451).',
      }),
      mkMandal('bapatla', 'bapatla-division', 'Bapatla Revenue-Division Group', 'Bapatla', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'bapatla' },
        ulbName: 'Bapatla Municipality',
        expectedWards: 44,
        status: 'VERIFIED',
        note: 'Official 44-ward Gazette (21 Oct 2026, G.671); LGD 251760 pending check.',
      }),
      // Chirala Group (13)
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Chinaganjam', { status: 'PENDING_VERIFICATION' }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Inkollu', {
        linkedRoute: { type: 'regional360', citySlug: 'inkollu' },
        status: 'IMPLEMENTED',
        note: '9 RV, 13 GP linked (PIN 523167).',
      }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Karamchedu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Martur', {
        linkedRoute: { type: 'regional360', citySlug: 'martur' },
        status: 'IMPLEMENTED',
        note: 'Gram Panchayat & NH-16 hub linked (PIN 523301).',
      }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Parchur', {
        linkedRoute: { type: 'regional360', citySlug: 'parchur' },
        status: 'IMPLEMENTED',
        note: 'Gram Panchayat hub linked (PIN 523169).',
      }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Yeddanapudi', { status: 'PENDING_VERIFICATION' }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Chirala', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'chirala' },
        ulbName: 'Chirala Municipality',
        expectedWards: 44,
        status: 'VERIFIED',
        note: 'Official 44-ward Gazette (14 Sep 2026, G.527).',
      }),
      mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', 'Vetapalem', { status: 'PENDING_VERIFICATION' }),
      ...['Addanki', 'Ballikurava', 'Janakavarampanguluru', 'Korisapadu', 'Santhamaguluru'].map((n) =>
        mkMandal('bapatla', 'chirala-division', 'Chirala Revenue-Division Group', n, {
          status: 'NEEDS_REVIEW',
          note: 'Reconcile vs Prakasam District (Addanki Rev. Div.) per G.O.Ms.No.523 (30 Dec 2025).',
        })
      ),
    ],
    ulbs: [
      {
        id: 'bpt-ulb-bapatla',
        name: 'Bapatla Municipality',
        category: 'municipality',
        divisionName: 'Bapatla Revenue-Division Group',
        mandalName: 'Bapatla',
        expectedWards: 44,
        lgdNote: 'Secondary listing: 251760 (pending live check)',
        gazetteRef: 'AP Weekly Gazette 21 Oct 2026 (G.671) · Roc.No.656/2026/G1',
        gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.671/',
        status: 'VERIFIED',
        linkedRoute: { type: 'regional360', citySlug: 'bapatla' },
        coords: { lat: 15.9044, lng: 80.4675 },
      },
      {
        id: 'bpt-ulb-chirala',
        name: 'Chirala Municipality',
        category: 'municipality',
        divisionName: 'Chirala Revenue-Division Group',
        mandalName: 'Chirala',
        expectedWards: 44,
        gazetteRef: 'AP Gazette 14 Sep 2026 (G.527) · Roc.No.1825/2026/G1',
        gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.527/',
        status: 'VERIFIED',
        linkedRoute: { type: 'regional360', citySlug: 'chirala' },
        coords: { lat: 15.8246, lng: 80.3521 },
      },
      {
        id: 'bpt-ulb-repalle',
        name: 'Repalle Municipality',
        category: 'municipality',
        divisionName: 'Bapatla Revenue-Division Group',
        mandalName: 'Repalle',
        expectedWards: 36,
        gazetteRef: 'AP Weekly Gazette 22 Aug 2026 (#451) · Roc.No.458/2026/G1',
        gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-22.451/',
        status: 'VERIFIED',
        linkedRoute: { type: 'regional360', citySlug: 'repalle' },
        coords: { lat: 16.0192, lng: 80.8314 },
      },
    ],
  },

  // 3. PALNADU DISTRICT — 3 Revenue Divisions, 28 Mandals, 8 ULBs (295 Wards)
  {
    slug: 'palnadu',
    name: 'Palnadu District',
    shortName: 'Palnadu Dist',
    code: 'DIST 03 · 28M',
    state: 'Andhra Pradesh',
    hq: 'Narasaraopet',
    center: { lat: 16.2364, lng: 80.0547 },
    defaultZoom: 9,
    accentColor: '#7C3AED',
    summary:
      'Complete 28-mandal geographic coverage across Narasaraopet (9), Sattenapalli (9), and Gurazala (10) Revenue Divisions — anchored by all 8 verified ULBs (295 Gazette wards: 6 Municipalities + 2 Nagar Panchayats) and Amaravathi rural GP hub.',
    restructuringNote:
      'Active 3-division, 28-mandal hierarchy per current palnadu.ap.gov.in directory.',
    baselineMetrics: {
      revenueVillages: 370,
      revenueVillagesLabel: '370 baseline (DSR)',
      gramPanchayats: null,
      gramPanchayatsLabel: 'Verify via LGD portal',
      sourceNote: 'Do not substitute an estimated GP count until reconciled against LGD.',
    },
    officialSources: [
      { label: 'Palnadu District Tehsils', url: 'https://palnadu.ap.gov.in/tehsil/' },
      { label: 'Palnadu Subdivisions & Blocks', url: 'https://palnadu.ap.gov.in/subdivision-blocks/' },
      { label: 'Palnadu Village Panchayats', url: 'https://palnadu.ap.gov.in/village-panchayats/' },
    ],
    reconciliationNotes: [
      'Combined ULB ward baseline: 8 ULBs = 295 official wards (Narasaraopet 48, Chilakaluripet 48, Sattenapalli 36, Vinukonda 36, Macherla 36, Piduguralla 40, Gurazala NP 23, Dachepalli NP 28).',
      'Rural Amaravathi Mandal (Sattenapalli Rev. Div., 17 RV / 20 GP) is kept strictly distinct from the APCRDA capital-region urban area.',
      'Gurazala & Dachepalli are Nagar Panchayats (not full Municipalities) and their urban wards remain separate from surrounding rural mandal villages.',
    ],
    divisions: [
      { slug: 'narasaraopet-division', name: 'Narasaraopet Revenue Division', mandalCount: 9 },
      { slug: 'sattenapalli-division', name: 'Sattenapalli Revenue Division', mandalCount: 9 },
      { slug: 'gurazala-division', name: 'Gurazala Revenue Division', mandalCount: 10 },
    ],
    mandals: [
      // Narasaraopet (9)
      mkMandal('palnadu', 'narasaraopet-division', 'Narasaraopet Revenue Division', 'Chilakaluripet', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'chilakaluripet' },
        ulbName: 'Chilakaluripet Municipality',
        expectedWards: 48,
        status: 'VERIFIED',
      }),
      ...['Edlapadu', 'Ipur', 'Nadendla', 'Nuzendla', 'Rompicherla', 'Savalyapuram'].map((n) =>
        mkMandal('palnadu', 'narasaraopet-division', 'Narasaraopet Revenue Division', n, { status: 'PENDING_VERIFICATION' })
      ),
      mkMandal('palnadu', 'narasaraopet-division', 'Narasaraopet Revenue Division', 'Narasaraopet', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'narasaraopet' },
        ulbName: 'Narasaraopet Municipality',
        expectedWards: 48,
        status: 'VERIFIED',
      }),
      mkMandal('palnadu', 'narasaraopet-division', 'Narasaraopet Revenue Division', 'Vinukonda', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'vinukonda' },
        ulbName: 'Vinukonda Municipality',
        expectedWards: 36,
        status: 'VERIFIED',
      }),
      // Sattenapalli (9)
      mkMandal('palnadu', 'sattenapalli-division', 'Sattenapalli Revenue Division', 'Amaravathi', {
        linkedRoute: { type: 'regional360', citySlug: 'amaravathi' },
        status: 'IMPLEMENTED',
        note: '17 RV, 20 GP linked (rural Palnadu mandal, distinct from APCRDA core).',
      }),
      ...['Atchampet', 'Bellamkonda', 'Krosuru', 'Muppalla', 'Nekarikallu', 'Pedakurapadu', 'Rajupalem'].map((n) =>
        mkMandal('palnadu', 'sattenapalli-division', 'Sattenapalli Revenue Division', n, { status: 'PENDING_VERIFICATION' })
      ),
      mkMandal('palnadu', 'sattenapalli-division', 'Sattenapalli Revenue Division', 'Sattenapalli', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'sattenapalle' },
        ulbName: 'Sattenapalle Municipality',
        expectedWards: 36,
        status: 'VERIFIED',
      }),
      // Gurazala (10)
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Bollapalli', { status: 'PENDING_VERIFICATION' }),
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Dachepalli', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'dachepalli' },
        ulbName: 'Dachepalli Nagar Panchayat',
        expectedWards: 28,
        status: 'VERIFIED',
      }),
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Durgi', { status: 'PENDING_VERIFICATION' }),
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Gurazala', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'gurazala' },
        ulbName: 'Gurazala Nagar Panchayat',
        expectedWards: 23,
        status: 'VERIFIED',
      }),
      ...['Karempudi', 'Machavaram', 'Rentachintala', 'Veldurthi'].map((n) =>
        mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', n, { status: 'PENDING_VERIFICATION' })
      ),
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Macherla', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'macherla' },
        ulbName: 'Macherla Municipality',
        expectedWards: 36,
        status: 'VERIFIED',
      }),
      mkMandal('palnadu', 'gurazala-division', 'Gurazala Revenue Division', 'Piduguralla', {
        classification: 'urban_mixed',
        linkedRoute: { type: 'regional360', citySlug: 'piduguralla' },
        ulbName: 'Piduguralla Municipality',
        expectedWards: 40,
        status: 'VERIFIED',
      }),
    ],
    ulbs: [
      { id: 'pln-nrt', name: 'Narasaraopet Municipality', category: 'municipality', divisionName: 'Narasaraopet', mandalName: 'Narasaraopet', expectedWards: 48, gazetteRef: 'AP Gazette 21 Oct 2026 (G.669)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.669/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'narasaraopet' }, coords: { lat: 16.2364, lng: 80.0547 } },
      { id: 'pln-cpt', name: 'Chilakaluripet Municipality', category: 'municipality', divisionName: 'Narasaraopet', mandalName: 'Chilakaluripet', expectedWards: 48, gazetteRef: 'AP Gazette 17 Sep 2026 (#564)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-17.564/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'chilakaluripet' }, coords: { lat: 16.0892, lng: 80.1672 } },
      { id: 'pln-stp', name: 'Sattenapalle Municipality', category: 'municipality', divisionName: 'Sattenapalli', mandalName: 'Sattenapalli', expectedWards: 36, gazetteRef: 'AP Gazette 14 Sep 2026 (G.545)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.545/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'sattenapalle' }, coords: { lat: 16.3962, lng: 80.1497 } },
      { id: 'pln-vnk', name: 'Vinukonda Municipality', category: 'municipality', divisionName: 'Narasaraopet', mandalName: 'Vinukonda', expectedWards: 36, gazetteRef: 'AP Gazette 15 Sep 2026 (G.563)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-15.563/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'vinukonda' }, coords: { lat: 16.05, lng: 79.75 } },
      { id: 'pln-mcl', name: 'Macherla Municipality', category: 'municipality', divisionName: 'Gurazala', mandalName: 'Macherla', expectedWards: 36, gazetteRef: 'AP Gazette 15 Sep 2026 (G.557)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-15.557/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'macherla' }, coords: { lat: 16.48, lng: 79.43 } },
      { id: 'pln-pdg', name: 'Piduguralla Municipality', category: 'municipality', divisionName: 'Gurazala', mandalName: 'Piduguralla', expectedWards: 40, gazetteRef: 'AP Gazette 20 Aug 2026 (G.435)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.435/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'piduguralla' }, coords: { lat: 16.4804, lng: 79.8892 } },
      { id: 'pln-grz', name: 'Gurazala Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Gurazala', mandalName: 'Gurazala', expectedWards: 23, gazetteRef: 'AP Weekly Gazette 22 Aug 2026 (G.447)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-22.447/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'gurazala' }, coords: { lat: 16.58, lng: 79.57 } },
      { id: 'pln-dcp', name: 'Dachepalli Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Gurazala', mandalName: 'Dachepalli', expectedWards: 28, gazetteRef: 'AP Weekly Gazette 22 Aug 2026 (G.446)', gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-22.446/', status: 'VERIFIED', linkedRoute: { type: 'regional360', citySlug: 'dachepalli' }, coords: { lat: 16.6, lng: 79.7333 } },
    ],
  },

  // 4. PRAKASAM DISTRICT — 3 Current Revenue Divisions, 28 Mandals (per G.O.Ms.No.523, 30 Dec 2025)
  {
    slug: 'prakasam',
    name: 'Prakasam District',
    shortName: 'Prakasam Dist',
    code: 'DIST 04 · 28M',
    state: 'Andhra Pradesh',
    hq: 'Ongole',
    center: { lat: 15.5036, lng: 80.0445 },
    defaultZoom: 9,
    accentColor: '#059669',
    summary:
      'Post-reorganization 28-mandal Prakasam District across Ongole (11), Addanki (10), and Kandukuru (7) Revenue Divisions per G.O.Ms.No.523 (30 Dec 2025, effective 31 Dec 2025).',
    restructuringNote:
      'Uses G.O.Ms.No.523 (Revenue Dept, 30 Dec 2025) boundaries — excludes the 21 mandals moved to Markapuram District (G.O.Ms.No.524). Older district profile figures (734 GPs / 750 inhabited RV) remain flagged separately from G.O.Ms.No.38.',
    baselineMetrics: {
      revenueVillages: null,
      revenueVillagesLabel: 'Verify post-Dec 2025 LGD (older profile cites 750 inhabited RV)',
      gramPanchayats: 518,
      gramPanchayatsLabel: '518 per G.O.Ms.No.38 (27 listed mandal entries) vs 734 portal profile',
      sourceNote: 'G.O.Ms.No.523 (30 Dec 2025), G.O.Ms.No.38 (9 Mar 2026) & Oct 2026 SEC schedule.',
    },
    gpRecategorisation: {
      orderRef: 'G.O.Ms.No.38 (PR&RD Dept)',
      orderDate: '2026-03-09',
      sourceUrl: 'https://teluguhelper.com/wp-content/uploads/2026/03/Prakasam-Re-categorisation-of-GPs-GO.pdf',
      totals: { rurban: 7, grade1: 129, grade2: 133, grade3: 249, total: 518 },
      note: 'Lists 518 GPs across 27 mandal entries — conflicts with 734 GPs / 750 inhabited RV on legacy district profile. Individual GP names remain pending official annexure import (not fabricated).',
    },
    historicalTransfers: [
      { record: '21 Western Mandals (Markapur, Kanigiri, Yerragondapalem, Giddalur, etc.)', from: 'Prakasam District', to: 'Markapuram District', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.524' },
      { record: 'Kandukuru, Lingasamudram, Gudluru, Ulavapadu, Voletivaripalem (5 mandals)', from: 'SPSR Nellore District', to: 'Prakasam (Kandukuru Rev. Div.)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.523' },
      { record: 'Addanki, Ballikurava, Janakavaram Panguluru, Korisapadu, Santhamaguluru (5 mandals)', from: 'Bapatla District', to: 'Prakasam (Addanki Rev. Div.)', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.523' },
      { record: 'Marripudi & Ponnaluru Mandals', from: 'Legacy Prakasam Division', to: 'Kandukuru Revenue Division', effectiveDate: '2025-12-31', gazetteRef: 'G.O.Ms.No.523' },
    ],
    officialSources: [
      { label: 'Prakasam District Portal', url: 'https://prakasam.ap.gov.in/' },
      { label: 'Prakasam Subdivisions & Blocks', url: 'https://prakasam.ap.gov.in/subdivision-blocks/' },
      { label: 'Prakasam Village Panchayats', url: 'https://prakasam.ap.gov.in/village-panchayats/' },
      { label: 'G.O.Ms.No.523 Gazette (30 Dec 2025)', url: 'https://cdn.s3waas.gov.in/s3f3f27a324736617f20abbf2ffd806f6d/uploads/2025/12/17671742261067.pdf' },
      { label: 'G.O.Ms.No.38 GP Re-categorisation (9 Mar 2026)', url: 'https://teluguhelper.com/wp-content/uploads/2026/03/Prakasam-Re-categorisation-of-GPs-GO.pdf' },
    ],
    reconciliationNotes: [
      'Ongole MC ward conflict flagged NEEDS_REVIEW: legacy baseline lists 50 divisions/wards while Oct 2026 schedule reports 150 wards across 4 areas (implying 62W after subtracting Addanki 32 + Chimakurthy 28 + Darsi 28 = 88W). Kept at 50W until final Ongole MC Gazette PDF is imported.',
      'Addanki (32W in Oct 2026 schedule), Chimakurthy (28W), and Darsi (28W) are flagged NEEDS_REVIEW pending final statutory grade / Gazette PDF verification.',
      'Kandukuru Municipality (40W DRAFT proposal) is excluded from Oct 2026 polling and tracked with expectedWards: null as NEEDS_REVIEW — never promote draft to final without Gazette.',
      'G.O.Ms.No.38 totals 518 GPs across 27 listed mandal entries vs 734 GPs / 750 inhabited RV on district profile; reconcile missing mandal entry against PR&RD annexure.',
      'Kandukuru, Gudluru, Ulavapadu, Voletivaripalem & Lingasamudram are now inside Prakasam (Kandukuru Rev. Div.), NOT SPSR Nellore.',
    ],
    divisions: [
      { slug: 'ongole-division', name: 'Ongole Revenue Division', mandalCount: 11 },
      { slug: 'addanki-division', name: 'Addanki Revenue Division', mandalCount: 10 },
      { slug: 'kandukuru-division', name: 'Kandukuru Revenue Division', mandalCount: 7 },
    ],
    mandals: [
      // Ongole (11)
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Chimakurthi', { classification: 'urban_mixed', ulbName: 'Chimakurthy Nagar Panchayat', expectedWards: 28, status: 'NEEDS_REVIEW', note: '28W in Oct 2026 schedule; verify final Gazette PDF.' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Kothapatnam', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Maddipadu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Naguluppalapadu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Ongole Urban', { classification: 'urban_mixed', ulbName: 'Ongole Municipal Corporation', expectedWards: 50, status: 'NEEDS_REVIEW', note: '50W legacy baseline vs implied 62W in Oct 2026 150W schedule across 4 areas — verify final Gazette.' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Tanguturu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Santhanuthalapadu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Kondapi', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Ongole Rural', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Singarayakonda', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'ongole-division', 'Ongole Revenue Division', 'Zarugumalli', { status: 'PENDING_VERIFICATION' }),
      // Addanki (10)
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Darsi', { classification: 'urban_mixed', ulbName: 'Darsi Nagar Panchayat', expectedWards: 28, status: 'NEEDS_REVIEW', note: '28W in Oct 2026 schedule; verify final Gazette PDF.' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Donakonda', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Thallur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Mundlamuru', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Santhamaguluru', { status: 'PENDING_VERIFICATION', note: 'Transferred from Bapatla per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Kurichedu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Ballikurava', { status: 'PENDING_VERIFICATION', note: 'Transferred from Bapatla per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Addanki', { classification: 'urban_mixed', ulbName: 'Addanki Municipality / NP', expectedWards: 32, status: 'NEEDS_REVIEW', note: '32W in Oct 2026 schedule; verify final NP → Grade-2 Municipality Gazette.' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Janakavarampanguluru', { status: 'PENDING_VERIFICATION', note: 'Transferred from Bapatla per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'addanki-division', 'Addanki Revenue Division', 'Korisapadu', { status: 'PENDING_VERIFICATION', note: 'Transferred from Bapatla per G.O.Ms.No.523.' }),
      // Kandukuru (7)
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Marripudi', { status: 'PENDING_VERIFICATION', note: 'Assigned to Kandukuru Rev. Div. per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Kandukuru', { classification: 'urban_mixed', ulbName: 'Kandukuru Municipality (Draft 40W)', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Transferred from SPSR Nellore per G.O.Ms.No.523. 40W proposal is DRAFT and excluded from Oct 2026 polling.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Gudluru', { status: 'PENDING_VERIFICATION', note: 'Transferred from SPSR Nellore per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Ulavapadu', { status: 'PENDING_VERIFICATION', note: 'Transferred from SPSR Nellore per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Ponnaluru', { status: 'PENDING_VERIFICATION', note: 'Assigned to Kandukuru Rev. Div. per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Voletivaripalem', { status: 'PENDING_VERIFICATION', note: 'Transferred from SPSR Nellore per G.O.Ms.No.523.' }),
      mkMandal('prakasam', 'kandukuru-division', 'Kandukuru Revenue Division', 'Lingasamudram', { status: 'PENDING_VERIFICATION', note: 'Transferred from SPSR Nellore per G.O.Ms.No.523.' }),
    ],
    ulbs: [
      { id: 'prk-ongole', name: 'Ongole Municipal Corporation', category: 'municipal_corporation', divisionName: 'Ongole', mandalName: 'Ongole Urban', expectedWards: 50, status: 'NEEDS_REVIEW', coords: { lat: 15.5036, lng: 80.0445 }, note: '50W legacy baseline vs implied 62W in Oct 2026 schedule (150W across 4 areas minus 88W); do not overwrite until final Ongole MC Gazette PDF is verified.' },
      { id: 'prk-chimakurthy', name: 'Chimakurthy Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Ongole', mandalName: 'Chimakurthi', expectedWards: 28, status: 'NEEDS_REVIEW', note: '28W in Oct 2026 schedule; verify official Gazette.' },
      { id: 'prk-darsi', name: 'Darsi Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Addanki', mandalName: 'Darsi', expectedWards: 28, status: 'NEEDS_REVIEW', note: '28W in Oct 2026 schedule; verify official Gazette.' },
      { id: 'prk-addanki', name: 'Addanki Urban Local Body (NP / Grade-2 Municipality)', category: 'municipality', divisionName: 'Addanki', mandalName: 'Addanki', expectedWards: 32, status: 'NEEDS_REVIEW', coords: { lat: 15.8167, lng: 79.9833 }, note: '32W in Oct 2026 schedule; confirm final statutory grade via CDMA/MA&UD.' },
      { id: 'prk-kandukuru', name: 'Kandukuru Municipality (Draft 40W Proposal)', category: 'municipality', divisionName: 'Kandukuru', mandalName: 'Kandukuru', expectedWards: null, status: 'NEEDS_REVIEW', coords: { lat: 15.2155, lng: 79.9042 }, note: 'DRAFT 40-ward proposal excluded from Oct 2026 polling. Left null pending final statutory notification.' },
    ],
  },

  // 5. SPSR NELLORE DISTRICT — 4 Current Revenue Divisions, 36 Mandals
  {
    slug: 'spsr-nellore',
    name: 'SPSR Nellore District',
    shortName: 'Nellore Dist',
    code: 'DIST 05 · 36M',
    state: 'Andhra Pradesh',
    hq: 'Nellore',
    center: { lat: 14.4431, lng: 79.9861 },
    defaultZoom: 9,
    accentColor: '#0284C7',
    summary:
      'Complete 36-mandal current SPSR Nellore hierarchy across Nellore (12), Atmakur (9), Kavali (12), and Gudur (3) Revenue Divisions — anchored by Nellore Municipal Corporation (72W) and 722 Gram Panchayat baseline.',
    restructuringNote:
      'STRICT EXCLUSION: The 5 former Kandukuru-side mandals (Kandukuru, Lingasamudram, Gudluru, Ulavapadu, Voletivaripalem) transferred to Prakasam District are excluded from SPSR Nellore.',
    baselineMetrics: {
      revenueVillages: null,
      revenueVillagesLabel: 'Verify via spsnellore.ap.gov.in',
      gramPanchayats: 722,
      gramPanchayatsLabel: '722 baseline',
      sourceNote: 'Per current spsnellore.ap.gov.in mandal/GP baseline (reconcile older 38-mandal pages).',
    },
    officialSources: [
      { label: 'SPSR Nellore District Portal', url: 'https://spsnellore.ap.gov.in/' },
      { label: 'SPSR Nellore Mandals', url: 'https://spsnellore.ap.gov.in/mandals/' },
      { label: 'SPSR Nellore Revenue Divisions', url: 'https://spsnellore.ap.gov.in/revenue-divisions/' },
      { label: 'SPSR Nellore Gram Panchayats', url: 'https://spsnellore.ap.gov.in/grama-panchayats/' },
      { label: 'IGOD Sub-districts (6276)', url: 'https://igod.gov.in/district/6276/sub_districts' },
    ],
    reconciliationNotes: [
      'Former Kandukuru-side mandals (Kandukuru, Lingasamudram, Gudluru, Ulavapadu, Voletivaripalem) are tracked under Prakasam District ONLY.',
      'Historically listed Sullurpeta & Naidupeta municipalities must be verified against current Tirupati vs SPSR Nellore district boundaries before activation.',
      'Nellore MC expanded to 72 wards; Kavali, Atmakur, Gudur, Allur NP & Buchireddypalem exact latest Gazette ward counts flagged PENDING_VERIFICATION.',
    ],
    divisions: [
      { slug: 'nellore-division', name: 'Nellore Revenue Division', mandalCount: 12 },
      { slug: 'atmakur-division', name: 'Atmakur Revenue Division', mandalCount: 9 },
      { slug: 'kavali-division', name: 'Kavali Revenue Division', mandalCount: 12 },
      { slug: 'gudur-division', name: 'Gudur Revenue Division', mandalCount: 3 },
    ],
    mandals: [
      // Nellore (12)
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Nellore Urban', { classification: 'urban_mixed', ulbName: 'Nellore Municipal Corporation', expectedWards: 72, status: 'IMPLEMENTED', note: '72-ward expanded Municipal Corporation.' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Nellore Rural', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Indukurpet', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Thotapalli Gudur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Muthukur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Venkatachalam', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Podalakur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Rapur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Kovur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Buchireddypalem', { classification: 'urban_mixed', ulbName: 'Buchireddypalem Municipality / NP', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Confirm current Gazette ULB grade & ward count.' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Manubolu', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'nellore-division', 'Nellore Revenue Division', 'Sydapuram', { status: 'PENDING_VERIFICATION' }),
      // Atmakur (9)
      mkMandal('spsr-nellore', 'atmakur-division', 'Atmakur Revenue Division', 'Atmakur', { classification: 'urban_mixed', ulbName: 'Atmakur Municipality', expectedWards: null, status: 'PENDING_VERIFICATION' }),
      ...['Kaluvoya', 'Chejerla', 'Ananthasagaram', 'Anumasamudrampeta', 'Sangam', 'Seetharamapuram', 'Udayagiri', 'Marripadu'].map((n) =>
        mkMandal('spsr-nellore', 'atmakur-division', 'Atmakur Revenue Division', n, { status: 'PENDING_VERIFICATION' })
      ),
      // Kavali (12)
      mkMandal('spsr-nellore', 'kavali-division', 'Kavali Revenue Division', 'Kavali', { classification: 'urban_mixed', ulbName: 'Kavali Municipality', expectedWards: null, status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'kavali-division', 'Kavali Revenue Division', 'Allur', { classification: 'urban_mixed', ulbName: 'Allur Nagar Panchayat', expectedWards: null, status: 'NEEDS_REVIEW', note: 'Confirm current notification status.' }),
      ...['Kodavalur', 'Vidavalur', 'Vinjamur', 'Dagadarthi', 'Bogole', 'Jaladanki', 'Duttalur', 'Varikuntapadu', 'Kondapuram', 'Kaligiri'].map((n) =>
        mkMandal('spsr-nellore', 'kavali-division', 'Kavali Revenue Division', n, { status: 'PENDING_VERIFICATION' })
      ),
      // Gudur (3)
      mkMandal('spsr-nellore', 'gudur-division', 'Gudur Revenue Division', 'Gudur', { classification: 'urban_mixed', ulbName: 'Gudur Municipality', expectedWards: null, status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'gudur-division', 'Gudur Revenue Division', 'Chillakur', { status: 'PENDING_VERIFICATION' }),
      mkMandal('spsr-nellore', 'gudur-division', 'Gudur Revenue Division', 'Kota', { status: 'PENDING_VERIFICATION' }),
    ],
    ulbs: [
      { id: 'nlr-mc', name: 'Nellore Municipal Corporation', category: 'municipal_corporation', divisionName: 'Nellore', mandalName: 'Nellore Urban', expectedWards: 72, status: 'IMPLEMENTED', coords: { lat: 14.4431, lng: 79.9861 }, note: 'Verify latest delimitation Gazette PDF.' },
      { id: 'nlr-kavali', name: 'Kavali Municipality', category: 'municipality', divisionName: 'Kavali', mandalName: 'Kavali', expectedWards: null, status: 'PENDING_VERIFICATION', coords: { lat: 14.913, lng: 79.9929 } },
      { id: 'nlr-atmakur', name: 'Atmakur Municipality', category: 'municipality', divisionName: 'Atmakur', mandalName: 'Atmakur', expectedWards: null, status: 'PENDING_VERIFICATION', coords: { lat: 14.6167, lng: 79.6246 } },
      { id: 'nlr-gudur', name: 'Gudur Municipality', category: 'municipality', divisionName: 'Gudur', mandalName: 'Gudur', expectedWards: null, status: 'PENDING_VERIFICATION', coords: { lat: 14.1473, lng: 79.8477 } },
      { id: 'nlr-allur', name: 'Allur Nagar Panchayat', category: 'nagar_panchayat', divisionName: 'Kavali', mandalName: 'Allur', expectedWards: null, status: 'NEEDS_REVIEW' },
      { id: 'nlr-buchi', name: 'Buchireddypalem ULB (Municipality / NP)', category: 'municipality', divisionName: 'Nellore', mandalName: 'Buchireddypalem', expectedWards: null, status: 'NEEDS_REVIEW' },
    ],
  },
];

export const DISTRICTS_360: DistrictConfig[] = [
  ...CORE_DISTRICTS_360,
  ...DISTRICTS_BATCH_2,
  ...DISTRICTS_BATCH_3,
];

export const DISTRICT_MAP: Record<string, DistrictConfig> = Object.fromEntries(
  DISTRICTS_360.map((d) => [d.slug, d])
);

export const DISTRICT_SLUGS = new Set(DISTRICTS_360.map((d) => d.slug));

export function getDistrictConfig(slug: string): DistrictConfig | undefined {
  return DISTRICT_MAP[slug];
}

export function getDistrictAudit(dist: DistrictConfig) {
  const urbanMandals = dist.mandals.filter((m) => m.classification === 'urban_mixed').length;
  const ruralMandals = dist.mandals.filter((m) => m.classification === 'rural_mandal').length;
  const linkedHubs = dist.mandals.filter((m) => Boolean(m.linkedRoute)).length;
  const verifiedMandals = dist.mandals.filter((m) => m.status === 'VERIFIED').length;
  const implementedMandals = dist.mandals.filter((m) => m.status === 'IMPLEMENTED').length;
  const needsReviewMandals = dist.mandals.filter((m) => m.status === 'NEEDS_REVIEW').length;
  const pendingMandals = dist.mandals.filter((m) => m.status === 'PENDING_VERIFICATION').length;
  const totalBaselineWards = dist.ulbs.reduce((sum, u) => sum + (u.expectedWards ?? 0), 0);
  const ulbsWithWardCount = dist.ulbs.filter((u) => u.expectedWards !== null).length;

  return {
    divisionCount: dist.divisions.length,
    mandalCount: dist.mandals.length,
    urbanMandals,
    ruralMandals,
    linkedHubs,
    verifiedMandals,
    implementedMandals,
    needsReviewMandals,
    pendingMandals,
    ulbCount: dist.ulbs.length,
    ulbsWithWardCount,
    totalBaselineWards,
  };
}
