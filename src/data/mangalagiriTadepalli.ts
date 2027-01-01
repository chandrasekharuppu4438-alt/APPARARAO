export type MtmcCorpClass = 'MTMC_CORE' | 'GREATER_MANGALAGIRI_MARKET';

export type MtmcDirection =
  | 'central_mangalagiri'
  | 'central_tadepalli'
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'outer';

export type MtmcLevel =
  | 'state'
  | 'district'
  | 'city'
  | 'corporation'
  | 'direction'
  | 'ward'
  | 'locality'
  | 'neighbourhood'
  | 'colony'
  | 'layout'
  | 'street';

export type CoordinateStatus =
  | 'verified_centroid'
  | 'verified_boundary'
  | 'approximate_marker'
  | 'pending_gis';

export interface MtmcDirectionMeta {
  id: MtmcDirection;
  code: string;
  title: string;
  shortTitle: string;
  color: string;
  chipBg: string;
  center: { lat: number; lng: number };
  description: string;
  isOutsideCorp?: boolean;
}

export interface MtmcLocationNode {
  id: string;
  name: string;
  altNames?: string[];
  slug: string;
  parentId: string;
  level: MtmcLevel;
  state: string;
  district: string;
  city: string;
  corporationClass: MtmcCorpClass;
  direction: MtmcDirection;
  wardRef?: string;
  pinCode?: string;
  pinCodes?: string[];
  lat?: number;
  lng?: number;
  coordinateStatus: CoordinateStatus;
  gisBoundaryRef?: string;
  source: string;
  verificationStatus: 'verified' | 'pending_verification' | 'rejected';
  active: boolean;
  summary: string;
  mergedZone?: 'Mangalagiri Zone' | 'Tadepalli Zone' | 'Outside MTMC';
  batchId?: string;
  isFromFirestore?: boolean;
}

export interface MtmcWardRecord {
  id: string;
  wardNumber: number;
  label: string;
  gazetteRef: string;
  boundaryText: string;
  mentionedSettlements: string[];
  mentionedRoadsLandmarks: string[];
  linkedLocalityIds: string[];
  spatialBoundaryStatus: 'verified_gis' | 'pending_gis';
  verificationStatus: 'verified' | 'pending_gazette_import';
}

export interface MtmcPinCodeRecord {
  pinCode: string;
  postOffice: string;
  officeType: 'HO' | 'SO' | 'BO';
  deliveryAreas: string[];
  source: string;
  verifiedDate: string;
  verificationStatus: 'verified' | 'pending_verification';
}

export interface AgentAssignmentRecord {
  id: string;
  userId?: string;
  agentName: string;
  agentPhone?: string;
  hierarchyRole: 'chairman' | 'senior_management' | 'manager' | 'agent';
  scopeType: 'corporation' | 'direction' | 'ward' | 'locality' | 'colony' | 'layout';
  scopeId: string;
  scopeLabel: string;
  active: boolean;
}

export type MtmcPropertyCategory =
  | 'Apartments'
  | 'Gated Villas'
  | 'Open Plots'
  | 'Commercial'
  | 'Duplex Homes'
  | 'Agricultural Land'
  | 'Rental Properties'
  | 'Farmland';

export interface MtmcPropertyListing {
  id: string;
  title: string;
  category: MtmcPropertyCategory;
  priceValue: number;
  priceLabel: string;
  areaSize: number;
  areaUnit: 'sq.ft' | 'sq.yds' | 'acres';
  state?: string;
  district?: string;
  city: string;
  corporation?: string;
  corporationClass?: MtmcCorpClass;
  direction: string;
  wardRef?: string;
  localityId: string;
  localityName: string;
  neighbourhood?: string;
  colony?: string;
  layout?: string;
  street?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  coordinateStatus?: CoordinateStatus;
  locationReviewFlag?: boolean;
  agentName: string;
  agentPhone: string;
  description?: string;
  status: 'pending' | 'active' | 'sold' | 'archived';
  ownerId: string;
}

export const MTMC_GAZETTE_URL =
  'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-17.657/';

export const MTMC_GAZETTE_TITLE =
  'Andhra Pradesh Gazette (17 Oct 2026) — Mangalagiri Tadepalli Municipal Corporation: Publication of the Final 62 Wards';

