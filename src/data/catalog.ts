export type SolutionCategory = 'all' | 'grills' | 'nets' | 'screens';

export interface SolutionItem {
  id: string;
  title: string;
  shortTitle: string;
  category: Exclude<SolutionCategory, 'all'>;
  image: string;
  rateLabel: string;
  baseRate: number;
  unit: 'sqft' | 'unit';
  warranty: string;
  leadTime: string;
  material: string;
  summary: string;
  featured?: boolean;
  specs: { label: string; value: string }[];
  idealFor: string[];
}

export interface SpecialtyService {
  id: string;
  index: string;
  name: string;
  category: 'Safety Nets' | 'Bird Control' | 'Commercial';
  material: string;
  summary: string;
}

export interface CityHub {
  name: string;
  state: 'Andhra Pradesh' | 'Telangana';
  searchQuery: string;
  zone: string;
  isHeadOffice?: boolean;
}

export const BUSINESS_INFO = {
  brand: 'Ajarealventures',
  domain: 'Ajarealventures.com',
  phoneDisplay: '+91 95028 68829',
  phoneHref: 'tel:+919502868829',
  whatsappDigits: '919502868829',
  officeCoords: { lat: 16.51155, lng: 80.668213 },
  officeLabel: 'Ajarealventures Head Office',
  officeCoordsText: '16.51155, 80.668213',
  officeRegion: 'Vijayawada, Andhra Pradesh',
  serviceStates: 'Andhra Pradesh & Telangana',
  hours: 'Mon – Sun · 7:00 AM – 8:30 PM',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export const PRIMARY_SOLUTIONS: SolutionItem[] = [
  {
    id: 'balcony-invisible-grill',
    title: 'Balcony Invisible Grills',
    shortTitle: 'Balcony Invisible Grill',
    category: 'grills',
    image: '/src/assets/images/hero_invisible_grill_1798731889690.jpg',
    rateLabel: '₹95 – ₹130 / sq. ft.',
    baseRate: 115,
    unit: 'sqft',
    warranty: '10-year warranty',
    leadTime: '1 day install',
    material: 'SS 316 marine-grade steel',
    featured: true,
    summary:
      'High-tensile 2.0–2.5 mm stainless steel cables tensioned inside extruded 6063-T6 aluminum tracks for child and pet safety without obstructing your skyline.',
    specs: [
      { label: 'Cable Grade', value: 'SS 316 marine-grade stainless steel' },
      { label: 'Cable Coating', value: 'UV-resistant transparent nylon / PTFE' },
      { label: 'Breaking Load', value: '400+ kg per tensioned cable' },
      { label: 'Track Alloy', value: 'Extruded 6063-T6 anodized aluminum' },
      { label: 'Anchor Fasteners', value: 'Heavy-duty expansion anchor bolts' },
      { label: 'Cable Spacing', value: '2 inch (child safe) or 3 inch' },
    ],
    idealFor: [
      'High-rise apartment balconies',
      'Corner and curved panoramic decks',
      'Homes with young children or pets',
      'Coastal apartments prone to rust',
    ],
  },
  {
    id: 'window-invisible-grill',
    title: 'Window Invisible Grills',
    shortTitle: 'Window Invisible Grill',
    category: 'grills',
    image: '/src/assets/images/service_window_grills_1798731890509.jpg',
    rateLabel: '₹110 – ₹140 / sq. ft.',
    baseRate: 125,
    unit: 'sqft',
    warranty: '10-year warranty',
    leadTime: '1 day install',
    material: 'SS 316 horizontal / vertical cables',
    summary:
      'Slim-profile window cable guards engineered to fit inside UPVC, sliding, casement, and French window recesses with emergency wire-cutter access.',
    specs: [
      { label: 'Orientation', value: 'Horizontal or vertical tension run' },
      { label: 'Wire Thickness', value: '2.0 mm / 2.5 mm SS 316 steel' },
      { label: 'Frame Finish', value: 'Silver, matte black, or woodgrain' },
      { label: 'Emergency Exit', value: 'Cuts cleanly with rescue pliers' },
    ],
    idealFor: [
      'Floor-to-ceiling bedroom windows',
      'UPVC sliding tracks',
      'Modern villa stairwells',
    ],
  },
  {
    id: 'balcony-safety-net',
    title: 'Balcony Safety Nets',
    shortTitle: 'Balcony Safety Net',
    category: 'nets',
    image: '/src/assets/images/service_balcony_nets_1798731889242.jpg',
    rateLabel: '₹18 – ₹28 / sq. ft.',
    baseRate: 22,
    unit: 'sqft',
    warranty: '5-year warranty',
    leadTime: 'Same day install',
    material: 'UV-stabilized HDPE / Nylon',
    summary:
      'Heat-treated, knotted transparent netting anchored securely around concrete walls and railings to prevent accidental falls while maintaining full airflow.',
    specs: [
      { label: 'Material', value: 'Virgin UV-stabilized nylon / HDPE' },
      { label: 'Cord Thickness', value: '1.0 mm to 2.5 mm knotted twine' },
      { label: 'Mesh Aperture', value: '25 mm – 40 mm square grid' },
      { label: 'Fixing Hardware', value: 'SS eye-hooks & perimeter wire rope' },
    ],
    idealFor: [
      'Children and pet fall protection',
      'High-wind upper-floor balconies',
      'Budget-friendly society retrofits',
    ],
  },
  {
    id: 'pigeon-bird-nets',
    title: 'Anti-Bird & Pigeon Nets',
    shortTitle: 'Pigeon / Bird Net',
    category: 'nets',
    image: '/src/assets/images/service_bird_nets_1798731891230.jpg',
    rateLabel: '₹14 – ₹24 / sq. ft.',
    baseRate: 18,
    unit: 'sqft',
    warranty: '5-year warranty',
    leadTime: 'Same day install',
    material: 'Garware-grade HDPE bird mesh',
    summary:
      'Humane, nearly invisible perimeter netting that keeps pigeons, crows, and nesting debris out of utility balconies, AC ledges, and ventilation ducts.',
    specs: [
      { label: 'Material', value: 'Weatherproof non-absorbent HDPE' },
      { label: 'Mesh Size', value: '35 mm or 50 mm diamond/square' },
      { label: 'Weather Rating', value: 'Zero sagging under AP/TS heat' },
      { label: 'Color Options', value: 'Translucent white, stone grey, black' },
    ],
    idealFor: [
      'Wash areas and utility balconies',
      'Air-conditioner outdoor unit niches',
      'Open ventilation shafts and ducts',
    ],
  },
  {
    id: 'pleated-mosquito-mesh',
    title: 'Pleated Mosquito Mesh Doors',
    shortTitle: 'Pleated Mosquito Mesh',
    category: 'screens',
    image: '/src/assets/images/service_mosquito_mesh_1798731889538.jpg',
    rateLabel: '₹260 – ₹340 / sq. ft.',
    baseRate: 290,
    unit: 'sqft',
    warranty: '5-year warranty',
    leadTime: '2–3 days custom',
    material: 'Aluminum frame + fiberglass pleat',
    summary:
      'Retractable pleated sliding mesh doors with low-profile bottom tracks that let cool evening breeze pass through while keeping insects out.',
    specs: [
      { label: 'Mesh Fabric', value: 'Waterproof pleated fiberglass/polyester' },
      { label: 'Frame Material', value: 'Powder-coated extruded aluminum' },
      { label: 'Bottom Track', value: 'Low-trip 4 mm barrier guide' },
      { label: 'Operation', value: 'Smooth single or double slide' },
    ],
    idealFor: [
      'Main sit-out balcony doors',
      'Wide sliding glass french doors',
      'Kitchen utility openings',
    ],
  },
  {
    id: 'ceiling-cloth-hanger',
    title: 'Pull-and-Dry Cloth Hangers',
    shortTitle: 'Ceiling Cloth Hanger',
    category: 'screens',
    image: '/src/assets/images/service_cloth_hanger_1798731889843.jpg',
    rateLabel: '₹2,400 – ₹3,600 / set',
    baseRate: 2800,
    unit: 'unit',
    warranty: '5-year warranty',
    leadTime: '2 hours install',
    material: 'SS 304 rods + brass pulley lock',
    summary:
      'Ceiling-mounted stainless steel pulley systems that raise laundry completely clear of balcony seating, keeping compact utility areas tidy and airy.',
    specs: [
      { label: 'Rod Material', value: 'Rust-resistant SS 304 hollow pipes' },
      { label: 'Configuration', value: '6 rods (lengths: 4 ft to 8 ft)' },
      { label: 'Load Capacity', value: 'Up to 35 kg wet laundry' },
      { label: 'Pulley Cord', value: 'Braided nylon or SS-core wire' },
    ],
    idealFor: [
      'Compact apartment utility balconies',
      'Monsoon indoor drying',
      'Clutter-free sit-out decks',
    ],
  },
];

export const SPECIALTY_SERVICES: SpecialtyService[] = [
  {
    id: 'staircase-nets',
    index: '01',
    name: 'Staircase & Duplex Open-Area Nets',
    category: 'Safety Nets',
    material: 'Knotted HDPE twine',
    summary: 'Floor-to-soffit fall arrest netting for duplex voids, double-height foyers, and open stairwells.',
  },
  {
    id: 'monkey-safety-nets',
    index: '02',
    name: 'Monkey Safety Nets',
    category: 'Safety Nets',
    material: 'Heavy-duty braided nylon',
    summary: 'High-strength perimeter enclosures designed for terrace gardens and green-belt apartments in AP & TS.',
  },
  {
    id: 'anti-bird-spikes',
    index: '03',
    name: 'Polycarbonate & SS Anti-Bird Spikes',
    category: 'Bird Control',
    material: 'UV-grade polycarbonate / SS 304',
    summary: 'Discreet humane ledge strips preventing pigeons from roosting on parapets, signboards, and AC tops.',
  },
  {
    id: 'duct-area-nets',
    index: '04',
    name: 'Duct & Shaft Area Safety Nets',
    category: 'Bird Control',
    material: 'Reinforced weatherproof HDPE',
    summary: 'Complete shaft sealing between multi-storey apartment blocks to stop roosting and odor buildup.',
  },
  {
    id: 'sports-cricket-nets',
    index: '05',
    name: 'Cricket Practice & Terrace Sports Nets',
    category: 'Commercial',
    material: '2.5 mm twisted nylon mesh',
    summary: 'Custom enclosures for rooftop box cricket, school grounds, and gated community sports courts.',
  },
  {
    id: 'construction-nets',
    index: '06',
    name: 'Construction Debris & Fall Arrest Nets',
    category: 'Commercial',
    material: 'Industrial multi-layer HDPE',
    summary: 'Scaffold and slab-edge safety protection for residential builders and commercial projects.',
  },
];

export const COMPARISON_ROWS = [
  {
    metric: 'Outdoor Visibility',
    invisible: 'Unobstructed panoramic view',
    iron: 'Heavy visual bars',
    net: 'Light translucent grid',
  },
  {
    metric: 'Rust & Monsoon Durability',
    invisible: 'SS 316 marine-grade, zero rust',
    iron: 'Prone to corrosion & repainting',
    net: 'UV-treated synthetic polymer',
  },
  {
    metric: 'Emergency Fire Escape',
    invisible: 'Cuts in seconds with wire pliers',
    iron: 'Welded barrier, blocks exit',
    net: 'Cuttable with sharp blade',
  },
  {
    metric: 'Typical Warranty',
    invisible: '10 years',
    iron: 'No corrosion warranty',
    net: '5 years',
  },
  {
    metric: 'Indicative Starting Price',
    invisible: '₹95 / sq. ft.',
    iron: '₹180+ / sq. ft. + painting',
    net: '₹14 / sq. ft.',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Free Doorstep Survey',
    description:
      'Our technician visits your home or site in Andhra Pradesh or Telangana with physical SS 316 cable and net samples.',
  },
  {
    step: '02',
    title: 'Laser Measurement & Quote',
    description:
      'Exact balcony or window dimensions are measured on site with a clear, itemized per sq. ft. quotation and no hidden fees.',
  },
  {
    step: '03',
    title: 'Clean Precision Install',
    description:
      'Installed with heavy-duty expansion anchors, aligned aluminum tracks, and complete dust-cleanup before handover.',
  },
  {
    step: '04',
    title: 'Warranty & Support',
    description:
      'Tension check signed off on site, backed by written 5 to 10-year product and workmanship coverage.',
  },
];

export const CITY_HUBS: CityHub[] = [
  {
    name: 'Vijayawada',
    state: 'Andhra Pradesh',
    searchQuery: 'Vijayawada, Andhra Pradesh',
    zone: 'Head Office · Central AP',
    isHeadOffice: true,
  },
  {
    name: 'Guntur',
    state: 'Andhra Pradesh',
    searchQuery: 'Guntur, Andhra Pradesh',
    zone: 'Capital Region',
  },
  {
    name: 'Amaravati',
    state: 'Andhra Pradesh',
    searchQuery: 'Amaravati, Andhra Pradesh',
    zone: 'Capital Region',
  },
  {
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    searchQuery: 'Visakhapatnam, Andhra Pradesh',
    zone: 'North Coastal AP',
  },
  {
    name: 'Tirupati',
    state: 'Andhra Pradesh',
    searchQuery: 'Tirupati, Andhra Pradesh',
    zone: 'Rayalaseema',
  },
  {
    name: 'Rajahmundry',
    state: 'Andhra Pradesh',
    searchQuery: 'Rajahmundry, Andhra Pradesh',
    zone: 'Godavari Belt',
  },
  {
    name: 'Kakinada',
    state: 'Andhra Pradesh',
    searchQuery: 'Kakinada, Andhra Pradesh',
    zone: 'Godavari Belt',
  },
  {
    name: 'Nellore',
    state: 'Andhra Pradesh',
    searchQuery: 'Nellore, Andhra Pradesh',
    zone: 'South Coastal AP',
  },
  {
    name: 'Kurnool',
    state: 'Andhra Pradesh',
    searchQuery: 'Kurnool, Andhra Pradesh',
    zone: 'Rayalaseema',
  },
  {
    name: 'Hyderabad',
    state: 'Telangana',
    searchQuery: 'Hyderabad, Telangana',
    zone: 'GHMC · West & East Corridors',
  },
  {
    name: 'Secunderabad',
    state: 'Telangana',
    searchQuery: 'Secunderabad, Telangana',
    zone: 'North Hyderabad',
  },
  {
    name: 'Warangal',
    state: 'Telangana',
    searchQuery: 'Warangal, Telangana',
    zone: 'Tri-City Hub',
  },
  {
    name: 'Khammam',
    state: 'Telangana',
    searchQuery: 'Khammam, Telangana',
    zone: 'East Telangana',
  },
  {
    name: 'Karimnagar',
    state: 'Telangana',
    searchQuery: 'Karimnagar, Telangana',
    zone: 'North Telangana',
  },
  {
    name: 'Nizamabad',
    state: 'Telangana',
    searchQuery: 'Nizamabad, Telangana',
    zone: 'North Telangana',
  },
];
