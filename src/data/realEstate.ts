export type Division = 'realestate' | 'safety';

export type PropertyCategory = 'all' | 'residential' | 'plots' | 'commercial';

export interface PropertyOffering {
  id: string;
  title: string;
  shortTitle: string;
  category: Exclude<PropertyCategory, 'all'>;
  image: string;
  priceLabel: string;
  baseRate: number;
  unitLabel: 'sq. yd.' | 'sq. ft.';
  defaultArea: number;
  areaMin: number;
  areaMax: number;
  approvalNote: string;
  possession: string;
  corridor: string;
  summary: string;
  specs: { label: string; value: string }[];
  highlights: string[];
}

export interface AdvisoryService {
  id: string;
  index: string;
  name: string;
  category: 'Advisory' | 'Legal & Finance' | 'Post-Purchase';
  summary: string;
}

export const PROPERTY_OFFERINGS: PropertyOffering[] = [
  {
    id: 'gated-villas',
    title: 'Gated Community Villas',
    shortTitle: 'Gated Villa',
    category: 'residential',
    image: '/src/assets/images/re_hero_villa_1798732113176.jpg',
    priceLabel: '₹1.2 Cr – ₹4.5 Cr',
    baseRate: 7800,
    unitLabel: 'sq. ft.',
    defaultArea: 2800,
    areaMin: 1800,
    areaMax: 5500,
    approvalNote: 'CRDA / HMDA ready options',
    possession: 'Ready & under-construction',
    corridor: 'Vijayawada · Amaravati · Hyderabad',
    summary:
      'Independent triplex and duplex villa enclaves featuring wide internal avenues, landscaped parks, clubhouse access, and clear title documentation.',
    specs: [
      { label: 'Plot Sizes', value: '200 – 450 sq. yds.' },
      { label: 'Built-Up Range', value: '2,200 – 4,800 sq. ft.' },
      { label: 'Facing Options', value: 'East, North & corner plots' },
      { label: 'Approvals', value: 'CRDA / HMDA / DTCP verified' },
      { label: 'Financing', value: 'Leading public & private banks' },
      { label: 'Site Visit', value: 'Chauffeured tour on request' },
    ],
    highlights: [
      'Private garden decks & covered parking',
      '24/7 perimeter security & underground cabling',
      'Direct handover inspection checklist',
      'Option to add Ajarealventures invisible grills on move-in',
    ],
  },
  {
    id: 'highrise-apartments',
    title: 'High-Rise Apartments',
    shortTitle: 'Apartment Flat',
    category: 'residential',
    image: '/src/assets/images/re_gated_apartments_1798732112730.jpg',
    priceLabel: '₹4,800 – ₹9,200 / sq. ft.',
    baseRate: 6200,
    unitLabel: 'sq. ft.',
    defaultArea: 1650,
    areaMin: 950,
    areaMax: 3800,
    approvalNote: '2, 3 & 4 BHK layouts',
    possession: 'Move-in & pre-launch',
    corridor: 'Hyderabad · Vizag · Vijayawada',
    summary:
      'Sunlit sky-residences in gated communities across West Hyderabad, Visakhapatnam coastal belts, and central Vijayawada with podium greenery and full amenities.',
    specs: [
      { label: 'Configurations', value: '2 BHK, 3 BHK & 4 BHK' },
      { label: 'Super Built-Up', value: '1,180 – 3,450 sq. ft.' },
      { label: 'Amenities', value: 'Clubhouse, gym, EV bays, pool' },
      { label: 'Ventilation', value: 'Wide sit-out balcony options' },
    ],
    highlights: [
      'Close to IT corridors, schools & transit hubs',
      'Transparent floor-rise and GST breakup',
      'Pre-approved bank loan assistance',
    ],
  },
  {
    id: 'open-plots',
    title: 'Open Residential Plots',
    shortTitle: 'Residential Plot',
    category: 'plots',
    image: '/src/assets/images/re_open_plots_1798732113417.jpg',
    priceLabel: '₹12,000 – ₹38,000 / sq. yd.',
    baseRate: 21000,
    unitLabel: 'sq. yd.',
    defaultArea: 200,
    areaMin: 120,
    areaMax: 1000,
    approvalNote: 'Clear link docs',
    possession: 'Immediate registration',
    corridor: 'Amaravati · Guntur · Shamshabad',
    summary:
      'Demarcated, blacktop-road gated layouts along high-growth highway and capital-region corridors with drainage, avenue plantation, and spot registration.',
    specs: [
      { label: 'Plot Units', value: '150, 200, 267 & 400 sq. yds.' },
      { label: 'Road Widths', value: '40 ft & 60 ft BT internal roads' },
      { label: 'Utilities', value: 'Water lines, kerbs & street lamps' },
      { label: 'Title Check', value: 'EC & link document dossier' },
    ],
    highlights: [
      'Immediate spot registration support',
      'Ideal for long-term appreciation or custom home build',
      'Guided weekend site visits from Vijayawada & Hyderabad',
    ],
  },
  {
    id: 'commercial-spaces',
    title: 'Commercial Retail & Offices',
    shortTitle: 'Commercial Space',
    category: 'commercial',
    image: '/src/assets/images/re_commercial_space_1798732113456.jpg',
    priceLabel: '₹7,500 – ₹16,000 / sq. ft.',
    baseRate: 10500,
    unitLabel: 'sq. ft.',
    defaultArea: 1400,
    areaMin: 500,
    areaMax: 10000,
    approvalNote: 'High-street & office floors',
    possession: 'Lease & outright purchase',
    corridor: 'Vijayawada · Vizag · Hyderabad',
    summary:
      'Main-road retail showrooms, clinic suites, and corporate office floors selected for visibility, parking ratios, and steady rental yield potential.',
    specs: [
      { label: 'Asset Types', value: 'Ground retail, offices & showrooms' },
      { label: 'Floor Plate', value: '600 – 8,000 sq. ft. contiguous' },
      { label: 'Yield Focus', value: 'Long-term tenant-ready layouts' },
      { label: 'Parking', value: 'Dedicated visitor & staff bays' },
    ],
    highlights: [
      'Wide arterial road frontage',
      'Lease advisory for brands & clinics',
      'Structured ROI & cash-flow walkthrough',
    ],
  },
  {
    id: 'duplex-homes',
    title: 'Independent Duplex Homes',
    shortTitle: 'Duplex Home',
    category: 'residential',
    image: '/src/assets/images/re_duplex_interior_1798732114349.jpg',
    priceLabel: '₹95 L – ₹2.8 Cr',
    baseRate: 6800,
    unitLabel: 'sq. ft.',
    defaultArea: 2200,
    areaMin: 1400,
    areaMax: 4000,
    approvalNote: 'Vaastu-aligned plans',
    possession: 'Ready & turnkey build',
    corridor: 'Vijayawada · Guntur · Warangal',
    summary:
      'Individually built modern duplex houses and turnkey construction packages designed with sunlit double-height living rooms, modular kitchens, and terrace sit-outs.',
    specs: [
      { label: 'Design Style', value: 'Contemporary double-height plans' },
      { label: 'Plot Base', value: '150 – 300 sq. yds.' },
      { label: 'Customization', value: 'Interior & facade material choices' },
      { label: 'Completion', value: 'Turnkey milestone tracking' },
    ],
    highlights: [
      'Natural daylight & cross-ventilation focus',
      'Full land + construction coordination',
      'Seamless balcony safety & mesh add-ons',
    ],
  },
  {
    id: 'managed-farmland',
    title: 'Managed Farmland & Retreats',
    shortTitle: 'Farmland Plot',
    category: 'plots',
    image: '/src/assets/images/re_farmland_retreat_1798732115194.jpg',
    priceLabel: '₹28 L – ₹85 L / unit',
    baseRate: 4200,
    unitLabel: 'sq. yd.',
    defaultArea: 605,
    areaMin: 400,
    areaMax: 2420,
    approvalNote: 'Quarter & half-acre plots',
    possession: 'Immediate handover',
    corridor: 'Godavari Belt · Vikarabad · Bhongir',
    summary:
      'Fenced weekend farm plots planted with mango, coconut, and timber groves, maintained by on-site caretakers with drip irrigation and clubhouse access.',
    specs: [
      { label: 'Typical Unit', value: '5 to 20 guntas (605 – 2,420 sq. yds.)' },
      { label: 'Plantation', value: 'Mango, coconut & fruit orchards' },
      { label: 'Water & Power', value: 'Drip lines, borewell & fencing' },
      { label: 'Maintenance', value: 'Managed on-site farm team' },
    ],
    highlights: [
      'Peaceful highway access for weekend getaways',
      'Clear agricultural passbook transfer support',
      'Custom farmhouse cottage design options',
    ],
  },
];

