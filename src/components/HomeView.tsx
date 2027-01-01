import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ALL_LOCALITIES,
  HOME_FAQS,
  OFFERINGS,
  REGION_BELTS,
  SITE,
  waLink,
  type OfferingFilter,
} from '../data/directory';
import type { RouteView } from './PortalHeader';

interface HomeViewProps {
  onNavigate: (next: RouteView) => void;
}

const SLIDE_IDS = [
  'gated-villas',
  'open-plots',
  'highrise-apartments',
  'commercial-spaces',
  'duplex-homes',
  'managed-farmland',
];

const HERO_SLIDES = SLIDE_IDS.map((id) => OFFERINGS.find((o) => o.id === id)!).filter(
  Boolean
);

const FILTER_BUTTONS: { id: OfferingFilter; label: string }[] = [
  { id: 'all', label: 'All Properties' },
  { id: 'residential', label: 'Villas & Flats' },
  { id: 'plots', label: 'Plots & Farmland' },
  { id: 'commercial', label: 'Commercial' },
];

const VALUE_SPECS = [
  {
    key: 'Approved Corridors',
    val: 'CRDA, HMDA & DTCP layout options across key AP & TS growth belts',
  },
  {
    key: 'Transparent Pricing',
    val: 'Clear per sq. yd. / sq. ft. rates with approximate registration breakup',
  },
  {
    key: 'Loan & Legal Support',
    val: 'Encumbrance checks, link document review & bank loan coordination',
  },
  {
    key: 'Guided Visits & Video',
    val: 'In-person tours & live WhatsApp walkthroughs 7 days a week',
  },
];

const CATALOG_GROUPS: {
  title: string;
  items: { label: string; target: RouteView }[];
}[] = [
  {
    title: 'Gated Villas & Duplex Homes',
    items: [
      { label: 'Gated Community Villas', target: { page: 'offering', offeringId: 'gated-villas' } },
      { label: 'Independent Duplex Homes', target: { page: 'offering', offeringId: 'duplex-homes' } },
      { label: 'Villas in Vijayawada & Amaravati', target: { page: 'offering', offeringId: 'gated-villas', citySlug: 'vijayawada' } },
      { label: 'Villas in Gachibowli & Kokapet', target: { page: 'offering', offeringId: 'gated-villas', citySlug: 'gachibowli' } },
      { label: 'Duplex Homes in Guntur', target: { page: 'offering', offeringId: 'duplex-homes', citySlug: 'guntur' } },
      { label: 'Homes in Tirupati & Nellore', target: { page: 'offering', offeringId: 'duplex-homes', citySlug: 'tirupati' } },
    ],
  },
  {
    title: 'High-Rise Apartments & Flats',
    items: [
      { label: 'High-Rise 2, 3 & 4 BHK Flats', target: { page: 'offering', offeringId: 'highrise-apartments' } },
      { label: 'Flats in Gachibowli & Hitec City', target: { page: 'offering', offeringId: 'highrise-apartments', citySlug: 'gachibowli' } },
      { label: 'Flats in Kondapur & Tellapur', target: { page: 'offering', offeringId: 'highrise-apartments', citySlug: 'kondapur' } },
      { label: 'Coastal Homes in Visakhapatnam', target: { page: 'offering', offeringId: 'highrise-apartments', citySlug: 'visakhapatnam' } },
      { label: 'Apartments in Vijayawada', target: { page: 'offering', offeringId: 'highrise-apartments', citySlug: 'vijayawada' } },
      { label: 'Flats in Rajahmundry & Kakinada', target: { page: 'offering', offeringId: 'highrise-apartments', citySlug: 'rajahmundry' } },
    ],
  },
  {
    title: 'Open Residential Plots',
    items: [
      { label: 'Open Residential Plots', target: { page: 'offering', offeringId: 'open-plots' } },
      { label: 'Amaravati Capital Region Plots', target: { page: 'offering', offeringId: 'open-plots', citySlug: 'amaravati' } },
      { label: 'Plots near Bhogapuram Corridor', target: { page: 'offering', offeringId: 'open-plots', citySlug: 'bhogapuram' } },
      { label: 'Shamshabad & Highway Plots', target: { page: 'offering', offeringId: 'open-plots', citySlug: 'shamshabad' } },
      { label: 'Plots in Warangal & Khammam', target: { page: 'offering', offeringId: 'open-plots', citySlug: 'warangal' } },
      { label: 'Plots in Mangalagiri & Eluru', target: { page: 'offering', offeringId: 'open-plots', citySlug: 'mangalagiri' } },
    ],
  },
  {
    title: 'Commercial & Farmland',
    items: [
      { label: 'Commercial Retail & Showrooms', target: { page: 'offering', offeringId: 'commercial-spaces' } },
      { label: 'Office Floors in Hyderabad', target: { page: 'offering', offeringId: 'commercial-spaces', citySlug: 'hitec-city' } },
      { label: 'Main-Road Retail in Vijayawada', target: { page: 'offering', offeringId: 'commercial-spaces', citySlug: 'vijayawada' } },
      { label: 'Managed Orchard Farmland', target: { page: 'offering', offeringId: 'managed-farmland' } },
      { label: 'Godavari Belt Farm Retreats', target: { page: 'offering', offeringId: 'managed-farmland', citySlug: 'rajahmundry' } },
      { label: 'Commercial in Visakhapatnam', target: { page: 'offering', offeringId: 'commercial-spaces', citySlug: 'visakhapatnam' } },
    ],
  },
  {
    title: 'Legal, Loans & Site Support',
    items: [
      { label: 'Title & Encumbrance Check', target: { page: 'contact' } },
      { label: 'Home Loan Eligibility Assistance', target: { page: 'contact' } },
      { label: 'NRI Video Site Walkthroughs', target: { page: 'contact' } },
      { label: 'Land Joint Development Advisory', target: { page: 'contact' } },
      { label: 'Resale & Rental Desk', target: { page: 'contact' } },
      { label: 'About Ajarealventures', target: { page: 'about' } },
    ],
  },
  {
    title: 'Regional City Hubs',
    items: [
      { label: 'Vijayawada Head Office Hub', target: { page: 'city', citySlug: 'vijayawada' } },
      { label: 'Hyderabad Metro Hub', target: { page: 'city', citySlug: 'hyderabad' } },
      { label: 'Visakhapatnam Coastal Hub', target: { page: 'city', citySlug: 'visakhapatnam' } },
      { label: 'Amaravati & Mangalagiri Hub', target: { page: 'city', citySlug: 'amaravati' } },
      { label: 'Tirupati & Nellore Hub', target: { page: 'city', citySlug: 'tirupati' } },
      { label: 'Rajahmundry & Kakinada Hub', target: { page: 'city', citySlug: 'rajahmundry' } },
    ],
  },
];

