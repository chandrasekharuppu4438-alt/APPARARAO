import { REGIONAL_CITIES_BATCH_2 } from './regionalCitiesBatch2';

export type RegionalAdminType = 'municipality' | 'nagar_panchayat' | 'gram_panchayat';

export type RegionalDirection =
  | 'central'
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'northeast'
  | 'northwest'
  | 'southeast'
  | 'southwest'
  | 'growth_corridors';

export type RegionalCoordStatus =
  | 'VERIFIED_CENTROID'
  | 'VERIFIED_BOUNDARY'
  | 'APPROXIMATE_MARKER'
  | 'PENDING_GIS_VERIFICATION';

export type RegionalLevel =
  | 'state'
  | 'district'
  | 'revenue_division'
  | 'mandal'
  | 'gram_panchayat'
  | 'revenue_village'
  | 'city'
  | 'corporation'
  | 'municipality'
  | 'nagar_panchayat'
  | 'direction'
  | 'ward'
  | 'locality'
  | 'neighbourhood'
  | 'colony'
  | 'layout'
  | 'street';

export interface RegionalDirectionMeta {
  id: RegionalDirection;
  title: string;
  shortTitle: string;
  color: string;
  description: string;
}

export const REGIONAL_DIRECTIONS: RegionalDirectionMeta[] = [
  {
    id: 'central',
    title: 'Central Core',
    shortTitle: 'Central',
    color: '#0B2545',
    description: 'Primary commercial bazaar, railway/bus hub, and core town wards.',
  },
  {
    id: 'north',
    title: 'North Sector',
    shortTitle: 'North',
    color: '#0284C7',
    description: 'Northern urban wards, residential colonies, and highway approaches.',
  },
  {
    id: 'south',
    title: 'South Sector',
    shortTitle: 'South',
    color: '#059669',
    description: 'Southern residential belts, institutional zones, and coastal/rural roads.',
  },
  {
    id: 'east',
    title: 'East Sector',
    shortTitle: 'East',
    color: '#D97706',
    description: 'Eastern settlements, canal corridors, and expansion pockets.',
  },
  {
    id: 'west',
    title: 'West Sector',
    shortTitle: 'West',
    color: '#7C3AED',
    description: 'Western neighbourhoods, industrial edges, and linking corridors.',
  },
  {
    id: 'northeast',
    title: 'Northeast',
    shortTitle: 'Northeast',
    color: '#0891B2',
    description: 'Northeast residential pockets and transit routes.',
  },
  {
    id: 'northwest',
    title: 'Northwest',
    shortTitle: 'Northwest',
    color: '#4F46E5',
    description: 'Northwest layouts and highway-facing growth strips.',
  },
  {
    id: 'southeast',
    title: 'Southeast',
    shortTitle: 'Southeast',
    color: '#0D9488',
    description: 'Southeast colonies, agricultural edges, and plot ventures.',
  },
  {
    id: 'southwest',
    title: 'Southwest',
    shortTitle: 'Southwest',
    color: '#B45309',
    description: 'Southwest settlements and feeder-road markets.',
  },
  {
    id: 'growth_corridors',
    title: 'Greater Growth Corridors',
    shortTitle: 'Corridors',
    color: '#475569',
    description: 'Surrounding market towns, villages & corridors outside the core local body.',
  },
];

export interface RegionalLocationNode {
  id: string;
  citySlug: string;
  name: string;
  altNames?: string[];
  slug: string;
  parentId?: string;
  level: RegionalLevel;
  state: string;
  district: string;
  revenueDivision?: string;
  mandal?: string;
  gramPanchayat?: string;
  revenueVillage?: string;
  city: string;
  adminType: RegionalAdminType;
  corporationClass: string;
  direction: RegionalDirection;
  wardRef?: string;
  pinCode?: string;
  pinCodes?: string[];
  lat?: number;
  lng?: number;
  coordinateStatus: RegionalCoordStatus;
  gisBoundaryRef?: string;
  source?: string;
  verificationStatus: 'verified' | 'pending_verification' | 'rejected';
  active: boolean;
  summary?: string;
  batchId?: string;
}

export interface RegionalWardRecord {
  id: string;
  citySlug: string;
  wardNumber: number;
  label: string;
  gazetteRef: string;
  northBoundary?: string;
  southBoundary?: string;
  eastBoundary?: string;
  westBoundary?: string;
  originalText: string;
  mentionedReferences?: string[];
  linkedLocalityIds?: string[];
  spatialBoundaryStatus: 'VERIFIED_BOUNDARY' | 'PENDING_GIS_VERIFICATION';
  verificationStatus: 'verified' | 'pending_gazette_import' | 'pending_verification';
}

export interface RegionalPinRecord {
  id: string;
  citySlug: string;
  pinCode: string;
  postOffice: string;
  deliveryAreas?: string[];
  source: string;
  verifiedDate?: string;
  verificationStatus: 'verified' | 'pending_verification';
}

export interface RegionalSeedItem {
  name: string;
  direction: RegionalDirection;
  scope: 'core' | 'greater';
  level: RegionalLevel;
  pinCode?: string;
  summary: string;
  lat?: number;
  lng?: number;
  coordinateStatus?: RegionalCoordStatus;
  wardRef?: string;
  revenueVillage?: string;
  gramPanchayat?: string;
}

export interface RegionalLgdEntry {
  name: string;
  code?: string;
}

export interface RegionalLgdInfo {
  subDistrictLgd?: string;
  mandalPanchayatLgd?: string;
  primaryGpLgd?: string;
  primaryVillageLgd?: string;
  revenueVillageCount?: number;
  gramPanchayatCount?: number;
  panchayatWardNote?: string;
  revenueVillages?: RegionalLgdEntry[];
  gramPanchayats?: RegionalLgdEntry[];
  reconciliationNote?: string;
}

export interface RegionalCityConfig {
  code: string;
  slug: string;
  name: string;
  shortName: string;
  state: string;
  district: string;
  revenueDivision?: string;
  mandal?: string;
  adminType: RegionalAdminType;
  bodyName: string;
  coreClass: string;
  coreLabel: string;
  greaterClass: string;
  greaterLabel: string;
  expectedWardCount: number | null;
  wardNote: string;
  gazetteRef?: string;
  gazetteUrl?: string;
  gazetteDate?: string;
  rocNo?: string;
  oldWardNote?: string;
  directoryRefs: string[];
  lgdInfo?: RegionalLgdInfo;
  center: { lat: number; lng: number };
  defaultZoom: number;
  accentColor: string;
  pinCodes: Array<{
    pinCode: string;
    postOffice: string;
    deliveryAreas: string[];
    source: string;
    verificationStatus: 'verified' | 'pending_verification';
  }>;
  seedItems: RegionalSeedItem[];
}