export const ADVISORY_SERVICES: AdvisoryService[] = [
  {
    id: 'site-verification',
    index: '01',
    name: 'Title & Encumbrance Verification',
    category: 'Legal & Finance',
    summary: 'Independent lawyer review of link documents, EC records, and layout approvals prior to token booking.',
  },
  {
    id: 'home-loan-desk',
    index: '02',
    name: 'Home Loan & Financing Support',
    category: 'Legal & Finance',
    summary: 'Documentation coordination across major nationalized and private banks for faster sanction timelines.',
  },
  {
    id: 'joint-development',
    index: '03',
    name: 'Land Joint Development & Turnkey',
    category: 'Advisory',
    summary: 'Structuring residential or commercial partnerships for landowners across Andhra Pradesh and Telangana.',
  },
  {
    id: 'nri-desk',
    index: '04',
    name: 'NRI Buying & Power of Attorney Desk',
    category: 'Advisory',
    summary: 'Live video site walkthroughs, document courier support, and end-to-end registration coordination.',
  },
  {
    id: 'resale-rental',
    index: '05',
    name: 'Resale, Leasing & Tenant Placement',
    category: 'Post-Purchase',
    summary: 'Pricing guidance, buyer screening, and commercial/residential lease execution across major AP & TS cities.',
  },
  {
    id: 'move-in-safety',
    index: '06',
    name: 'Move-In Safety Grills & Nets Bundle',
    category: 'Post-Purchase',
    summary: 'Discounted SS 316 invisible grills, mosquito mesh, and pigeon nets fitted before handover.',
  },
];