export function HomeView({ onNavigate }: HomeViewProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const activeSlide = HERO_SLIDES[slideIdx];

  // Instant Estimate Form
  const [estService, setEstService] = useState(OFFERINGS[0].title);
  const [estBudget, setEstBudget] = useState('₹50 L – ₹1.2 Cr');
  const [estLocation, setEstLocation] = useState('');

  const handleInstantSubmit = (e: FormEvent) => {
    e.preventDefault();
    const loc = estLocation.trim() || 'Andhra Pradesh / Telangana';
    const msg = `Hello ${SITE.brand}, please share shortlisted options.\nCategory: ${estService}\nBudget / Size: ${estBudget}\nLocation: ${loc}`;
    window.open(waLink(msg), '_blank', 'noopener,noreferrer');
  };

  // Real-time search bar
  const [searchQuery, setSearchQuery] = useState('');
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matchedOfferings = OFFERINGS.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.summary.toLowerCase().includes(q) ||
        o.kicker.toLowerCase().includes(q)
    ).slice(0, 6);
    const matchedCities = ALL_LOCALITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.beltTitle.toLowerCase().includes(q)
    ).slice(0, 10);
    return { matchedOfferings, matchedCities };
  }, [searchQuery]);

  // Featured grid filter with live counts
  const [filter, setFilter] = useState<OfferingFilter>('all');
  const filteredOfferings =
    filter === 'all' ? OFFERINGS : OFFERINGS.filter((o) => o.filter === filter);

  const countFor = (id: OfferingFilter) =>
    id === 'all' ? OFFERINGS.length : OFFERINGS.filter((o) => o.filter === id).length;

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white">
      {/* 1. Full-Width Deep Navy Hero + Showcase Carousel */}
      <section className="bg-gradient-to-b from-[#071A33] via-[#0B2545] to-[#0F3157] text-white pt-9 pb-12 lg:pt-12 lg:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0284C7]/25 border border-sky-400/35 text-[11px] font-semibold tracking-widest text-sky-200 uppercase mb-4">
              Andhra Pradesh & Telangana Showcase
            </span>
            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.1]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              Real Estate, Open Plots, Villas & Flats in AP & Telangana
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl mx-auto">
              Verified residential and commercial properties across Vijayawada,
              Amaravati, Guntur, Visakhapatnam, Tirupati, Hyderabad, Gachibowli &{' '}
              {ALL_LOCALITIES.length - 7} more locations.
            </p>
          </div>

          {/* Interactive Showcase Carousel */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl aspect-[16/10] sm:aspect-[16/8] lg:aspect-[21/9]">
            <img
              key={activeSlide.id}
              src={activeSlide.image}
              alt={activeSlide.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06162B]/95 via-[#06162B]/35 to-transparent" />

            <button
              type="button"
              onClick={() =>
                setSlideIdx(
                  (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                )
              }
              aria-label="Previous slide"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-[#0284C7] text-white inline-flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white inline-flex items-center justify-center shadow-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2.5 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#0284C7] text-[10px] sm:text-[11px] font-bold tracking-wider text-white uppercase">
                  FEATURED {slideIdx + 1} OF {HERO_SLIDES.length} ·{' '}
                  {activeSlide.shortTitle}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {activeSlide.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <a
                    href={waLink(
                      `Hello ${SITE.brand}, I saw ${activeSlide.title} on ${SITE.domain}. Please share details and pricing.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Quote
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'offering', offeringId: activeSlide.id })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white text-xs sm:text-sm font-semibold border border-white/25 transition-colors"
                  >
                    View Details
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-end">
                <span className="font-mono text-xs text-white/85 tabular-nums">
                  {slideIdx + 1}/{HERO_SLIDES.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIdx
                          ? 'w-6 bg-sky-400'
                          : 'w-2 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center text-white"
                >
                  {autoPlay ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four-Column Key Metrics Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#0284C7] tabular-nums">
              {ALL_LOCALITIES.length}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              AP & Telangana Locations
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#0284C7] tabular-nums">
              {OFFERINGS.length}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Property Categories
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#0284C7] tabular-nums">
              Clear Title
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              CRDA / HMDA / DTCP Focus
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#0284C7] tabular-nums">
              7 Days
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Guided Site Visits & Tours
            </p>
          </div>
        </div>
      </section>

      {/* 3. Two-Column Spec Panel + Instant Online Estimate Form */}
      <section className="bg-[#0B2545] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
              Trusted Across Andhra Pradesh & Telangana
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Verified Real Estate Advisory for Every Buyer
            </h2>
            <p className="text-slate-200/90 text-sm sm:text-base leading-relaxed max-w-2xl">
              Shortlist open residential plots, gated community villas, high-rise
              apartments, duplex homes, commercial floors, and managed farmland directly
              from our Vijayawada head office ({SITE.officeCoordsText}).
            </p>

            <dl className="divide-y divide-white/10 border-y border-white/15 text-sm">
              {VALUE_SPECS.map((sp) => (
                <div
                  key={sp.key}
                  className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                >
                  <dt className="sm:col-span-4 font-bold text-white">{sp.key}</dt>
                  <dd className="sm:col-span-8 text-slate-200/90">{sp.val}</dd>
                </div>
              ))}
            </dl>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" />
                Call Now: {SITE.phoneDisplay}
              </a>
              <a
                href={waLink(
                  `Hello ${SITE.brand}, please share an instant estimate and available options in AP & Telangana.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Estimate
              </a>
            </div>
          </div>

          {/* Right White Instant Quote Card */}
          <div className="lg:col-span-5 bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <p className="text-[11px] font-bold tracking-wider text-amber-600 uppercase">
              Instant Online Estimate
            </p>
            <h3 className="font-display text-2xl font-bold text-[#0B2545] mt-1">
              Get Free AP & TS Site Visit
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Select your requirement to open a pre-filled WhatsApp request right away.
            </p>

            <form onSubmit={handleInstantSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="home-est-service"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Property Category
                </label>
                <select
                  id="home-est-service"
                  value={estService}
                  onChange={(e) => setEstService(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                >
                  {OFFERINGS.map((o) => (
                    <option key={o.id} value={o.title}>
                      {o.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="home-est-budget"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Target Budget
                </label>
                <select
                  id="home-est-budget"
                  value={estBudget}
                  onChange={(e) => setEstBudget(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                >
                  <option value="₹15 L – ₹50 L (Plots / Farm Units)">
                    ₹15 L – ₹50 L (Plots / Farm Units)
                  </option>
                  <option value="₹50 L – ₹1.2 Cr">₹50 L – ₹1.2 Cr</option>
                  <option value="₹1.2 Cr – ₹3 Cr (Villas / Commercial)">
                    ₹1.2 Cr – ₹3 Cr (Villas / Commercial)
                  </option>
                  <option value="₹3 Cr+ (Premium / Land)">
                    ₹3 Cr+ (Premium / Land)
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="home-est-loc"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Your AP / Telangana Locality
                </label>
                <input
                  id="home-est-loc"
                  type="text"
                  value={estLocation}
                  onChange={(e) => setEstLocation(e.target.value)}
                  placeholder="e.g., Vijayawada, Amaravati, Gachibowli, Vizag…"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                Get Free WhatsApp Quote
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 4. Real-Time Search Band */}
      <section className="bg-[#081D38] text-white py-14 border-t border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">
            Real-Time AP & Telangana Search
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">
            Search Any City, Corridor or Property Type
          </h2>
          <p className="text-sm text-slate-300 mt-1.5">
            Instant access to all {ALL_LOCALITIES.length} locations and {OFFERINGS.length}{' '}
            real estate categories.
          </p>

          <div className="relative mt-6">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type area or property (e.g., Vijayawada, Gachibowli, Open Plots, Villas…)"
              className="w-full h-13 pl-12 pr-4 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
            />

            {searchResults && (
              <div className="absolute inset-x-0 top-full mt-2 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 p-4 text-left z-20 max-h-80 overflow-y-auto">
                {searchResults.matchedOfferings.length === 0 &&
                searchResults.matchedCities.length === 0 ? (
                  <p className="text-sm text-slate-500 py-3 text-center">
                    No matches for “{searchQuery}”.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {searchResults.matchedOfferings.length > 0 && (
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase mb-2">
                          Property Categories
                        </p>
                        <div className="space-y-1">
                          {searchResults.matchedOfferings.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() =>
                                onNavigate({ page: 'offering', offeringId: o.id })
                              }
                              className="w-full px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center justify-between text-sm"
                            >
                              <span className="font-semibold text-[#0B2545]">
                                {o.title}
                              </span>
                              <span className="text-xs font-mono text-slate-500">
                                {o.priceTag}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.matchedCities.length > 0 && (
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase mb-2">
                          Locations in AP & Telangana
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {searchResults.matchedCities.map((c) => (
                            <button
                              key={c.slug}
                              type="button"
                              onClick={() =>
                                onNavigate({ page: 'city', citySlug: c.slug })
                              }
                              className="px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center justify-between text-sm text-left"
                            >
                              <span className="font-semibold text-[#0B2545]">
                                {c.name}
                              </span>
                              <span className="text-xs text-slate-500">{c.state}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-300">Popular Areas:</span>
            {[
              'Vijayawada',
              'Amaravati',
              'Guntur',
              'Visakhapatnam',
              'Hyderabad',
              'Gachibowli',
              'Kondapur',
              'Tirupati',
              'Warangal',
              'Kakinada',
            ].map((city) => {
              const rec = ALL_LOCALITIES.find((l) => l.name === city);
              if (!rec) return null;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => onNavigate({ page: 'city', citySlug: rec.slug })}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                >
                  {city}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Featured Solutions Grid (with Filter Counts + Corner Badge) */}
      <section className="py-16 lg:py-20 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0284C7]/10 text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Featured Properties
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545] mt-2">
              Real Estate Portfolio for AP & Telangana
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Filter by category or browse our complete directory below.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {FILTER_BUTTONS.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors border whitespace-nowrap ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7] hover:text-[#0B2545]'
                  }`}
                >
                  {btn.label} ({countFor(btn.id)})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOfferings.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0284C7] text-white text-[11px] font-semibold shadow-sm">
                    {item.highlightBadge}
                  </span>
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B2545]">
                      {item.title}
                    </h3>
                    <p className="text-xs font-mono text-[#0284C7] font-medium mt-1 tabular-nums">
                      {item.priceTag}
                    </p>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'offering', offeringId: item.id })
                      }
                      className="flex-1 py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold transition-colors"
                    >
                      Explore Details
                    </button>
                    <a
                      href={waLink(
                        `Hello ${SITE.brand}, please share pricing and availability for ${item.title} (${item.priceTag}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp about ${item.title}`}
                      className="w-10 h-10 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white inline-flex items-center justify-center shrink-0 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'services' })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              View All {OFFERINGS.length} Property Categories →
            </button>
          </div>
        </div>
      </section>

      {/* 6. Complete Directory Catalog */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#0B2545] text-[11px] font-bold tracking-wider uppercase">
              Complete Property Catalog
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545] mt-2">
              All Properties, Corridors & Advisory Guides
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Direct links to every residential, plot, commercial, and farmland category
              across Andhra Pradesh and Telangana.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATALOG_GROUPS.map((group) => (
              <div
                key={group.title}
                className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC]"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                  <h3 className="font-display text-sm font-bold text-[#0B2545]">
                    {group.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-[#0284C7]/10 text-[#0284C7] font-mono text-[11px] font-bold tabular-nums">
                    {group.items.length}
                  </span>
                </div>
                <ul className="space-y-2">
                  {group.items.map((link) => (
                    <li key={link.label}>
                      <button
                        type="button"
                        onClick={() => onNavigate(link.target)}
                        className="text-xs sm:text-sm text-slate-700 hover:text-[#0284C7] hover:underline underline-offset-2 text-left transition-colors"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'locations' })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 hover:border-[#0284C7] text-[#0B2545] hover:text-[#0284C7] text-sm font-semibold transition-colors"
            >
              Open Searchable Locations & Directory →
            </button>
          </div>
        </div>
      </section>

      {/* 7. All AP & Telangana Locations Matrix (Video 00:36–00:39) */}
      <section className="py-16 lg:py-20 bg-[#F4F7FA] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0284C7]/10 text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              AP & Telangana Complete Coverage
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545] mt-2">
              All {ALL_LOCALITIES.length} Locations We Serve
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Click any city to view its dedicated page, map focus, and doorstep site
              visit availability.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'vja360' })}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
            >
              <MapPin className="w-4 h-4" />
              Vijayawada 360° Explorer (N · S · E · W · Central · 86 Wards) →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REGION_BELTS.map((belt) => (
              <div
                key={belt.id}
                className="border border-slate-200 rounded-xl p-5 bg-white"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0B2545]">
                      {belt.title}
                    </h3>
                    <p className="text-[11px] text-slate-500">{belt.state}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[11px] font-semibold tabular-nums">
                    {belt.cities.length} Areas
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {belt.cities.slice(0, 14).map((city) => {
                    const rec = ALL_LOCALITIES.find((l) => l.name === city);
                    if (!rec) return null;
                    return (
                      <a
                        key={city}
                        href={`/locations/${rec.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate({ page: 'city', citySlug: rec.slug });
                        }}
                        className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] text-xs font-medium text-slate-700 transition-colors"
                      >
                        {city}
                      </a>
                    );
                  })}
                  {belt.cities.length > 14 && (
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'locations' })}
                      className="px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0284C7] hover:bg-[#0284C7] hover:text-white text-xs font-semibold transition-colors"
                    >
                      +{belt.cities.length - 14} more →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'locations' })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#0284C7] text-[#0284C7] hover:bg-[#0284C7] hover:text-white text-sm font-semibold transition-colors"
            >
              Open Searchable Locations Directory ({ALL_LOCALITIES.length}) →
            </button>
          </div>
        </div>
      </section>

      {/* 8. FAQ Accordion */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-xs font-bold tracking-widest text-[#0284C7] uppercase">
              Frequently Asked Questions
            </p>
            <h2 className="font-display text-3xl font-bold text-[#0B2545] mt-2">
              Questions Buyers Often Ask
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={`bg-white border rounded-xl overflow-hidden transition-colors ${
                    isOpen ? 'border-[#0284C7]' : 'border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display text-sm sm:text-base font-bold text-[#0B2545] hover:bg-slate-50 transition-colors"
                  >
                    <span>
                      Q{idx + 1}: {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#0284C7] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 text-sm leading-relaxed text-slate-600 border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