export const MTMC_DIRECTIONS: MtmcDirectionMeta[] = [
  {
    id: 'central_mangalagiri',
    code: 'A',
    title: 'Central Mangalagiri',
    shortTitle: 'Central MGL',
    color: '#0B2545',
    chipBg: 'bg-slate-100 text-[#0B2545] border-slate-300',
    center: { lat: 16.4346, lng: 80.5662 },
    description:
      'Historic town core, Patha Mangalagiri, Gouthama Buddha Road, handloom clusters & APSP residential belt (website navigation group).',
  },
  {
    id: 'central_tadepalli',
    code: 'B',
    title: 'Central Tadepalli',
    shortTitle: 'Central TDP',
    color: '#0284C7',
    chipBg: 'bg-sky-50 text-[#0369A1] border-sky-200',
    center: { lat: 16.4799, lng: 80.6174 },
    description:
      'Tadepalli urban core, riverside corridor near Prakasam Barrage, Sitanagaram, Nulakapet & NH-16 commercial front.',
  },
  {
    id: 'north',
    code: 'C',
    title: 'North Mangalagiri–Tadepalli',
    shortTitle: 'North',
    color: '#0D9488',
    chipBg: 'bg-teal-50 text-teal-800 border-teal-200',
    center: { lat: 16.484, lng: 80.585 },
    description:
      'Undavalli, Penumaka, Prathuru & Errabalem river-to-capital residential belt bordering the Krishna River.',
  },
  {
    id: 'east',
    code: 'D',
    title: 'East Mangalagiri–Tadepalli',
    shortTitle: 'East',
    color: '#7C3AED',
    chipBg: 'bg-violet-50 text-violet-800 border-violet-200',
    center: { lat: 16.438, lng: 80.635 },
    description:
      'Vaddeswaram, Kunchanapalle, Kolanukonda, Gundimeda, Ippatam, Chirravuru, Nutakki, Mellempudi & Ramachandrapuram.',
  },
  {
    id: 'south',
    code: 'E',
    title: 'South Mangalagiri–Tadepalli',
    shortTitle: 'South',
    color: '#EA580C',
    chipBg: 'bg-orange-50 text-orange-800 border-orange-200',
    center: { lat: 16.405, lng: 80.575 },
    description:
      'Atmakur, Kaza, Chinakakani, Pedavadlapudi & Chinavadlapudi highway growth belt toward Guntur.',
  },
  {
    id: 'west',
    code: 'F',
    title: 'West Mangalagiri–Tadepalli',
    shortTitle: 'West',
    color: '#DC2626',
    chipBg: 'bg-rose-50 text-rose-800 border-rose-200',
    center: { lat: 16.434, lng: 80.525 },
    description:
      'Navuluru (Nowluru), Bethapudi & Nidamarru belt anchored by AIIMS Mangalagiri and Amaravati capital gateway.',
  },
  {
    id: 'outer',
    code: 'G',
    title: 'Greater Mangalagiri Market',
    shortTitle: 'Greater Market',
    color: '#475569',
    chipBg: 'bg-slate-100 text-slate-700 border-slate-300',
    center: { lat: 16.385, lng: 80.555 },
    description:
      'Surrounding settlements OUTSIDE MTMC boundary relevant to real estate discovery (never mixed with MTMC_CORE).',
    isOutsideCorp: true,
  },
];

/* =========================================================
   SEPARATE POSTAL PIN CODE MASTER TABLE (India Post sourced)
   ========================================================= */