export function slugifyRegional(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

const VERIFIED_DATE = '2026-12-31';

export const REGIONAL_CITIES: RegionalCityConfig[] = [
  // CITY 04: TENALI (52 Wards)
  {
    code: 'CITY 04',
    slug: 'tenali',
    name: 'Tenali',
    shortName: 'Tenali',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    adminType: 'municipality',
    bodyName: 'Tenali Municipality',
    coreClass: 'TENALI_MUNICIPAL_CORE',
    coreLabel: 'Tenali Municipal Core',
    greaterClass: 'GREATER_TENALI_PROPERTY_MARKET',
    greaterLabel: 'Greater Tenali Market',
    expectedWardCount: 52,
    wardNote: 'Official 52-ward delimitation (AP Weekly Gazette 19 Aug 2026).',
    gazetteRef: 'AP Weekly Gazette 19 Aug 2026 · Roc.No.272/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-19.428/',
    gazetteDate: '19 Aug 2026',
    rocNo: 'Roc.No.272/2026/G1',
    directoryRefs: ['https://guntur.ap.gov.in/std-pin-codes/'],
    center: { lat: 16.239, lng: 80.645 },
    defaultZoom: 13,
    accentColor: '#0284C7',
    pinCodes: [
      {
        pinCode: '522201',
        postOffice: 'Tenali Head Post Office',
        deliveryAreas: ['Tenali Main Town', 'Bose Road', 'Nehru Road', 'Devi Chowk', 'Gandhi Chowk'],
        source: 'India Post / Guntur District PIN Reference',
        verificationStatus: 'verified',
      },
      {
        pinCode: '522202',
        postOffice: 'Tenali Sub Office (522202)',
        deliveryAreas: ['Chinnaravuru', 'Ithanagar', 'Tenali Expansion Sectors'],
        source: 'India Post PIN Reference (verify exact street limits)',
        verificationStatus: 'pending_verification',
      },
    ],
    seedItems: [
      { name: 'Tenali Main Market', direction: 'central', scope: 'core', level: 'locality', pinCode: '522201', lat: 16.239, lng: 80.645, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Primary commercial bazaar and retail core of Tenali Municipality.' },
      { name: 'Bose Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522201', summary: 'Major commercial artery in Central Tenali.' },
      { name: 'Nehru Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522201', summary: 'Key retail and mixed-use corridor connecting town chowks.' },
      { name: 'Devi Chowk', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522201', summary: 'Central landmark junction with steady commercial demand.' },
      { name: 'Gandhi Chowk', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522201', summary: 'Historic commercial centre in core Tenali.' },
      { name: 'Lingarao Centre', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522201', summary: 'Well-connected urban node with apartments and shops.' },
      { name: 'Town Hall Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522201', summary: 'Civic and residential pocket near Tenali town center.' },
      { name: 'Tenali Railway Station Area', direction: 'central', scope: 'core', level: 'locality', pinCode: '522201', summary: 'Transit-oriented hub on the Vijayawada–Guntur–Chennai rail line.' },
      { name: 'Old Tenali', direction: 'west', scope: 'core', level: 'locality', pinCode: '522201', summary: 'Established residential neighbourhood in western Tenali.' },
      { name: 'Ithanagar', direction: 'north', scope: 'core', level: 'locality', pinCode: '522202', summary: 'Growing residential locality in northern Tenali.' },
      { name: 'Chinnaravuru', direction: 'east', scope: 'core', level: 'locality', pinCode: '522202', summary: 'Major residential suburb adjacent to Chinnaravuru Railway Station.' },
      { name: 'Chinnaravuru Railway Station Area', direction: 'east', scope: 'core', level: 'neighbourhood', pinCode: '522202', summary: 'Rail-linked eastern pocket supporting residential demand.' },
      { name: 'Ramaswamypeta', direction: 'north', scope: 'core', level: 'locality', pinCode: '522201', summary: 'Residential colony zone in Tenali urban limits.' },
      { name: 'Somasundharapalam', direction: 'south', scope: 'core', level: 'locality', pinCode: '522201', summary: 'Southern residential settlement near canal belt.' },
      { name: 'VSR & NVR College Area', direction: 'northeast', scope: 'core', level: 'neighbourhood', pinCode: '522201', summary: 'Education hub driving apartment and rental housing.' },
      { name: 'Pinapadu', direction: 'west', scope: 'greater', level: 'locality', summary: 'Surrounding residential & plotting locality; verify municipal ward boundary.' },
      { name: 'Pedaravuru', direction: 'east', scope: 'greater', level: 'locality', summary: 'Nearby village corridor east of Tenali.' },
      { name: 'Nelapadu', direction: 'northwest', scope: 'greater', level: 'locality', summary: 'Surrounding market village corridor near Tenali.' },
      { name: 'Telaprolu', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer growth-corridor market candidate.' },
      { name: 'Jagadiguntapalem', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding settlement linked to Tenali real estate.' },
      { name: 'Burripalem Road Corridor', direction: 'southeast', scope: 'greater', level: 'layout', summary: 'Emerging plotting and residential road corridor.' },
      { name: 'Repalle Road Corridor', direction: 'south', scope: 'greater', level: 'layout', summary: 'Highway growth belt linking Tenali toward Repalle.' },
      { name: 'Guntur–Tenali Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Prime inter-city connectivity corridor toward Guntur.' },
      { name: 'Vijayawada–Tenali Road Corridor', direction: 'north', scope: 'greater', level: 'layout', summary: 'High-growth commuter belt linking Tenali toward Vijayawada.' },
    ],
  },

  // CITY 05: REPALLE (36 Wards)
  {
    code: 'CITY 05',
    slug: 'repalle',
    name: 'Repalle',
    shortName: 'Repalle',
    state: 'Andhra Pradesh',
    district: 'Bapatla',
    adminType: 'municipality',
    bodyName: 'Repalle Municipality',
    coreClass: 'REPALLE_MUNICIPAL_CORE',
    coreLabel: 'Repalle Municipal Core',
    greaterClass: 'GREATER_REPALLE_PROPERTY_MARKET',
    greaterLabel: 'Greater Repalle Market',
    expectedWardCount: 36,
    wardNote: 'Official 36-ward delimitation (AP Weekly Gazette 22 Aug 2026, #451).',
    gazetteRef: 'AP Weekly Gazette 22 Aug 2026 (#451) · Roc.No.458/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-22.451/',
    gazetteDate: '22 Aug 2026',
    rocNo: 'Roc.No.458/2026/G1',
    directoryRefs: ['https://bapatla.ap.gov.in/std-pin-codes/'],
    center: { lat: 16.0192, lng: 80.8314 },
    defaultZoom: 13,
    accentColor: '#059669',
    pinCodes: [
      {
        pinCode: '522265',
        postOffice: 'Repalle Post Office',
        deliveryAreas: ['Repalle Main Town', 'Railway Station', 'Bus Stand', 'Main Market'],
        source: 'India Post / Bapatla District PIN Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Repalle Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522265', lat: 16.0192, lng: 80.8314, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Commercial and administrative center of Repalle Municipality.' },
      { name: 'Repalle Main Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522265', summary: 'Primary retail and trading market street.' },
      { name: 'Main Road Commercial Belt', direction: 'central', scope: 'core', level: 'street', pinCode: '522265', summary: 'Key commercial corridor for shops and offices.' },
      { name: 'Repalle Railway Station Area', direction: 'north', scope: 'core', level: 'locality', pinCode: '522265', summary: 'Rail terminus linking Repalle with Tenali and Guntur.' },
      { name: 'Repalle Bus Stand Area', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522265', summary: 'Central public transport interchange.' },
      { name: 'Chittivari Veedhi', direction: 'central', scope: 'core', level: 'street', pinCode: '522265', summary: 'Traditional residential street in core Repalle.' },
      { name: 'Ura Cheruvu Area', direction: 'east', scope: 'core', level: 'neighbourhood', pinCode: '522265', summary: 'Water-body adjacent residential pocket.' },
      { name: 'Penumudi Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Eastward link toward Penumudi bridge & Krishna riverfront.' },
      { name: 'Repalle–Peteru Road Corridor', direction: 'south', scope: 'greater', level: 'layout', summary: 'Residential & agricultural growth strip toward Peteru.' },
      { name: 'Peteru', direction: 'south', scope: 'greater', level: 'locality', summary: 'Surrounding village market south of Repalle town.' },
      { name: 'Karumuru', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding rural settlement connected to Repalle.' },
      { name: 'Morlavaripalem', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer residential & agricultural land market.' },
      { name: 'Vejendla Varilanka', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village candidate pending core ward check.' },
    ],
  },

  // CITY 06 / CITY 30: BAPATLA (44 Wards)
  {
    code: 'CITY 30 · 44W',
    slug: 'bapatla',
    name: 'Bapatla',
    shortName: 'Bapatla',
    state: 'Andhra Pradesh',
    district: 'Bapatla',
    revenueDivision: 'Bapatla',
    mandal: 'Bapatla',
    adminType: 'municipality',
    bodyName: 'Bapatla Municipality',
    coreClass: 'BAPATLA_MUNICIPAL_CORE',
    coreLabel: 'Bapatla Municipal Core',
    greaterClass: 'GREATER_BAPATLA_PROPERTY_MARKET',
    greaterLabel: 'Greater Bapatla Market',
    expectedWardCount: 44,
    wardNote: 'Official 44-ward delimitation (AP Weekly Gazette 21 Oct 2026, G.671; supersedes old 34-ward structure). Kept separate from rural Bapatla Mandal villages.',
    gazetteRef: 'AP Weekly Gazette 21 Oct 2026 (G.671) · Roc.No.656/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.671/',
    gazetteDate: '21 Oct 2026',
    rocNo: 'Roc.No.656/2026/G1',
    oldWardNote: 'Old 34-ward arrangement superseded by 44-ward October 2026 Gazette notification.',
    directoryRefs: [
      'https://bapatla.ap.gov.in/std-pin-codes/',
      'https://bapatla.ap.gov.in/public-utility/head-post-office-bapatla/',
      'https://bapatla.ap.gov.in/public-utility-category/municipality/',
    ],
    lgdInfo: {
      primaryGpLgd: '251760 (Municipality LGD — pending live verification)',
      reconciliationNote:
        'Secondary LGD-indexed listing identifies Bapatla Municipality code 251760 (PENDING_VERIFICATION). Do not confuse Bapatla Municipality boundary with rural Bapatla Mandal villages.',
    },
    center: { lat: 15.9044, lng: 80.4675 },
    defaultZoom: 13,
    accentColor: '#0891B2',
    pinCodes: [
      {
        pinCode: '522101',
        postOffice: 'Bapatla Head Post Office (GBC Road, Maddiboinavaripalem)',
        deliveryAreas: ['Bapatla Main Town', 'GBC Road', 'Maddiboinavaripalem', 'Suryalanka Road'],
        source: 'Bapatla District Official Portal & India Post',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Bapatla Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522101', lat: 15.9044, lng: 80.4675, coordinateStatus: 'VERIFIED_CENTROID', summary: 'District headquarters and municipal core of Bapatla.' },
      { name: 'East Bapatla', direction: 'east', scope: 'core', level: 'locality', pinCode: '522101', summary: 'Established residential area east of town center.' },
      { name: 'West Bapatla', direction: 'west', scope: 'core', level: 'locality', pinCode: '522101', summary: 'Residential and institutional west zone.' },
      { name: 'Maddiboinavaripalem', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522101', summary: 'Key hub hosting Bapatla Head Post Office on GBC Road.' },
      { name: 'GBC Road Corridor', direction: 'central', scope: 'core', level: 'street', pinCode: '522101', summary: 'Guntur–Bapatla–Chirala highway retail and plot belt.' },
      { name: 'Bapatla Railway Station Area', direction: 'north', scope: 'core', level: 'locality', pinCode: '522101', summary: 'Mainline station linking Vijayawada and Chennai.' },
      { name: 'Bapatla Bus Stand Area', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522101', summary: 'Central district transit node.' },
      { name: 'Bapatla Main Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522101', summary: 'Commercial bazaar serving the town and coastal belt.' },
      { name: 'Nandiraju Thota', direction: 'south', scope: 'core', level: 'locality', pinCode: '522101', summary: 'Residential locality in southern Bapatla.' },
      { name: 'Hyderpeta', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522101', summary: 'Core town residential pocket.' },
      { name: 'Engineering College Road', direction: 'west', scope: 'core', level: 'street', pinCode: '522101', summary: 'Student housing and apartment corridor near BEC.' },
      { name: 'Suryalanka Road Corridor', direction: 'southeast', scope: 'greater', level: 'layout', summary: 'Coastal tourism and resort-plot growth belt toward Suryalanka Beach.' },
      { name: 'Jammulapalem', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village market outside confirmed core.' },
      { name: 'Kondubotlavaripalem', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby settlement in Greater Bapatla market.' },
      { name: 'NH-216 Coastal Corridor', direction: 'south', scope: 'greater', level: 'layout', summary: 'Highway frontage land and commercial plot corridor.' },
    ],
  },

  // CITY 07: PONNUR (40 Wards)
  {
    code: 'CITY 07',
    slug: 'ponnur',
    name: 'Ponnur',
    shortName: 'Ponnur',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    adminType: 'municipality',
    bodyName: 'Ponnur Municipality',
    coreClass: 'PONNUR_MUNICIPAL_CORE',
    coreLabel: 'Ponnur Municipal Core',
    greaterClass: 'GREATER_PONNUR_PROPERTY_MARKET',
    greaterLabel: 'Greater Ponnur Market',
    expectedWardCount: 40,
    wardNote: 'Official 40-ward delimitation (AP Gazette 17 Oct 2026, G.653).',
    gazetteRef: 'AP Gazette 17 Oct 2026 (G.653) · Roc.No.224/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-17.653/',
    gazetteDate: '17 Oct 2026',
    rocNo: 'Roc.No.224/2026/G1',
    directoryRefs: ['https://guntur.ap.gov.in/std-pin-codes/'],
    center: { lat: 16.0684, lng: 80.5522 },
    defaultZoom: 13,
    accentColor: '#7C3AED',
    pinCodes: [
      {
        pinCode: '522124',
        postOffice: 'Ponnur Post Office',
        deliveryAreas: ['Ponnur Main Town', 'Nidubrolu', 'GBC Road', 'Railway Station'],
        source: 'India Post / Guntur District PIN Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Ponnur Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522124', lat: 16.0684, lng: 80.5522, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Primary town center and civic hub of Ponnur Municipality.' },
      { name: 'Nidubrolu', direction: 'east', scope: 'core', level: 'locality', pinCode: '522124', summary: 'Major twin-town residential & station belt in Ponnur.' },
      { name: 'Bhavanagar Colony', direction: 'north', scope: 'core', level: 'colony', pinCode: '522124', summary: 'Established residential colony inside Ponnur.' },
      { name: 'Srirangapuram', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522124', summary: 'Core residential area in Ponnur urban limit.' },
      { name: 'GBC Road Ponnur', direction: 'central', scope: 'core', level: 'street', pinCode: '522124', summary: 'Main Guntur–Bapatla–Chirala highway corridor.' },
      { name: 'Ponnur Railway Station Area', direction: 'east', scope: 'core', level: 'locality', pinCode: '522124', summary: 'Key rail connectivity hub (Nidubrolu station).' },
      { name: 'Ponnur Bus Stand & Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522124', summary: 'Central market and transport junction.' },
      { name: 'College Road Ponnur', direction: 'west', scope: 'core', level: 'street', pinCode: '522124', summary: 'Educational corridor with residential demand.' },
      { name: 'Kattempudi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding market village near Ponnur.' },
      { name: 'Kondamudi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby rural settlement in Greater Ponnur.' },
      { name: 'Chintalapudi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village market candidate.' },
      { name: 'Mulukuduru', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer village & agricultural belt.' },
      { name: 'Doppalapudi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby village corridor.' },
      { name: 'Mannava', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding agricultural & plotting belt.' },
      { name: 'Brahmanakoduru', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Regional village hub near Ponnur.' },
      { name: 'Patchalatadiparru', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer rural settlement in Ponnur market.' },
    ],
  },

  // CITY 08: NARASARAOPET (48 Wards)
  {
    code: 'CITY 08',
    slug: 'narasaraopet',
    name: 'Narasaraopet',
    shortName: 'Narasaraopet',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Narasaraopet Municipality',
    coreClass: 'NARASARAOPET_MUNICIPAL_CORE',
    coreLabel: 'Narasaraopet Municipal Core',
    greaterClass: 'GREATER_NARASARAOPET_PROPERTY_MARKET',
    greaterLabel: 'Greater Narasaraopet Market',
    expectedWardCount: 48,
    wardNote: 'Official 48-ward delimitation (AP Gazette 21 Oct 2026, G.669; supersedes outdated 34-ward LGD count).',
    gazetteRef: 'AP Gazette 21 Oct 2026 (G.669) · Roc.No.1258/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-10-21.669/',
    gazetteDate: '21 Oct 2026',
    rocNo: 'Roc.No.1258/2026/G1',
    oldWardNote: 'Outdated 34-ward LGD count superseded by 48-ward Gazette notification.',
    directoryRefs: ['https://palnadu.ap.gov.in/notice/narasaraopet-municipality-wards-gazette/'],
    center: { lat: 16.2364, lng: 80.0547 },
    defaultZoom: 13,
    accentColor: '#D97706',
    pinCodes: [
      {
        pinCode: '522601',
        postOffice: 'Narasaraopet Head Post Office',
        deliveryAreas: ['Narasaraopet Main Town', 'Arundelpet', 'Barampet', 'Station Road', 'Main Market'],
        source: 'India Post / Palnadu District Reference',
        verificationStatus: 'verified',
      },
      {
        pinCode: '522602',
        postOffice: 'Narasaraopet Sub Office (522602)',
        deliveryAreas: ['Outer Narasaraopet / Sub-Office delivery zones'],
        source: 'India Post PIN Reference (verify exact street limits)',
        verificationStatus: 'pending_verification',
      },
    ],
    seedItems: [
      { name: 'Narasaraopet Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522601', lat: 16.2364, lng: 80.0547, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Palnadu district headquarters and prime commercial core.' },
      { name: 'Arundelpet', direction: 'central', scope: 'core', level: 'locality', pinCode: '522601', summary: 'Well-known residential & commercial locality in core town.' },
      { name: 'Barampet', direction: 'west', scope: 'core', level: 'locality', pinCode: '522601', summary: 'Major residential zone in western Narasaraopet.' },
      { name: 'Chakiralamitta', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522601', summary: 'Central neighbourhood near main urban corridors.' },
      { name: 'Station Road & Railway Station', direction: 'north', scope: 'core', level: 'locality', pinCode: '522601', summary: 'Transit and commercial corridor serving the rail line.' },
      { name: 'Bus Stand & Main Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522601', summary: 'High-footfall commercial hub in district headquarters.' },
      { name: 'Stadium Area', direction: 'east', scope: 'core', level: 'neighbourhood', pinCode: '522601', summary: 'Residential & civic belt near town stadium.' },
      { name: 'B.C. Colony', direction: 'south', scope: 'core', level: 'colony', pinCode: '522601', summary: 'Established colony in Narasaraopet.' },
      { name: 'Aarama Kshetram Area', direction: 'southeast', scope: 'core', level: 'neighbourhood', pinCode: '522601', summary: 'Residential growth pocket in southeastern town.' },
      { name: 'Sai Homes & Substation Area', direction: 'northeast', scope: 'core', level: 'colony', pinCode: '522601', summary: 'Developing housing colony zone.' },
      { name: 'Issapalem', direction: 'north', scope: 'greater', level: 'locality', summary: 'Nearby settlement north of core town; verify ward boundary.' },
      { name: 'Sattenapalli Road Corridor', direction: 'north', scope: 'greater', level: 'layout', summary: 'Major highway corridor linking toward Sattenapalle.' },
      { name: 'Vinukonda Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Plotting & commercial belt heading west.' },
      { name: 'Chilakaluripet Road Corridor', direction: 'south', scope: 'greater', level: 'layout', summary: 'High-potential link toward NH-16 & Chilakaluripet.' },
      { name: 'Guntur Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Prime eastbound highway growth corridor toward Guntur.' },
    ],
  },

  // CITY 09: CHILAKALURIPET (48 Wards)
  {
    code: 'CITY 09',
    slug: 'chilakaluripet',
    name: 'Chilakaluripet',
    shortName: 'Chilakaluripet',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Chilakaluripet Municipality',
    coreClass: 'CHILAKALURIPET_MUNICIPAL_CORE',
    coreLabel: 'Chilakaluripet Municipal Core',
    greaterClass: 'GREATER_CHILAKALURIPET_PROPERTY_MARKET',
    greaterLabel: 'Greater Chilakaluripet Market',
    expectedWardCount: 48,
    wardNote: 'Official 48-ward delimitation (AP Gazette 17 Sep 2026, #564; supersedes outdated 38-ward count).',
    gazetteRef: 'AP Gazette 17 Sep 2026 (#564) · Roc.No.125/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-17.564/',
    gazetteDate: '17 Sep 2026',
    rocNo: 'Roc.No.125/2026/G1',
    oldWardNote: 'Outdated 38-ward count superseded by 48-ward Gazette notification.',
    directoryRefs: [],
    center: { lat: 16.0892, lng: 80.1672 },
    defaultZoom: 13,
    accentColor: '#DC2626',
    pinCodes: [
      {
        pinCode: '522616',
        postOffice: 'Chilakaluripet Post Office',
        deliveryAreas: ['Main Town', 'Purushothapatnam', 'Rajapet', 'Pandaripuram', 'N.R.T. Centre'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Chilakaluripet Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522616', lat: 16.0892, lng: 80.1672, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Primary commercial & NH-16 trading town in Palnadu.' },
      { name: 'N.R.T. Centre', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522616', summary: 'Flagship town junction and high-value retail zone.' },
      { name: 'Purushothapatnam', direction: 'east', scope: 'core', level: 'locality', pinCode: '522616', summary: 'Major residential locality near NH-16 corridor.' },
      { name: 'Rajapet', direction: 'west', scope: 'core', level: 'locality', pinCode: '522616', summary: 'Established residential neighbourhood in town.' },
      { name: 'Pandaripuram', direction: 'north', scope: 'core', level: 'locality', pinCode: '522616', summary: 'Popular colony with apartment and plot demand.' },
      { name: 'Main Market & Bus Stand', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522616', summary: 'Core transit and commercial market hub.' },
      { name: 'Govt Hospital & College Road', direction: 'south', scope: 'core', level: 'street', pinCode: '522616', summary: 'Institutional & residential belt.' },
      { name: 'Prakasam Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522616', summary: 'Commercial main street in Chilakaluripet.' },
      { name: 'NH-16 Highway Belt', direction: 'east', scope: 'greater', level: 'layout', summary: 'Six-lane Golden Quadrilateral commercial & logistics corridor.' },
      { name: 'Guntur Road Corridor', direction: 'northeast', scope: 'greater', level: 'layout', summary: 'Major expansion belt toward Guntur.' },
      { name: 'Narasaraopet Road Corridor', direction: 'northwest', scope: 'greater', level: 'layout', summary: 'Inter-town residential & plotting link toward Narasaraopet.' },
      { name: 'Vinukonda Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Westbound growth corridor toward Vinukonda.' },
    ],
  },

  // CITY 10: SATTENAPALLE (36 Wards)
  {
    code: 'CITY 10',
    slug: 'sattenapalle',
    name: 'Sattenapalle',
    shortName: 'Sattenapalle',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Sattenapalle Municipality',
    coreClass: 'SATTENAPALLE_MUNICIPAL_CORE',
    coreLabel: 'Sattenapalle Municipal Core',
    greaterClass: 'GREATER_SATTENAPALLE_PROPERTY_MARKET',
    greaterLabel: 'Greater Sattenapalle Market',
    expectedWardCount: 36,
    wardNote: 'Official 36-ward delimitation (AP Gazette 14 Sep 2026, G.545; supersedes outdated 31-ward count).',
    gazetteRef: 'AP Gazette 14 Sep 2026 (G.545) · Roc.No.647/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.545/',
    gazetteDate: '14 Sep 2026',
    rocNo: 'Roc.No.647/2026/G1',
    oldWardNote: 'Outdated 31-ward count superseded by 36-ward Gazette notification.',
    directoryRefs: [],
    center: { lat: 16.3962, lng: 80.1497 },
    defaultZoom: 13,
    accentColor: '#0D9488',
    pinCodes: [
      {
        pinCode: '522403',
        postOffice: 'Sattenapalle Post Office',
        deliveryAreas: ['Main Town', 'Old Sattenapalle', 'New Sattenapalle', 'Market Street'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Sattenapalle Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522403', lat: 16.3962, lng: 80.1497, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Primary civic and trading center of Sattenapalle Municipality.' },
      { name: 'Old Sattenapalle', direction: 'west', scope: 'core', level: 'locality', pinCode: '522403', summary: 'Established core town residential quarter.' },
      { name: 'New Sattenapalle', direction: 'east', scope: 'core', level: 'locality', pinCode: '522403', summary: 'Expanding housing & plot layouts zone.' },
      { name: 'Main Road & Market Street', direction: 'central', scope: 'core', level: 'street', pinCode: '522403', summary: 'Commercial retail core of Sattenapalle.' },
      { name: 'Railway Station & Bus Stand', direction: 'north', scope: 'core', level: 'locality', pinCode: '522403', summary: 'Rail and highway transit junction.' },
      { name: 'Govt Hospital & College Road', direction: 'south', scope: 'core', level: 'street', pinCode: '522403', summary: 'Institutional & residential hub.' },
      { name: 'Guntur Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Major highway belt connecting Sattenapalle toward Guntur.' },
      { name: 'Amaravathi Road Corridor', direction: 'northeast', scope: 'greater', level: 'layout', summary: 'High-interest growth link toward Amaravati / CRDA.' },
      { name: 'Piduguralla Road Corridor', direction: 'northwest', scope: 'greater', level: 'layout', summary: 'Highway corridor heading northwest toward Piduguralla.' },
      { name: 'Narasaraopet Road Corridor', direction: 'south', scope: 'greater', level: 'layout', summary: 'Southbound link toward district HQ Narasaraopet.' },
      { name: 'Macherla Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Western corridor linking Palnadu towns.' },
    ],
  },

  // CITY 11: VINUKONDA (36 Wards)
  {
    code: 'CITY 11',
    slug: 'vinukonda',
    name: 'Vinukonda',
    shortName: 'Vinukonda',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Vinukonda Municipality',
    coreClass: 'VINUKONDA_MUNICIPAL_CORE',
    coreLabel: 'Vinukonda Municipal Core',
    greaterClass: 'GREATER_VINUKONDA_PROPERTY_MARKET',
    greaterLabel: 'Greater Vinukonda Market',
    expectedWardCount: 36,
    wardNote: 'Official 36-ward delimitation (AP Gazette 15 Sep 2026, G.563; supersedes outdated 32-ward count).',
    gazetteRef: 'AP Gazette 15 Sep 2026 (G.563) · Roc.No.166/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-15.563/',
    gazetteDate: '15 Sep 2026',
    rocNo: 'Roc.No.166/2026/G1',
    oldWardNote: 'Outdated 32-ward count superseded by 36-ward Gazette notification.',
    directoryRefs: [],
    center: { lat: 16.05, lng: 79.75 },
    defaultZoom: 13,
    accentColor: '#4F46E5',
    pinCodes: [
      {
        pinCode: '522647',
        postOffice: 'Vinukonda Post Office',
        deliveryAreas: ['Main Town', 'Old Vinukonda', 'New Vinukonda', 'NRT Road'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Vinukonda Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522647', lat: 16.05, lng: 79.75, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Strategic junction town in southwestern Palnadu.' },
      { name: 'Old Vinukonda', direction: 'west', scope: 'core', level: 'locality', pinCode: '522647', summary: 'Traditional town core and residential zone.' },
      { name: 'New Vinukonda', direction: 'east', scope: 'core', level: 'locality', pinCode: '522647', summary: 'Newer housing layouts and commercial plots.' },
      { name: 'Punnami Towers Area', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522647', summary: 'Central landmark pocket.' },
      { name: 'NRT Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522647', summary: 'Busy retail and connectivity road.' },
      { name: 'Railway Station & Bus Stand', direction: 'north', scope: 'core', level: 'locality', pinCode: '522647', summary: 'Transit hub connecting Guntur–Dhone line.' },
      { name: 'Main Market & College Road', direction: 'central', scope: 'core', level: 'street', pinCode: '522647', summary: 'Civic, education, and commercial hub.' },
      { name: 'Guntur Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Highway link toward Narasaraopet and Guntur.' },
      { name: 'Markapur Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Westbound corridor toward Prakasam/Markapur.' },
      { name: 'Macherla Road Corridor', direction: 'northwest', scope: 'greater', level: 'layout', summary: 'Northern Palnadu highway belt.' },
    ],
  },

  // CITY 12: PIDUGURALLA (40 Wards)
  {
    code: 'CITY 12',
    slug: 'piduguralla',
    name: 'Piduguralla',
    shortName: 'Piduguralla',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Piduguralla Municipality',
    coreClass: 'PIDUGURALLA_MUNICIPAL_CORE',
    coreLabel: 'Piduguralla Municipal Core',
    greaterClass: 'GREATER_PIDUGURALLA_PROPERTY_MARKET',
    greaterLabel: 'Greater Piduguralla Market',
    expectedWardCount: 40,
    wardNote: 'Official 40-ward delimitation (AP Gazette 20 Aug 2026, G.435; supersedes outdated 33-ward count).',
    gazetteRef: 'AP Gazette 20 Aug 2026 (G.435) · Roc.No.114/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-08-20.435/',
    gazetteDate: '20 Aug 2026',
    rocNo: 'Roc.No.114/2026/G1',
    oldWardNote: 'Outdated 33-ward count superseded by 40-ward Gazette notification.',
    directoryRefs: [],
    center: { lat: 16.4804, lng: 79.8892 },
    defaultZoom: 13,
    accentColor: '#B45309',
    pinCodes: [
      {
        pinCode: '522413',
        postOffice: 'Piduguralla Post Office',
        deliveryAreas: ['Piduguralla Main Town', 'Main Market', 'Railway Station'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Piduguralla Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522413', lat: 16.4804, lng: 79.8892, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Industrial and lime/cement hub town in Palnadu.' },
      { name: 'Piduguralla Railway Station Area', direction: 'north', scope: 'core', level: 'locality', pinCode: '522413', summary: 'Major rail junction on Secunderabad–Guntur line.' },
      { name: 'Piduguralla Main Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522413', summary: 'Primary commercial market serving central Palnadu.' },
      { name: 'Sattenapalli Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Eastbound highway link toward Sattenapalle.' },
      { name: 'Narasaraopet Road Corridor', direction: 'southeast', scope: 'greater', level: 'layout', summary: 'Highway link toward district HQ Narasaraopet.' },
      { name: 'Dachepalli Road Corridor', direction: 'west', scope: 'greater', level: 'layout', summary: 'Westbound industrial corridor toward Dachepalli.' },
      { name: 'Chinaagraharam', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village candidate — verify core vs Greater jurisdiction.' },
      { name: 'Peddaagraharam', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village candidate — verify jurisdiction.' },
      { name: 'Guthikonda', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby settlement in Greater Piduguralla market.' },
      { name: 'Janapadu', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby village candidate pending ward boundary check.' },
      { name: 'Julakallu', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer agricultural & plotting market village.' },
      { name: 'Kamepalli', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village corridor.' },
      { name: 'Karalapadu', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding village corridor.' },
      { name: 'Konanki', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer settlement linked to Piduguralla.' },
      { name: 'Thummalacheruvu', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding industrial/rural village market.' },
    ],
  },

  // CITY 13: MACHERLA (36 Wards)
  {
    code: 'CITY 13',
    slug: 'macherla',
    name: 'Macherla',
    shortName: 'Macherla',
    state: 'Andhra Pradesh',
    district: 'Palnadu',
    adminType: 'municipality',
    bodyName: 'Macherla Municipality',
    coreClass: 'MACHERLA_MUNICIPAL_CORE',
    coreLabel: 'Macherla Municipal Core',
    greaterClass: 'GREATER_MACHERLA_PROPERTY_MARKET',
    greaterLabel: 'Greater Macherla Market',
    expectedWardCount: 36,
    wardNote: 'Official 36-ward delimitation (AP Gazette 15 Sep 2026, G.557; supersedes outdated 31-ward count).',
    gazetteRef: 'AP Gazette 15 Sep 2026 (G.557) · Roc.No.1253/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-15.557/',
    gazetteDate: '15 Sep 2026',
    rocNo: 'Roc.No.1253/2026/G1',
    oldWardNote: 'Outdated 31-ward count superseded by 36-ward Gazette notification.',
    directoryRefs: [],
    center: { lat: 16.48, lng: 79.43 },
    defaultZoom: 13,
    accentColor: '#1D4ED8',
    pinCodes: [
      {
        pinCode: '522426',
        postOffice: 'Macherla Post Office',
        deliveryAreas: ['Macherla Main Town', 'Nehru Nagar', 'Main Market', 'Railway Station'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Macherla Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '522426', lat: 16.48, lng: 79.43, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Western Palnadu town near Nagarjuna Sagar gateway.' },
      { name: 'Nehru Nagar', direction: 'north', scope: 'core', level: 'colony', pinCode: '522426', summary: 'Established residential colony inside Macherla.' },
      { name: 'Vigyan School Area', direction: 'east', scope: 'core', level: 'neighbourhood', pinCode: '522426', summary: 'School-adjacent residential pocket.' },
      { name: 'Bethel Church Area', direction: 'south', scope: 'core', level: 'neighbourhood', pinCode: '522426', summary: 'Well-known local landmark neighbourhood.' },
      { name: 'Kamakshi Tower Area', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '522426', summary: 'Commercial center pocket.' },
      { name: 'Chandra Vanka Vagu Belt', direction: 'west', scope: 'core', level: 'neighbourhood', pinCode: '522426', summary: 'Local water-course landmark corridor.' },
      { name: 'Macherla Railway Station & Bus Stand', direction: 'central', scope: 'core', level: 'locality', pinCode: '522426', summary: 'Rail terminus and regional bus junction.' },
      { name: 'Macherla–Guntur Road Corridor', direction: 'east', scope: 'greater', level: 'layout', summary: 'Primary eastbound highway link.' },
      { name: 'Veldurthi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding mandal market west/southwest of Macherla.' },
      { name: 'Durgi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby Palnadu market town.' },
      { name: 'Rentachintala', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Outer growth corridor town.' },
      { name: 'Gurazala', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Major neighbouring revenue division market.' },
      { name: 'Karempudi', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Nearby historic town market.' },
      { name: 'Nagarjuna Sagar Approach', direction: 'northwest', scope: 'greater', level: 'layout', summary: 'Scenic highway corridor toward Nagarjuna Sagar.' },
    ],
  },

  // CITY 14: CHIRALA (44 Wards)
  {
    code: 'CITY 14',
    slug: 'chirala',
    name: 'Chirala',
    shortName: 'Chirala',
    state: 'Andhra Pradesh',
    district: 'Bapatla',
    adminType: 'municipality',
    bodyName: 'Chirala Municipality',
    coreClass: 'CHIRALA_MUNICIPAL_CORE',
    coreLabel: 'Chirala Municipal Core',
    greaterClass: 'GREATER_CHIRALA_PROPERTY_MARKET',
    greaterLabel: 'Greater Chirala Market',
    expectedWardCount: 44,
    wardNote: 'Official 44-ward delimitation (AP Gazette 14 Sep 2026, G.527; supersedes outdated 33-ward count).',
    gazetteRef: 'AP Gazette 14 Sep 2026 (G.527) · Roc.No.1825/2026/G1',
    gazetteUrl: 'https://egazette.servantsofknowledge.in/details/in.gazette.andhra_weekly.2026-09-14.527/',
    gazetteDate: '14 Sep 2026',
    rocNo: 'Roc.No.1825/2026/G1',
    oldWardNote: 'Outdated 33-ward count superseded by 44-ward Gazette notification.',
    directoryRefs: ['https://bapatla.ap.gov.in/std-pin-codes/'],
    center: { lat: 15.8246, lng: 80.3521 },
    defaultZoom: 13,
    accentColor: '#0E7490',
    pinCodes: [
      {
        pinCode: '523155',
        postOffice: 'Chirala Post Office',
        deliveryAreas: ['Chirala Main Town', 'Perala', 'Kothapeta', 'Ipurupalem', 'Main Market'],
        source: 'India Post / Bapatla District PIN Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Chirala Main Town', direction: 'central', scope: 'core', level: 'locality', pinCode: '523155', lat: 15.8246, lng: 80.3521, coordinateStatus: 'VERIFIED_CENTROID', summary: 'Coastal textile and commercial hub of Bapatla district.' },
      { name: 'Perala', direction: 'west', scope: 'core', level: 'locality', pinCode: '523155', summary: 'Major residential & urban zone in Chirala.' },
      { name: 'Kothapeta', direction: 'central', scope: 'core', level: 'locality', pinCode: '523155', summary: 'Established core town neighbourhood.' },
      { name: 'Paparajuthota', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '523155', summary: 'Well-connected residential area.' },
      { name: 'ST Colony', direction: 'south', scope: 'core', level: 'colony', pinCode: '523155', summary: 'Residential colony inside Chirala limits.' },
      { name: 'Chirala Railway Station & Bus Stand', direction: 'central', scope: 'core', level: 'locality', pinCode: '523155', summary: 'Mainline rail and regional bus hub.' },
      { name: 'Chirala Main Market', direction: 'central', scope: 'core', level: 'neighbourhood', pinCode: '523155', summary: 'Vibrant textile & retail commercial center.' },
      { name: 'Ramapuram Beach Corridor', direction: 'southeast', scope: 'greater', level: 'layout', summary: 'Coastal resort, villa, and holiday-plot corridor.' },
      { name: 'Ipurupalem', direction: 'north', scope: 'greater', level: 'locality', summary: 'Northern residential belt; verify core ward boundary.' },
      { name: 'Jandrapeta', direction: 'southwest', scope: 'greater', level: 'locality', summary: 'Surrounding textile & housing hub.' },
      { name: 'Devarapalli', direction: 'growth_corridors', scope: 'greater', level: 'locality', summary: 'Surrounding settlement in Greater Chirala.' },
      { name: 'Vetapalem', direction: 'south', scope: 'greater', level: 'locality', summary: 'Major neighbouring market town south of Chirala.' },
      { name: 'Karamchedu', direction: 'west', scope: 'greater', level: 'locality', summary: 'Prominent neighbouring village market.' },
      { name: 'Inkollu', direction: 'west', scope: 'greater', level: 'locality', summary: 'Surrounding NH-16 belt town.' },
      { name: 'Parchur', direction: 'northwest', scope: 'greater', level: 'locality', summary: 'Mandal HQ hub connected northwest of Chirala.' },
      { name: 'Martur', direction: 'northwest', scope: 'greater', level: 'locality', summary: 'NH-16 granite & commercial hub market.' },
      { name: 'Addanki', direction: 'west', scope: 'greater', level: 'locality', summary: 'Regional town corridor west of Chirala.' },
    ],
  },

  // CITY 15: MARTUR (Gram Panchayat & Mandal HQ — NOT a Municipality!)
  {
    code: 'HUB 15 · GP',
    slug: 'martur',
    name: 'Martur',
    shortName: 'Martur (GP)',
    state: 'Andhra Pradesh',
    district: 'Bapatla',
    revenueDivision: 'Bapatla',
    mandal: 'Martur',
    adminType: 'gram_panchayat',
    bodyName: 'Martur Gram Panchayat (Mandal HQ)',
    coreClass: 'MARTUR_GRAM_PANCHAYAT_CORE',
    coreLabel: 'Martur GP Core',
    greaterClass: 'GREATER_MARTUR_PROPERTY_MARKET',
    greaterLabel: 'Greater Martur Market',
    expectedWardCount: null,
    wardNote: 'Gram Panchayat & Mandal Headquarters (NOT a municipality). Panchayat ward inventory is PENDING_VERIFICATION via LGD / AP Panchayat Raj portal.',
    directoryRefs: ['https://bapatla.ap.gov.in/tehsil/'],
    center: { lat: 15.9862, lng: 80.1041 },
    defaultZoom: 12,
    accentColor: '#15803D',
    pinCodes: [
      {
        pinCode: '523301',
        postOffice: 'Marturu Post Office',
        deliveryAreas: ['Martur Village', 'NH-16 Commercial Strip', 'Martur Mandal HQ'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Martur Village Center', direction: 'central', scope: 'core', level: 'gram_panchayat', pinCode: '523301', lat: 15.9862, lng: 80.1041, coordinateStatus: 'VERIFIED_CENTROID', gramPanchayat: 'Martur', revenueVillage: 'Martur', summary: 'Mandal Headquarters & NH-16 granite/real-estate hub (Gram Panchayat).' },
      { name: 'Bobbepalli', direction: 'north', scope: 'greater', level: 'revenue_village', revenueVillage: 'Bobbepalli', summary: 'Martur Mandal village candidate (verify GP status).' },
      { name: 'Bollapalli', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Bollapalli', summary: 'Martur Mandal village candidate.' },
      { name: 'Darsiagraharam', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Darsiagraharam', summary: 'Martur Mandal village candidate.' },
      { name: 'Dronadula', direction: 'east', scope: 'greater', level: 'revenue_village', revenueVillage: 'Dronadula', summary: 'Martur Mandal village candidate.' },
      { name: 'Jangamaheswarapuram', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Jangamaheswarapuram', summary: 'Martur Mandal village candidate.' },
      { name: 'Valaparla', direction: 'south', scope: 'greater', level: 'revenue_village', revenueVillage: 'Valaparla', summary: 'NH-16 corridor village in Martur Mandal.' },
      { name: 'Ananthavaram', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Ananthavaram', summary: 'Martur Mandal village candidate.' },
      { name: 'Konidena', direction: 'west', scope: 'greater', level: 'revenue_village', revenueVillage: 'Konidena', summary: 'Martur Mandal village candidate.' },
      { name: 'Tativaripalem', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Tativaripalem', summary: 'Martur Mandal village candidate.' },
      { name: 'Rajugaripalem', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Rajugaripalem', summary: 'Martur Mandal village candidate.' },
      { name: 'Chimmiribanda', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Chimmiribanda', summary: 'Martur Mandal village candidate.' },
      { name: 'Parchur Corridor', direction: 'east', scope: 'greater', level: 'locality', summary: 'Nearby mandal HQ market east of Martur.' },
      { name: 'Inkollu Market', direction: 'southeast', scope: 'greater', level: 'locality', summary: 'Nearby town market connected via NH-16.' },
      { name: 'Addanki Market', direction: 'south', scope: 'greater', level: 'locality', summary: 'Regional town market south of Martur.' },
    ],
  },

  // CITY 16: PARCHUR (Gram Panchayat & Mandal HQ — NOT a Municipality!)
  {
    code: 'HUB 16 · GP',
    slug: 'parchur',
    name: 'Parchur',
    shortName: 'Parchur (GP)',
    state: 'Andhra Pradesh',
    district: 'Bapatla',
    revenueDivision: 'Chirala',
    mandal: 'Parchur',
    adminType: 'gram_panchayat',
    bodyName: 'Parchur Gram Panchayat (Mandal HQ)',
    coreClass: 'PARCHUR_GRAM_PANCHAYAT_CORE',
    coreLabel: 'Parchur GP Core',
    greaterClass: 'GREATER_PARCHUR_PROPERTY_MARKET',
    greaterLabel: 'Greater Parchur Market',
    expectedWardCount: null,
    wardNote: 'Gram Panchayat & Mandal Headquarters (NOT a municipality). Research notes ~14 revenue villages & ~26 GPs pending official LGD verification. Zero municipal wards invented.',
    directoryRefs: [
      'https://bapatla.ap.gov.in/tehsil/',
      'https://villageinfo.in/andhra-pradesh/bapatla/parchur/',
      'https://villageinfo.in/andhra-pradesh/bapatla/panchayats/parchur/',
    ],
    center: { lat: 15.9756, lng: 80.2559 },
    defaultZoom: 12,
    accentColor: '#65A30D',
    pinCodes: [
      {
        pinCode: '523169',
        postOffice: 'Parchur Sub Office (SO)',
        deliveryAreas: ['Parchur Village', 'Parchur Mandal HQ'],
        source: 'India Post Reference',
        verificationStatus: 'verified',
      },
    ],
    seedItems: [
      { name: 'Parchur Village Center', direction: 'central', scope: 'core', level: 'gram_panchayat', pinCode: '523169', lat: 15.9756, lng: 80.2559, coordinateStatus: 'VERIFIED_CENTROID', gramPanchayat: 'Parchur', revenueVillage: 'Parchur', summary: 'Mandal Headquarters & agricultural trading hub (Gram Panchayat).' },
      { name: 'Adusumalle', direction: 'north', scope: 'greater', level: 'revenue_village', revenueVillage: 'Adusumalle', summary: 'Parchur Mandal revenue village candidate (verify GP status).' },
      { name: 'Bodawadamandagunta', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Bodawadamandagunta', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Chennubhotla Palem', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Chennubhotla Palem', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Cherukuru', direction: 'east', scope: 'greater', level: 'revenue_village', revenueVillage: 'Cherukuru', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Devara Palle', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Devara Palle', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Edubadu', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Edubadu', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Garnepudi', direction: 'south', scope: 'greater', level: 'revenue_village', revenueVillage: 'Garnepudi', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Gollapudi (Parchur)', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Gollapudi', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Inagallu', direction: 'west', scope: 'greater', level: 'revenue_village', revenueVillage: 'Inagallu', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Nuthalapadu', direction: 'southeast', scope: 'greater', level: 'revenue_village', revenueVillage: 'Nuthalapadu', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Ramanayapalem', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Ramanayapalem', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Upputur', direction: 'northeast', scope: 'greater', level: 'revenue_village', revenueVillage: 'Upputur', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Veeranna Palem', direction: 'growth_corridors', scope: 'greater', level: 'revenue_village', revenueVillage: 'Veeranna Palem', summary: 'Parchur Mandal revenue village candidate.' },
      { name: 'Martur Corridor', direction: 'west', scope: 'greater', level: 'locality', summary: 'Nearby NH-16 mandal hub west of Parchur.' },
      { name: 'Chirala Market Link', direction: 'southeast', scope: 'greater', level: 'locality', summary: 'Coastal municipality market linked southeast of Parchur.' },
    ],
  },
  ...REGIONAL_CITIES_BATCH_2,
];

export const REGIONAL_CITY_MAP: Record<string, RegionalCityConfig> = Object.fromEntries(
  REGIONAL_CITIES.map((c) => [c.slug, c])
);

export const REGIONAL_CITY_SLUGS = new Set(REGIONAL_CITIES.map((c) => c.slug));

export function getRegionalCity(slug: string): RegionalCityConfig | undefined {
  return REGIONAL_CITY_MAP[slug];
}

export function buildRegionalSeedLocations(city: RegionalCityConfig): RegionalLocationNode[] {
  const nodes: RegionalLocationNode[] = [];
  const stateId = `${city.slug}-st-ap`;
  const distId = `${city.slug}-dist-${slugifyRegional(city.district)}`;
  const bodyId = `${city.slug}-body`;

  nodes.push({
    id: stateId,
    citySlug: city.slug,
    name: city.state,
    slug: 'andhra-pradesh',
    level: 'state',
    state: city.state,
    district: city.district,
    city: city.name,
    adminType: city.adminType,
    corporationClass: city.coreClass,
    direction: 'central',
    coordinateStatus: 'PENDING_GIS_VERIFICATION',
    verificationStatus: 'verified',
    active: true,
    source: 'AP State Administrative Hierarchy',
  });

  nodes.push({
    id: distId,
    citySlug: city.slug,
    name: `${city.district} District`,
    slug: `${slugifyRegional(city.district)}-district`,
    parentId: stateId,
    level: 'district',
    state: city.state,
    district: city.district,
    city: city.name,
    adminType: city.adminType,
    corporationClass: city.coreClass,
    direction: 'central',
    coordinateStatus: 'PENDING_GIS_VERIFICATION',
    verificationStatus: 'verified',
    active: true,
    source: 'AP District Reorganisation Hierarchy',
  });

  let bodyParent = distId;
  if (
    (city.adminType === 'gram_panchayat' || city.adminType === 'nagar_panchayat') &&
    city.revenueDivision
  ) {
    const revId = `${city.slug}-rev-${slugifyRegional(city.revenueDivision)}`;
    nodes.push({
      id: revId,
      citySlug: city.slug,
      name: `${city.revenueDivision} Revenue Division`,
      slug: `${slugifyRegional(city.revenueDivision)}-revenue-division`,
      parentId: distId,
      level: 'revenue_division',
      state: city.state,
      district: city.district,
      revenueDivision: city.revenueDivision,
      city: city.name,
      adminType: city.adminType,
      corporationClass: city.coreClass,
      direction: 'central',
      coordinateStatus: 'PENDING_GIS_VERIFICATION',
      verificationStatus: 'verified',
      active: true,
      source: `${city.district} District Revenue Hierarchy`,
    });
    bodyParent = revId;
  }

  if (
    (city.adminType === 'gram_panchayat' || city.adminType === 'nagar_panchayat') &&
    city.mandal
  ) {
    const mandalId = `${city.slug}-mandal-${slugifyRegional(city.mandal)}`;
    nodes.push({
      id: mandalId,
      citySlug: city.slug,
      name: `${city.mandal} Mandal`,
      slug: `${slugifyRegional(city.mandal)}-mandal`,
      parentId: bodyParent,
      level: 'mandal',
      state: city.state,
      district: city.district,
      revenueDivision: city.revenueDivision,
      mandal: city.mandal,
      city: city.name,
      adminType: city.adminType,
      corporationClass: city.coreClass,
      direction: 'central',
      coordinateStatus: 'PENDING_GIS_VERIFICATION',
      verificationStatus: 'verified',
      active: true,
      source: city.directoryRefs[0] || `${city.district} District Portal`,
    });
    bodyParent = mandalId;
  }

  const bodySlugSuffix =
    city.adminType === 'municipality'
      ? 'municipality'
      : city.adminType === 'nagar_panchayat'
        ? 'nagar-panchayat'
        : 'gram-panchayat';

  nodes.push({
    id: bodyId,
    citySlug: city.slug,
    name: city.bodyName,
    slug: `${city.slug}-${bodySlugSuffix}`,
    parentId: bodyParent,
    level:
      city.adminType === 'municipality'
        ? 'municipality'
        : city.adminType === 'nagar_panchayat'
          ? 'nagar_panchayat'
          : 'gram_panchayat',
    state: city.state,
    district: city.district,
    revenueDivision: city.revenueDivision,
    mandal: city.mandal,
    city: city.name,
    adminType: city.adminType,
    corporationClass: city.coreClass,
    direction: 'central',
    lat: city.center.lat,
    lng: city.center.lng,
    coordinateStatus: 'VERIFIED_CENTROID',
    verificationStatus: 'verified',
    active: true,
    source: city.gazetteRef || 'India Post / District Portal',
    summary: city.wardNote,
  });

  // 10 Compass Direction Group nodes
  for (const dir of REGIONAL_DIRECTIONS) {
    nodes.push({
      id: `${city.slug}-dir-${dir.id}`,
      citySlug: city.slug,
      name: `${dir.title} — ${city.shortName}`,
      slug: `dir-${dir.id.replace(/_/g, '-')}`,
      parentId: bodyId,
      level: 'direction',
      state: city.state,
      district: city.district,
      revenueDivision: city.revenueDivision,
      mandal: city.mandal,
      city: city.name,
      adminType: city.adminType,
      corporationClass: dir.id === 'growth_corridors' ? city.greaterClass : city.coreClass,
      direction: dir.id,
      coordinateStatus: 'PENDING_GIS_VERIFICATION',
      verificationStatus: 'verified',
      active: true,
      summary: dir.description,
    });
  }

  // Leaf localities / corridors / revenue villages
  const seenSlugs = new Set<string>();
  for (const item of city.seedItems) {
    let leafSlug = slugifyRegional(item.name);
    if (seenSlugs.has(leafSlug)) {
      leafSlug = `${leafSlug}-${item.direction}`;
    }
    seenSlugs.add(leafSlug);
    const isCore = item.scope === 'core';
    nodes.push({
      id: `${city.slug}-loc-${leafSlug}`,
      citySlug: city.slug,
      name: item.name,
      slug: leafSlug,
      parentId: `${city.slug}-dir-${item.direction}`,
      level: item.level,
      state: city.state,
      district: city.district,
      revenueDivision: city.revenueDivision,
      mandal: city.mandal,
      gramPanchayat: item.gramPanchayat,
      revenueVillage: item.revenueVillage,
      city: city.name,
      adminType: city.adminType,
      corporationClass: isCore ? city.coreClass : city.greaterClass,
      direction: item.direction,
      wardRef: item.wardRef,
      pinCode: item.pinCode,
      lat: item.lat,
      lng: item.lng,
      coordinateStatus:
        item.coordinateStatus ??
        (item.lat !== undefined && item.lng !== undefined
          ? 'VERIFIED_CENTROID'
          : 'PENDING_GIS_VERIFICATION'),
      verificationStatus: 'verified',
      active: true,
      source: isCore
        ? city.gazetteRef || `${city.bodyName} core seed`
        : `${city.greaterLabel} discovery candidate`,
      summary: item.summary,
    });
  }

  return nodes;
}

export function buildRegionalSeedPins(city: RegionalCityConfig): RegionalPinRecord[] {
  return city.pinCodes.map((p) => ({
    id: `${city.slug}-${p.pinCode}`,
    citySlug: city.slug,
    pinCode: p.pinCode,
    postOffice: p.postOffice,
    deliveryAreas: p.deliveryAreas,
    source: p.source,
    verifiedDate: p.verificationStatus === 'verified' ? VERIFIED_DATE : undefined,
    verificationStatus: p.verificationStatus,
  }));
}

export function buildRegionalSeedWards(city: RegionalCityConfig): RegionalWardRecord[] {
  if (
    !city.expectedWardCount ||
    (city.adminType !== 'municipality' && city.adminType !== 'nagar_panchayat')
  ) {
    return [];
  }
  const ref = city.gazetteRef || `${city.bodyName} Official Gazette`;
  return Array.from({ length: city.expectedWardCount }, (_, idx) => {
    const wardNumber = idx + 1;
    return {
      id: `${city.slug}-w${String(wardNumber).padStart(2, '0')}`,
      citySlug: city.slug,
      wardNumber,
      label: `Ward ${wardNumber}`,
      gazetteRef: ref,
      originalText: `Ward ${wardNumber} slot anchored to ${ref}. Boundary text pending official PDF/CSV import.`,
      spatialBoundaryStatus: 'PENDING_GIS_VERIFICATION',
      verificationStatus: 'pending_gazette_import',
    };
  });
}

export interface RegionalAuditReport {
  citySlug: string;
  cityName: string;
  adminType: RegionalAdminType;
  totalNodes: number;
  leafNodes: number;
  coreLeafCount: number;
  greaterLeafCount: number;
  gpsVerifiedLeaves: number;
  pendingGisLeaves: number;
  pinMasterCount: number;
  verifiedPinCount: number;
  expectedWards: number | null;
  importedWards: number;
  pendingWardSlots: number;
  activeProperties: number;
  pendingProperties: number;
}

const LEAF_LEVELS = new Set<RegionalLevel>([
  'gram_panchayat',
  'revenue_village',
  'locality',
  'neighbourhood',
  'colony',
  'layout',
  'street',
]);

export function isRegionalLeaf(loc: RegionalLocationNode): boolean {
  return LEAF_LEVELS.has(loc.level) && !loc.id.endsWith('-body');
}

export function buildRegionalAudit(
  city: RegionalCityConfig,
  locations: RegionalLocationNode[],
  wards: RegionalWardRecord[],
  pins: RegionalPinRecord[],
  properties: Array<{ citySlug?: string; city?: string; status: string }>
): RegionalAuditReport {
  const activeLocs = locations.filter((l) => l.active);
  const leafLocs = activeLocs.filter((l) => isRegionalLeaf(l));
  const coreLeafCount = leafLocs.filter((l) => l.corporationClass === city.coreClass).length;
  const greaterLeafCount = leafLocs.filter((l) => l.corporationClass === city.greaterClass).length;
  const gpsVerifiedLeaves = leafLocs.filter((l) => l.lat !== undefined && l.lng !== undefined).length;
  const pendingGisLeaves = leafLocs.length - gpsVerifiedLeaves;
  const verifiedPinCount = pins.filter((p) => p.verificationStatus === 'verified').length;
  const importedWards = wards.filter((w) => w.verificationStatus === 'verified').length;
  const pendingWardSlots = city.expectedWardCount
    ? Math.max(0, city.expectedWardCount - importedWards)
    : 0;
  const cityProps = properties.filter(
    (p) => p.citySlug === city.slug || p.city?.toLowerCase() === city.name.toLowerCase()
  );

  return {
    citySlug: city.slug,
    cityName: city.name,
    adminType: city.adminType,
    totalNodes: activeLocs.length,
    leafNodes: leafLocs.length,
    coreLeafCount,
    greaterLeafCount,
    gpsVerifiedLeaves,
    pendingGisLeaves,
    pinMasterCount: pins.length,
    verifiedPinCount,
    expectedWards: city.expectedWardCount,
    importedWards,
    pendingWardSlots,
    activeProperties: cityProps.filter((p) => p.status === 'active').length,
    pendingProperties: cityProps.filter((p) => p.status === 'pending').length,
  };
}