export const RE_COMPARISON_ROWS = [
  {
    metric: 'Primary Purpose',
    plots: 'Long-term appreciation & custom build',
    villas: 'Private family living & prestige',
    apartments: 'Ready lifestyle & rental yield',
  },
  {
    metric: 'Maintenance Effort',
    plots: 'Minimal (fencing & boundary check)',
    villas: 'Moderate (society + private upkeep)',
    apartments: 'Low (handled by association)',
  },
  {
    metric: 'Bank Loan Eligibility',
    plots: 'Up to 70% on approved layouts',
    villas: 'Up to 80% of agreement value',
    apartments: 'Up to 85% of agreement value',
  },
  {
    metric: 'Rental Cash Flow',
    plots: 'None until built',
    villas: 'Moderate to strong',
    apartments: 'Immediate & steady',
  },
  {
    metric: 'Typical Entry Ticket',
    plots: '₹18 L – ₹60 L',
    villas: '₹1.2 Cr+',
    apartments: '₹55 L – ₹1.8 Cr',
  },
];

export const RE_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Brief',
    description:
      'Share your preferred city, budget, timeline, and investment goal by phone or WhatsApp with our advisory desk.',
  },
  {
    step: '02',
    title: 'Curated Shortlist & Check',
    description:
      'We shortlist verified options across AP & Telangana with transparent rate sheets, layouts, and document status.',
  },
  {
    step: '03',
    title: 'Guided Site Inspection',
    description:
      'Inspect shortlisted plots, villas, apartments, or commercial buildings in person or via live video walkthrough.',
  },
  {
    step: '04',
    title: 'Registration & Handover',
    description:
      'End-to-end support from price negotiation and bank sanction through sub-registrar execution and move-in setup.',
  },
];