export const MTMC_PIN_CODES: MtmcPinCodeRecord[] = [
  {
    pinCode: '522503',
    postOffice: 'Mangalagiri',
    officeType: 'SO',
    deliveryAreas: [
      'Mangalagiri Urban',
      'Patha Mangalagiri',
      'Atmakur',
      'Navuluru (Nowluru)',
      'Chinakakani',
      'Kaza',
      'Errabalem (Yerrabalem)',
      'Nidamarru',
      'APSP Colony',
      'Kuragallu',
      'Krishnayapalem',
      'Neerukonda',
    ],
    source: 'India Post Postal Directory (Guntur District / AP Circle)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522501',
    postOffice: 'Tadepalle',
    officeType: 'SO',
    deliveryAreas: [
      'Tadepalli Urban',
      'Undavalli',
      'Penumaka',
      'Kunchanapalle',
      'Prathuru',
      'Sitanagaram',
      'Nulakapet',
    ],
    source: 'India Post Postal Directory (Guntur District / AP Circle)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522302',
    postOffice: 'Pedavadlapudi',
    officeType: 'SO',
    deliveryAreas: [
      'Pedavadlapudi',
      'Chinavadlapudi',
      'Bethapudi',
      'Kolanukonda',
      'Ippatam',
      'Vaddeswaram',
    ],
    source: 'India Post Postal Directory (Guntur District / AP Circle)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522502',
    postOffice: 'Vaddeswaram (Alt / Campus BO)',
    officeType: 'BO',
    deliveryAreas: ['Vaddeswaram (KL University campus delivery overlap — verify per street)'],
    source: 'India Post branch mapping cross-check pending per-street confirmation',
    verifiedDate: '2026-12-31',
    verificationStatus: 'pending_verification',
  },
  {
    pinCode: '522303',
    postOffice: 'Nutakki',
    officeType: 'SO',
    deliveryAreas: ['Nutakki', 'Chirravuru', 'Gundimeda', 'Mellempudi', 'Ramachandrapuram'],
    source: 'India Post Postal Directory (Guntur District / AP Circle)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522508',
    postOffice: 'Namburu',
    officeType: 'SO',
    deliveryAreas: ['Namburu (Greater Market — outside MTMC)'],
    source: 'India Post Postal Directory (Guntur District)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522509',
    postOffice: 'Pedakakani',
    officeType: 'SO',
    deliveryAreas: ['Pedakakani (Greater Market — outside MTMC)'],
    source: 'India Post Postal Directory (Guntur District)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
  {
    pinCode: '522330',
    postOffice: 'Duggirala',
    officeType: 'SO',
    deliveryAreas: ['Duggirala', 'Tummapudi', 'Devarapalli Seri (Greater Market — outside MTMC)'],
    source: 'India Post Postal Directory (Guntur District)',
    verifiedDate: '2026-12-31',
    verificationStatus: 'verified',
  },
];

/* =========================================================
   NORMALIZED MTMC LOCATION HIERARCHY
   State > District > City > Corporation > Direction >
   Locality/Village > Neighbourhood > Colony > Layout > Street
   ========================================================= */
export const SEED_MTMC_LOCATIONS: MtmcLocationNode[] = [
  // Structural Hierarchy Roots
  {
    id: 'mtmc-state-ap',
    name: 'Andhra Pradesh',
    slug: 'andhra-pradesh',
    parentId: '',
    level: 'state',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    coordinateStatus: 'pending_gis',
    source: 'Administrative Hierarchy Root',
    verificationStatus: 'verified',
    active: true,
    summary: 'State level root for Mangalagiri–Tadepalli coverage.',
  },
  {
    id: 'mtmc-dist-guntur',
    name: 'Guntur District',
    slug: 'guntur-district',
    parentId: 'mtmc-state-ap',
    level: 'district',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    coordinateStatus: 'pending_gis',
    source: 'AP District Reorganization Record',
    verificationStatus: 'verified',
    active: true,
    summary: 'Guntur District administrative parent for Mangalagiri & Tadepalli mandals.',
  },
  {
    id: 'mtmc-city-region',
    name: 'Mangalagiri–Tadepalli Urban Region',
    slug: 'mangalagiri-tadepalli',
    parentId: 'mtmc-dist-guntur',
    level: 'city',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    lat: 16.456,
    lng: 80.585,
    coordinateStatus: 'approximate_marker',
    source: 'APCRDA / MTMC Urban Agglomeration',
    verificationStatus: 'verified',
    active: true,
    summary: 'Twin-town urban region linking Vijayawada and Guntur inside the AP Capital Region.',
  },
  {
    id: 'mtmc-corp-core',
    name: 'Mangalagiri–Tadepalli Municipal Corporation (MTMC)',
    slug: 'mtmc-core',
    parentId: 'mtmc-city-region',
    level: 'corporation',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    coordinateStatus: 'pending_gis',
    source: 'GO forming MTMC (23 March 2021) — 21 merged GPs + 2 erstwhile municipalities',
    verificationStatus: 'verified',
    active: true,
    summary: 'Official municipal corporation formed by merging Mangalagiri & Tadepalli municipalities with 21 surrounding gram panchayats (62 wards).',
  },
  {
    id: 'mtmc-corp-greater',
    name: 'Greater Mangalagiri Market (Outside MTMC)',
    slug: 'greater-mangalagiri-market',
    parentId: 'mtmc-city-region',
    level: 'corporation',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    coordinateStatus: 'pending_gis',
    source: 'Separate market classification outside MTMC boundary',
    verificationStatus: 'verified',
    active: true,
    summary: 'Surrounding real-estate markets outside MTMC corporate limits — kept strictly separate from MTMC_CORE.',
  },

  // Direction Navigation Group Nodes (NOT official municipal zones)
  ...MTMC_DIRECTIONS.map((d): MtmcLocationNode => ({
    id: `mtmc-dir-${d.id}`,
    name: d.title,
    slug: d.id.replace(/_/g, '-'),
    parentId: d.isOutsideCorp ? 'mtmc-corp-greater' : 'mtmc-corp-core',
    level: 'direction',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: d.isOutsideCorp ? 'GREATER_MANGALAGIRI_MARKET' : 'MTMC_CORE',
    direction: d.id,
    lat: d.center.lat,
    lng: d.center.lng,
    coordinateStatus: 'approximate_marker',
    source: 'Website Navigation Grouping (derived from coordinates)',
    verificationStatus: 'verified',
    active: true,
    summary: d.description,
  })),

  /* ---------- A. CENTRAL MANGALAGIRI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-mangalagiri',
    name: 'Mangalagiri Urban',
    altNames: ['Mangalagiri Town', 'Mangalagiri'],
    slug: 'mangalagiri',
    parentId: 'mtmc-dir-central_mangalagiri',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4346,
    lng: 80.5662,
    coordinateStatus: 'verified_centroid',
    source: 'Erstwhile Mangalagiri Municipality · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Primary urban hub of Mangalagiri famed for Sri Lakshmi Narasimha Swamy Temple, handloom markets, apartments & commercial streets.',
  },
  {
    id: 'mtmc-nb-patha-mangalagiri',
    name: 'Patha Mangalagiri (Old Mangalagiri)',
    altNames: ['Old Mangalagiri'],
    slug: 'patha-mangalagiri',
    parentId: 'mtmc-loc-mangalagiri',
    level: 'neighbourhood',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'Mangalagiri urban ward & postal reference',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Historic residential and handloom weaving core surrounding Old Bus Stand and temple streets.',
  },
  {
    id: 'mtmc-col-apsp-colony',
    name: 'APSP Colony',
    altNames: ['6th Battalion APSP'],
    slug: 'apsp-colony',
    parentId: 'mtmc-loc-mangalagiri',
    level: 'colony',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'India Post 522503 locality record',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Established residential colony linked to the Andhra Pradesh Special Police battalion belt in Mangalagiri.',
  },
  {
    id: 'mtmc-col-krishnapuram-mgl',
    name: 'Krishnapuram',
    slug: 'krishnapuram',
    parentId: 'mtmc-loc-mangalagiri',
    level: 'colony',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'Mangalagiri residential pocket listing',
    verificationStatus: 'pending_verification',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Residential and small-commercial pocket inside Mangalagiri town limits pending ward confirmation.',
  },
  {
    id: 'mtmc-st-gouthama-buddha-road',
    name: 'Gouthama Buddha Road',
    altNames: ['Gowthama Buddha Road', 'GB Road Mangalagiri'],
    slug: 'gouthama-buddha-road',
    parentId: 'mtmc-loc-mangalagiri',
    level: 'street',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'Civic & bank branch address records (Nallacheruvu / Old Bus Stand)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Major arterial commercial road connecting Nallacheruvu, retail banks, and Old Bus Stand in Mangalagiri.',
  },
  {
    id: 'mtmc-st-mangalagiri-bazar',
    name: 'Mangalagiri Bazar Road',
    slug: 'mangalagiri-bazar',
    parentId: 'mtmc-loc-mangalagiri',
    level: 'street',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_mangalagiri',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'India Post 522503 office record',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Core retail, textile & commercial bazaar stretch in central Mangalagiri.',
  },

  /* ---------- B. CENTRAL TADEPALLI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-tadepalli',
    name: 'Tadepalli',
    altNames: ['Tadepalle', 'Tadepalli Town'],
    slug: 'tadepalli',
    parentId: 'mtmc-dir-central_tadepalli',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_tadepalli',
    pinCode: '522501',
    pinCodes: ['522501'],
    lat: 16.4799,
    lng: 80.6174,
    coordinateStatus: 'verified_centroid',
    source: 'Erstwhile Tadepalli Municipality · India Post 522501',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'High-demand riverside urban gateway south of Prakasam Barrage featuring luxury high-rise apartments, villas & NH-16 frontage.',
  },
  {
    id: 'mtmc-nb-sitanagaram',
    name: 'Sitanagaram',
    altNames: ['Sithanagaram'],
    slug: 'sitanagaram',
    parentId: 'mtmc-loc-tadepalli',
    level: 'neighbourhood',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_tadepalli',
    pinCode: '522501',
    pinCodes: ['522501'],
    coordinateStatus: 'pending_gis',
    source: 'Tadepalli municipal record & riverfront landmark',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Krishna riverfront residential neighbourhood immediately beside Prakasam Barrage approach in Tadepalli.',
  },
  {
    id: 'mtmc-nb-nulakapet',
    name: 'Nulakapet',
    altNames: ['Nulakapeta'],
    slug: 'nulakapet',
    parentId: 'mtmc-loc-tadepalli',
    level: 'neighbourhood',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_tadepalli',
    pinCode: '522501',
    pinCodes: ['522501'],
    coordinateStatus: 'pending_gis',
    source: 'Tadepalli urban locality reference',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Established residential and transit-linked neighbourhood in central Tadepalli.',
  },
  {
    id: 'mtmc-col-dolas-nagar',
    name: 'Dolas Nagar',
    altNames: ['Dolus Nagar'],
    slug: 'dolas-nagar',
    parentId: 'mtmc-loc-tadepalli',
    level: 'colony',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_tadepalli',
    pinCode: '522501',
    pinCodes: ['522501'],
    coordinateStatus: 'pending_gis',
    source: 'Tadepalli planning zone locality reference',
    verificationStatus: 'pending_verification',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Recognized residential colony inside Tadepalli urban zone pending exact ward & GPS audit.',
  },
  {
    id: 'mtmc-st-nh16-tadepalli',
    name: 'NH-16 Service Corridor (Tadepalli)',
    slug: 'nh16-service-corridor-tadepalli',
    parentId: 'mtmc-loc-tadepalli',
    level: 'street',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'central_tadepalli',
    pinCode: '522501',
    pinCodes: ['522501'],
    coordinateStatus: 'pending_gis',
    source: 'NH-16 Vijayawada–Guntur highway frontage',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Prime commercial showroom, office, and apartment tower spine linking Prakasam Barrage to Mangalagiri.',
  },

  /* ---------- C. NORTH MANGALAGIRI–TADEPALLI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-undavalli',
    name: 'Undavalli',
    slug: 'undavalli',
    parentId: 'mtmc-dir-north',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'north',
    pinCode: '522501',
    pinCodes: ['522501'],
    lat: 16.4954,
    lng: 80.5862,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522501',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Iconic Krishna riverfront & Undavalli Caves settlement hosting premium villas, apartments & riverside enclaves.',
  },
  {
    id: 'mtmc-loc-penumaka',
    name: 'Penumaka',
    slug: 'penumaka',
    parentId: 'mtmc-dir-north',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'north',
    pinCode: '522501',
    pinCodes: ['522501'],
    lat: 16.484,
    lng: 80.5772,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522501',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'APCRDA capital-adjacent village merged into MTMC with strong villa & residential plot interest.',
  },
  {
    id: 'mtmc-loc-prathuru',
    name: 'Prathuru',
    slug: 'prathuru',
    parentId: 'mtmc-dir-north',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'north',
    pinCode: '522501',
    pinCodes: ['522501'],
    lat: 16.4647,
    lng: 80.6074,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522501',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Northern MTMC settlement positioned between Tadepalli urban center and Errabalem.',
  },
  {
    id: 'mtmc-loc-errabalem',
    name: 'Errabalem',
    altNames: ['Yerrabalem'],
    slug: 'errabalem',
    parentId: 'mtmc-dir-north',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'north',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4635,
    lng: 80.5679,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Developing northern Mangalagiri residential belt connecting Mangalagiri town toward Amaravati capital zone.',
  },

  /* ---------- D. EAST MANGALAGIRI–TADEPALLI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-kunchanapalle',
    name: 'Kunchanapalle',
    altNames: ['Kunchanapalli'],
    slug: 'kunchanapalle',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522501',
    pinCodes: ['522501'],
    lat: 16.4623,
    lng: 80.6176,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522501',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'High-activity apartment & gated residential zone immediately south of Tadepalli town.',
  },
  {
    id: 'mtmc-loc-vaddeswaram',
    name: 'Vaddeswaram',
    slug: 'vaddeswaram',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522302',
    pinCodes: ['522302', '522502'],
    lat: 16.447,
    lng: 80.6115,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522302 (alt 522502 pending per-street check)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Major educational & rental-apartment hub anchored by KL University (KLEF) campus.',
  },
  {
    id: 'mtmc-nb-kl-university-road',
    name: 'KL University Road Enclave',
    slug: 'kl-university-road',
    parentId: 'mtmc-loc-vaddeswaram',
    level: 'street',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522302',
    pinCodes: ['522302', '522502'],
    coordinateStatus: 'pending_gis',
    source: 'KLEF campus institutional corridor',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Student rental flats, PGs, commercial food streets, and residential layouts flanking KL University.',
  },
  {
    id: 'mtmc-loc-kolanukonda',
    name: 'Kolanukonda',
    slug: 'kolanukonda',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522302',
    pinCodes: ['522302'],
    lat: 16.4494,
    lng: 80.6103,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522302',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Quiet riverside-connected MTMC settlement beside Vaddeswaram attracting apartments and plotted layouts.',
  },
  {
    id: 'mtmc-loc-ippatam',
    name: 'Ippatam',
    slug: 'ippatam',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522302',
    pinCodes: ['522302'],
    lat: 16.4377,
    lng: 80.6155,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522302',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Merged eastern MTMC village offering plotted developments and farm-linked residential tracts.',
  },
  {
    id: 'mtmc-loc-gundimeda',
    name: 'Gundimeda',
    altNames: ['Gundemeda'],
    slug: 'gundimeda',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522303',
    pinCodes: ['522303'],
    lat: 16.4452,
    lng: 80.6331,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522303',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Krishna river belt village inside MTMC with scenic agricultural and emerging villa-plot opportunities.',
  },
  {
    id: 'mtmc-loc-chirravuru',
    name: 'Chirravuru',
    slug: 'chirravuru',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522303',
    pinCodes: ['522303'],
    lat: 16.4284,
    lng: 80.6571,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522303',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Easternmost merged Tadepalli Zone settlement offering residential plots and agricultural land.',
  },
  {
    id: 'mtmc-loc-mellempudi',
    name: 'Mellempudi',
    slug: 'mellempudi',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522303',
    pinCodes: ['522303'],
    lat: 16.4299,
    lng: 80.6466,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Tadepalli Zone) · India Post 522303',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Tadepalli Zone',
    summary: 'Developing eastern MTMC village bordering Chirravuru and Nutakki.',
  },
  {
    id: 'mtmc-loc-nutakki',
    name: 'Nutakki',
    slug: 'nutakki',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522303',
    pinCodes: ['522303'],
    lat: 16.4159,
    lng: 80.6497,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522303',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Postal sub-office village merged into MTMC east corridor with plots & fertile farmland.',
  },
  {
    id: 'mtmc-loc-ramachandrapuram',
    name: 'Ramachandrapuram',
    altNames: ['Ramachandrapuram (Mangalagiri)'],
    slug: 'ramachandrapuram',
    parentId: 'mtmc-dir-east',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'east',
    pinCode: '522303',
    pinCodes: ['522303'],
    lat: 16.408,
    lng: 80.668,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522303',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Eastern Mangalagiri Zone village offering open land parcels and long-term capital region plots.',
  },

  /* ---------- E. SOUTH MANGALAGIRI–TADEPALLI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-atmakur',
    name: 'Atmakur',
    altNames: ['Atmakuru'],
    slug: 'atmakur',
    parentId: 'mtmc-dir-south',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4092,
    lng: 80.5828,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'High-growth southern Mangalagiri corridor seeing active CRDA/RERA open-plot layouts and gated communities.',
  },
  {
    id: 'mtmc-loc-kaza',
    name: 'Kaza',
    altNames: ['Khaza'],
    slug: 'kaza',
    parentId: 'mtmc-dir-south',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.3891,
    lng: 80.5406,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'NH-16 toll-plaza gateway hub known for major plotted developments, commercial warehouses & apartments.',
  },
  {
    id: 'mtmc-loc-chinakakani',
    name: 'Chinakakani',
    altNames: ['China Kakani'],
    slug: 'chinakakani',
    parentId: 'mtmc-dir-south',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.398,
    lng: 80.518,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Medical & highway hub anchored by NRI General Hospital & Medical College along NH-16.',
  },
  {
    id: 'mtmc-nb-nri-hospital-enclave',
    name: 'NRI Hospital Enclave',
    slug: 'nri-hospital-enclave',
    parentId: 'mtmc-loc-chinakakani',
    level: 'neighbourhood',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'NRI Academy of Sciences institutional landmark',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Healthcare-driven rental apartments, clinics & commercial retail surrounding NRI Hospital, Chinakakani.',
  },
  {
    id: 'mtmc-loc-pedavadlapudi',
    name: 'Pedavadlapudi',
    altNames: ['Peda Vadlapudi'],
    slug: 'pedavadlapudi',
    parentId: 'mtmc-dir-south',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522302',
    pinCodes: ['522302'],
    lat: 16.4098,
    lng: 80.6114,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522302',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Postal sub-office hub in southern MTMC with railway access, open plots & agricultural belts.',
  },
  {
    id: 'mtmc-loc-chinavadlapudi',
    name: 'Chinavadlapudi',
    altNames: ['China Vadlapudi'],
    slug: 'chinavadlapudi',
    parentId: 'mtmc-dir-south',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'south',
    pinCode: '522302',
    pinCodes: ['522302'],
    lat: 16.3977,
    lng: 80.6073,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522302',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Quiet merged settlement beside Pedavadlapudi offering affordable open plots & agricultural holdings.',
  },

  /* ---------- F. WEST MANGALAGIRI–TADEPALLI (MTMC_CORE) ---------- */
  {
    id: 'mtmc-loc-navuluru',
    name: 'Navuluru',
    altNames: ['Nowluru', 'Nowlur'],
    slug: 'navuluru',
    parentId: 'mtmc-dir-west',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'west',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4425,
    lng: 80.531,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Premier institutional & residential zone hosting AIIMS Mangalagiri and major capital-road connectivity.',
  },
  {
    id: 'mtmc-nb-aiims-enclave',
    name: 'AIIMS Mangalagiri Enclave',
    slug: 'aiims-mangalagiri-enclave',
    parentId: 'mtmc-loc-navuluru',
    level: 'neighbourhood',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'west',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'AIIMS Mangalagiri campus landmark (Navuluru/Mangalagiri)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Rapidly appreciating housing, rental apartments & medical-retail zone adjacent to AIIMS Mangalagiri.',
  },
  {
    id: 'mtmc-loc-bethapudi',
    name: 'Bethapudi',
    slug: 'bethapudi',
    parentId: 'mtmc-dir-west',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'west',
    pinCode: '522302',
    pinCodes: ['522302'],
    lat: 16.431,
    lng: 80.5398,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522302',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Emerging residential layout & plotted investment locality west of Mangalagiri town.',
  },
  {
    id: 'mtmc-loc-nidamarru',
    name: 'Nidamarru',
    altNames: ['Nidamarru (Mangalagiri)'],
    slug: 'nidamarru-mangalagiri',
    parentId: 'mtmc-dir-west',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'MTMC_CORE',
    direction: 'west',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4237,
    lng: 80.503,
    coordinateStatus: 'verified_centroid',
    source: 'Merged GP (Mangalagiri Zone) · India Post 522503',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Mangalagiri Zone',
    summary: 'Westernmost merged MTMC village sitting directly adjacent to the Amaravati capital seed belt.',
  },

  /* ---------- G. GREATER MANGALAGIRI MARKET (OUTSIDE MTMC) ---------- */
  {
    id: 'mtmc-gm-kuragallu',
    name: 'Kuragallu',
    slug: 'kuragallu',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.4536,
    lng: 80.5257,
    coordinateStatus: 'verified_centroid',
    source: 'APCRDA / AMRDA region — outside MTMC boundary',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Capital-region settlement west of Navuluru — tracked separately from MTMC_CORE.',
  },
  {
    id: 'mtmc-gm-neerukonda',
    name: 'Neerukonda',
    slug: 'neerukonda',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522503',
    pinCodes: ['522503'],
    lat: 16.463,
    lng: 80.4993,
    coordinateStatus: 'verified_centroid',
    source: 'APCRDA / AMRDA region — outside MTMC boundary',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'University belt settlement (SRM-AP vicinity) outside MTMC corporate limits.',
  },
  {
    id: 'mtmc-gm-krishnayapalem',
    name: 'Krishnayapalem',
    slug: 'krishnayapalem',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522503',
    pinCodes: ['522503'],
    coordinateStatus: 'pending_gis',
    source: 'APCRDA region — outside MTMC boundary (GPS pending exact verification)',
    verificationStatus: 'pending_verification',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Capital-region market village adjoining Mangalagiri — exact village centroid pending GIS import.',
  },
  {
    id: 'mtmc-gm-namburu',
    name: 'Namburu',
    slug: 'namburu',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522508',
    pinCodes: ['522508'],
    lat: 16.3579,
    lng: 80.531,
    coordinateStatus: 'verified_centroid',
    source: 'Pedakakani Mandal · India Post 522508 (outside MTMC)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Major Vijayawada–Guntur highway residential market (Acharya Nagarjuna University / Rain Tree Park vicinity).',
  },
  {
    id: 'mtmc-gm-pedakakani',
    name: 'Pedakakani',
    slug: 'pedakakani',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522509',
    pinCodes: ['522509'],
    lat: 16.3302,
    lng: 80.507,
    coordinateStatus: 'verified_centroid',
    source: 'Pedakakani Mandal HQ · India Post 522509 (outside MTMC)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Fast-growing southern corridor south of Kaza along NH-16 connecting Guntur city.',
  },
  {
    id: 'mtmc-gm-duggirala',
    name: 'Duggirala',
    slug: 'duggirala',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522330',
    pinCodes: ['522330'],
    lat: 16.3274,
    lng: 80.6293,
    coordinateStatus: 'verified_centroid',
    source: 'Duggirala Mandal · India Post 522330 (outside MTMC)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Surrounding market town south-east of Pedavadlapudi for agricultural land and open plots.',
  },
  {
    id: 'mtmc-gm-tummapudi',
    name: 'Tummapudi',
    slug: 'tummapudi',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522330',
    pinCodes: ['522330'],
    lat: 16.378,
    lng: 80.6231,
    coordinateStatus: 'verified_centroid',
    source: 'Duggirala Mandal · India Post 522330 (outside MTMC)',
    verificationStatus: 'verified',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Nearby market settlement south of Chinavadlapudi — strictly classified outside MTMC.',
  },
  {
    id: 'mtmc-gm-devarapalli-seri',
    name: 'Devarapalli Seri',
    altNames: ['Devarapalliseri'],
    slug: 'devarapalli-seri',
    parentId: 'mtmc-dir-outer',
    level: 'locality',
    state: 'Andhra Pradesh',
    district: 'Guntur District',
    city: 'Mangalagiri-Tadepalli',
    corporationClass: 'GREATER_MANGALAGIRI_MARKET',
    direction: 'outer',
    pinCode: '522330',
    pinCodes: ['522330'],
    coordinateStatus: 'pending_gis',
    source: 'India Post 522330 (outside MTMC — GPS pending GIS verification)',
    verificationStatus: 'pending_verification',
    active: true,
    mergedZone: 'Outside MTMC',
    summary: 'Surrounding rural market settlement linked to Duggirala postal delivery — GPS & boundary audit pending.',
  },
];

/* =========================================================
   OFFICIAL 62-WARD MTMC GAZETTE REFERENCE TABLE
   Anchored to AP Gazette 17 Oct 2026 (no fabricated text!)
   ========================================================= */
export const MTMC_WARDS_62: MtmcWardRecord[] = Array.from({ length: 62 }, (_, i) => {
  const wardNumber = i + 1;
  return {
    id: `mtmc-ward-${String(wardNumber).padStart(2, '0')}`,
    wardNumber,
    label: `MTMC Ward ${wardNumber}`,
    gazetteRef: MTMC_GAZETTE_TITLE,
    boundaryText: '',
    mentionedSettlements: [],
    mentionedRoadsLandmarks: [],
    linkedLocalityIds: [],
    spatialBoundaryStatus: 'pending_gis',
    verificationStatus: 'pending_gazette_import',
  };
});

/* =========================================================
   AUTOMATED COVERAGE AUDIT ENGINE (Zero fabricated numbers)
   ========================================================= */
export function buildMtmcAudit(
  locations: MtmcLocationNode[],
  wards: MtmcWardRecord[],
  pinCodes: MtmcPinCodeRecord[],
  properties: MtmcPropertyListing[],
  assignments: AgentAssignmentRecord[]
) {
  const activeLocs = locations.filter((l) => l.active);
  const localities = activeLocs.filter((l) => l.level === 'locality');
  const coreLocalities = localities.filter((l) => l.corporationClass === 'MTMC_CORE');
  const greaterLocalities = localities.filter(
    (l) => l.corporationClass === 'GREATER_MANGALAGIRI_MARKET'
  );
  const neighbourhoods = activeLocs.filter((l) => l.level === 'neighbourhood');
  const colonies = activeLocs.filter((l) => l.level === 'colony');
  const layouts = activeLocs.filter((l) => l.level === 'layout');
  const streets = activeLocs.filter((l) => l.level === 'street');

  const verifiedLocations = activeLocs.filter(
    (l) => l.verificationStatus === 'verified'
  );
  const pendingLocations = activeLocs.filter(
    (l) => l.verificationStatus === 'pending_verification'
  );
  const inactiveLocations = locations.filter((l) => !l.active);

  const idSet = new Set(locations.map((l) => l.id));
  const orphanParents = activeLocs.filter(
    (l) => l.parentId && !idSet.has(l.parentId)
  );

  // Duplicate slug/name detection
  const slugCount = new Map<string, number>();
  const nameCount = new Map<string, number>();
  for (const l of activeLocs) {
    if (['locality', 'neighbourhood', 'colony', 'layout', 'street'].includes(l.level)) {
      slugCount.set(l.slug, (slugCount.get(l.slug) || 0) + 1);
      const normName = l.name.trim().toLowerCase();
      nameCount.set(normName, (nameCount.get(normName) || 0) + 1);
    }
  }
  const duplicateSlugs = Array.from(slugCount.entries())
    .filter(([, c]) => c > 1)
    .map(([slug]) => slug);
  const duplicateNames = Array.from(nameCount.entries())
    .filter(([, c]) => c > 1)
    .map(([name]) => name);

  // GIS coverage
  const leafNodes = activeLocs.filter((l) =>
    ['locality', 'neighbourhood', 'colony', 'layout', 'street'].includes(l.level)
  );
  const withVerifiedCentroid = leafNodes.filter(
    (l) =>
      l.lat !== undefined &&
      l.lng !== undefined &&
      (l.coordinateStatus === 'verified_centroid' ||
        l.coordinateStatus === 'verified_boundary')
  );
  const missingGps = leafNodes.filter(
    (l) => l.lat === undefined || l.lng === undefined || l.coordinateStatus === 'pending_gis'
  );
  const missingPin = leafNodes.filter((l) => !l.pinCode);
  const coreWithoutWard = coreLocalities.filter((l) => !l.wardRef);

  const wardsWithBoundaryText = wards.filter(
    (w) => w.boundaryText.trim().length > 0 && w.verificationStatus === 'verified'
  );
  const wardsPendingImport = wards.filter(
    (w) => w.boundaryText.trim().length === 0 || w.verificationStatus !== 'verified'
  );
  const wardsWithGis = wards.filter((w) => w.spatialBoundaryStatus === 'verified_gis');

  const activeProps = properties.filter((p) => p.status === 'active');
  const mtmcProps = activeProps.filter(
    (p) =>
      p.city === 'Mangalagiri-Tadepalli' ||
      p.corporationClass === 'MTMC_CORE' ||
      p.corporationClass === 'GREATER_MANGALAGIRI_MARKET'
  );
  const propsInvalidLocation = mtmcProps.filter((p) => !idSet.has(p.localityId));

  const verifiedPins = pinCodes.filter((p) => p.verificationStatus === 'verified');
  const pendingPins = pinCodes.filter((p) => p.verificationStatus !== 'verified');
  const activeAssignments = assignments.filter((a) => a.active);

  const directionStats = MTMC_DIRECTIONS.map((d) => {
    const dirNodes = leafNodes.filter((l) => l.direction === d.id);
    const dirProps = mtmcProps.filter((p) => p.direction === d.id);
    return {
      direction: d.id,
      title: d.title,
      shortTitle: d.shortTitle,
      color: d.color,
      isOutsideCorp: Boolean(d.isOutsideCorp),
      totalNodes: dirNodes.length,
      localities: dirNodes.filter((l) => l.level === 'locality').length,
      verified: dirNodes.filter((l) => l.verificationStatus === 'verified').length,
      pending: dirNodes.filter((l) => l.verificationStatus === 'pending_verification').length,
      withGps: dirNodes.filter((l) => l.lat !== undefined && l.lng !== undefined).length,
      properties: dirProps.length,
    };
  });

  const gisCompletionPct =
    leafNodes.length > 0
      ? Math.round((withVerifiedCentroid.length / leafNodes.length) * 100)
      : 0;

  return {
    totalActiveNodes: activeLocs.length,
    totalLeafNodes: leafNodes.length,
    totalLocalities: localities.length,
    coreLocalities: coreLocalities.length,
    greaterLocalities: greaterLocalities.length,
    totalNeighbourhoods: neighbourhoods.length,
    totalColonies: colonies.length,
    totalLayouts: layouts.length,
    totalStreets: streets.length,
    verifiedCount: verifiedLocations.length,
    pendingCount: pendingLocations.length,
    inactiveCount: inactiveLocations.length,
    totalWards: wards.length,
    wardsWithBoundaryText: wardsWithBoundaryText.length,
    wardsPendingImport: wardsPendingImport.length,
    wardsWithGis: wardsWithGis.length,
    totalPinCodes: pinCodes.length,
    verifiedPins: verifiedPins.length,
    pendingPins: pendingPins.length,
    activeProperties: mtmcProps.length,
    activeAgents: activeAssignments.length,
    gisCompletionPct,
    withVerifiedCentroid: withVerifiedCentroid.length,
    missingGps,
    missingPin,
    coreWithoutWard,
    orphanParents,
    duplicateSlugs,
    duplicateNames,
    propsInvalidLocation,
    directionStats,
  };
}
