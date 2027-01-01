import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Target,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ALL_LOCALITIES,
  GALLERY_PHOTOS,
  OFFERINGS,
  REGION_BELTS,
  SITE,
  slugify,
  waLink,
  type GalleryPhoto,
} from '../data/directory';
import type { RouteView } from './PortalHeader';
import { SingleLocationMap } from './SingleLocationMap';

/* =========================================================
   Shared Dark Navy Sub-Page Header
   ========================================================= */
function PageBanner({
  title,
  subtitle,
  crumbs,
  onNavigate,
}: {
  title: string;
  subtitle?: string;
  crumbs: { label: string; target?: RouteView }[];
  onNavigate: (next: RouteView) => void;
}) {
  return (
    <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-center gap-2 text-xs text-sky-200 mb-4"
        >
          {crumbs.map((c, idx) => (
            <span key={c.label} className="inline-flex items-center gap-2">
              {c.target ? (
                <button
                  type="button"
                  onClick={() => onNavigate(c.target!)}
                  className="hover:text-white underline-offset-2 hover:underline"
                >
                  {c.label}
                </button>
              ) : (
                <span className="text-white/80">{c.label}</span>
              )}
              {idx < crumbs.length - 1 && <span aria-hidden="true">/</span>}
            </span>
          ))}
        </nav>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   Shared Complete Directory + Inline Dark Navy Visit Strip
   ========================================================= */
const SERVICE_GROUPS = [
  {
    heading: 'Residential & Villas',
    ids: ['gated-villas', 'highrise-apartments', 'duplex-homes'],
  },
  {
    heading: 'Plots, Land & Farmland',
    ids: ['open-plots', 'managed-farmland'],
  },
  {
    heading: 'Commercial & Leasing',
    ids: ['commercial-spaces'],
  },
];

function CompleteDirectorySection({
  onNavigate,
}: {
  onNavigate: (n: RouteView) => void;
}) {
  return (
    <section className="py-14 lg:py-16 bg-[#F4F7FA] border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
            AP & Telangana Complete Directory
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545]">
            All {OFFERINGS.length} Property Categories & {ALL_LOCALITIES.length} Locations
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dedicated real estate advisory teams covering every growth corridor, gated
            community, and plot layout across {SITE.statesLabel}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Directory Card: Property Categories */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-[#0B2545] tabular-nums">
                Property Categories ({OFFERINGS.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'services' })}
                className="text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                All {OFFERINGS.length} Categories
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="py-5 space-y-5 flex-1">
              {SERVICE_GROUPS.map((grp) => (
                <div key={grp.heading} className="space-y-2.5">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    {grp.heading}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {grp.ids.map((id) => {
                      const off = OFFERINGS.find((o) => o.id === id);
                      if (!off) return null;
                      return (
                        <button
                          key={off.id}
                          type="button"
                          onClick={() =>
                            onNavigate({ page: 'offering', offeringId: off.id })
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#E0F2FE]/40 text-xs font-medium text-slate-700 transition-colors"
                        >
                          {off.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'services' })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-[#0284C7] hover:text-[#0284C7] text-xs font-semibold text-slate-700 transition-colors"
              >
                Browse All {OFFERINGS.length} Services
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Directory Card: AP & Telangana Locations */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-[#0B2545] tabular-nums">
                AP & Telangana Service Areas ({ALL_LOCALITIES.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'locations' })}
                className="text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                All {ALL_LOCALITIES.length} Locations
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="py-5 space-y-5 flex-1">
              {REGION_BELTS.map((belt) => (
                <div key={belt.id} className="space-y-2.5">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        belt.state === 'Andhra Pradesh'
                          ? 'bg-[#0284C7]'
                          : 'bg-[#16A34A]'
                      }`}
                      aria-hidden="true"
                    />
                    {belt.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {belt.cities.map((cityName) => (
                      <button
                        key={cityName}
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'city', citySlug: slugify(cityName) })
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#E0F2FE]/40 text-xs font-medium text-slate-700 transition-colors"
                      >
                        {cityName}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'locations' })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-[#0284C7] hover:text-[#0284C7] text-xs font-semibold text-slate-700 transition-colors"
              >
                Explore All {ALL_LOCALITIES.length} Locations
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Inline Dark Navy Visit Strip */}
        <div className="mt-8 rounded-2xl bg-[#0B2545] text-white px-6 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-md">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#0284C7]/20 border border-sky-400/30 text-sky-300 inline-flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-base sm:text-lg font-bold leading-snug">
                Need a Guided Property Site Visit in AP & Telangana?
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Plot, villa, and apartment shortlists dispatched from our Vijayawada head
                office ({SITE.officeCoordsText}).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call: {SITE.phoneDisplay}
            </a>
            <a
              href={waLink(
                `Hello ${SITE.brand}, I would like to book a free site visit / quotation in Andhra Pradesh or Telangana.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Instant Quote
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   1. ABOUT US PAGE
   ========================================================= */
export function AboutView({ onNavigate }: { onNavigate: (n: RouteView) => void }) {

  const fiveSteps = [
    {
      step: 'Step 1: Requirement Brief',
      detail: `Call or message us on WhatsApp with your preferred city, property type, and budget across ${SITE.statesLabel}.`,
    },
    {
      step: 'Step 2: Shortlist & Docs',
      detail:
        'Review approved layout maps, link documents, floor plans, and current rate sheets tailored to your corridor.',
    },
    {
      step: 'Step 3: Site Visit / Video Tour',
      detail:
        'Join our advisors for an in-person plot, villa, or model-flat visit — or a live WhatsApp video walkthrough.',
    },
    {
      step: 'Step 4: Loan & Verification',
      detail:
        'Clear encumbrance verification, transparent cost breakup, and smooth bank loan coordination.',
    },
    {
      step: 'Step 5: Registration & Handover',
      detail:
        'End-to-end sub-registrar support, sale deed registration, and hassle-free property handover.',
    },
  ];

  return (
    <div>
      {/* 1. Dark Navy Page Banner */}
      <PageBanner
        title={`About ${SITE.brand}`}
        crumbs={[{ label: 'Home', target: { page: 'home' } }, { label: 'About Us' }]}
        onNavigate={onNavigate}
      />

      {/* 2. Our Story & Legacy Split */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Our Story & Legacy
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545] leading-tight">
              Trusted Real Estate Advisory Across AP & Telangana
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-[15px]">
              Founded to bring clarity and confidence to property buying across Andhra
              Pradesh and Telangana, <strong>{SITE.brand}</strong> guides homebuyers,
              families, and investors from our Vijayawada head office (
              <span className="font-mono text-xs tabular-nums">
                {SITE.officeCoordsText}
              </span>
              ) across {ALL_LOCALITIES.length} active regional hubs.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-[15px]">
              Our portfolio focuses exclusively on verified real estate — gated community
              villas, 2/3/4 BHK high-rise apartments, open residential plots, commercial
              retail and office spaces, independent duplex homes, and managed farmland
              retreats — backed by transparent pricing and end-to-end documentation
              guidance.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Speak With An Expert
              </a>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#0284C7] text-[#0284C7] hover:bg-[#E0F2FE]/60 text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Book Free Site Visit
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg aspect-[16/11] bg-slate-100">
              <img
                src="/src/assets/images/re_hero_villa_1798732113176.jpg"
                alt="Ajarealventures gated villa community in Andhra Pradesh & Telangana"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Three-Column Value Cards */}
      <section className="py-12 lg:py-14 bg-[#F4F7FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Target,
              title: 'Our Mission',
              body: 'Make property shortlisting, site inspection, and registration simple and worry-free while helping families invest with confidence across AP & Telangana.',
            },
            {
              icon: ShieldCheck,
              title: 'Verification Standard',
              body: 'We prioritize clear-title layout corridors (CRDA, HMDA, DTCP where applicable) with transparent per sq. yd. / sq. ft. rate sheets and encumbrance checks.',
            },
            {
              icon: Users,
              title: 'Buyer First',
              body: 'Free site visits, honest pricing without surprise fees, live NRI video walkthroughs, prompt WhatsApp coordination, and dedicated registration support.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] text-[#0284C7] inline-flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B2545]">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{card.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. How We Work — Seamless 5-Step Process */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              How We Work
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Our Seamless 5-Step Process
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {fiveSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2 hover:border-[#0284C7]/60 transition-colors"
              >
                <h3 className="font-display text-sm font-bold text-[#0B2545]">
                  {item.step}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 & 6. AP & Telangana Complete Directory + Inline Dark Navy Strip */}
      <CompleteDirectorySection onNavigate={onNavigate} />

      {/* 7. Bottom Full-Width Blue CTA Band */}
      <section className="bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0B4F8A] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
            Need Guidance on a Plot, Villa, Flat or Commercial Property?
          </h2>
          <p className="text-sm sm:text-base text-sky-100 max-w-2xl mx-auto leading-relaxed">
            Contact our {SITE.statesLabel} team for personalized recommendations and a free
            guided site visit.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#071A33] hover:bg-[#0B2545] text-white text-sm font-semibold tabular-nums whitespace-nowrap transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call: {SITE.phoneDisplay}
            </a>
            <a
              href={waLink(
                `Hello ${SITE.brand}, please guide me on available properties across AP & Telangana.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   1B. COMPLETE SERVICE CATALOG PAGE
   ========================================================= */
export function ServicesCatalogView({
  onNavigate,
}: {
  onNavigate: (n: RouteView) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const filterTabs = [
    { id: 'all', label: `All Services (${OFFERINGS.length})` },
    {
      id: 'residential',
      label: `Residential & Villas (${OFFERINGS.filter((o) => o.filter === 'residential').length})`,
    },
    {
      id: 'plots',
      label: `Plots & Land (${OFFERINGS.filter((o) => o.filter === 'plots').length})`,
    },
    {
      id: 'commercial',
      label: `Commercial (${OFFERINGS.filter((o) => o.filter === 'commercial').length})`,
    },
  ];

  const badgeLabel = (f: string) => {
    if (f === 'residential') return 'Residential';
    if (f === 'plots') return 'Plots & Land';
    return 'Commercial';
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFERINGS.filter((off) => {
      const catMatch = filter === 'all' || off.filter === filter;
      const qMatch =
        !q ||
        off.title.toLowerCase().includes(q) ||
        off.tagline.toLowerCase().includes(q) ||
        off.kicker.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [query, filter]);

  return (
    <div>
      {/* Dark Navy Hero with Search */}
      <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-bold tracking-wider uppercase">
            Complete Property Catalog
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            All {OFFERINGS.length} Real Estate Categories in AP & Telangana
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
            Explore gated community villas, high-rise apartments, open residential plots,
            duplex homes, commercial spaces, and managed farmland across{' '}
            {ALL_LOCALITIES.length} hubs.
          </p>

          <div className="max-w-xl mx-auto relative pt-2">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-[calc(50%+4px)] -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search properties (e.g., villas, open plots, apartments, farmland)..."
              className="w-full h-12 pl-12 pr-4 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
        </div>
      </section>

      {/* Filter Pills + 3-Column Catalog Grid */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  filter === tab.id
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs font-medium text-slate-500 mb-8 tabular-nums">
            Showing {results.length} of {OFFERINGS.length} Real Estate Categories
          </p>

          {results.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3">
              <p className="text-sm font-semibold text-[#0B2545]">
                No matching properties found for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-semibold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {results.map((off) => (
                <button
                  key={off.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'offering', offeringId: off.id })}
                  className="text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E0F2FE] text-[#0284C7] text-[10px] font-bold tracking-wider uppercase">
                      {badgeLabel(off.filter)}
                    </span>
                    <h2 className="font-display text-base font-bold text-[#0B2545] group-hover:text-[#0284C7] mt-3 leading-snug transition-colors">
                      {off.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                      {off.tagline}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-semibold text-[#0B2545] tabular-nums truncate">
                      {off.priceTag}
                    </span>
                    <span className="text-xs font-semibold text-[#0284C7] whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                      View Details
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Top Growth Corridors Quick Jump Banner */}
          <div className="mt-12 rounded-2xl border border-sky-200/80 bg-[#F0F7FD] p-6 sm:p-8 text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0284C7] border border-sky-200 text-[10px] font-bold tracking-wider uppercase">
              High-Growth Corridors
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2545]">
              Explore Key Hubs in Andhra Pradesh & Telangana
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {['Vijayawada', 'Amaravati', 'Guntur', 'Visakhapatnam', 'Hyderabad', 'Gachibowli', 'Tirupati', 'Warangal'].map(
                (cityName) => (
                  <button
                    key={cityName}
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'city', citySlug: slugify(cityName) })
                    }
                    className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] text-xs font-semibold text-slate-700 transition-colors"
                  >
                    {cityName}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      <CompleteDirectorySection onNavigate={onNavigate} />
    </div>
  );
}

/* =========================================================
   2. DYNAMIC PROPERTY / SERVICE PAGE (+ LOCALIZED CITY COMBO)
   ========================================================= */
export function OfferingDetailView({
  offeringId,
  citySlug,
  onNavigate,
}: {
  offeringId: string;
  citySlug?: string;
  onNavigate: (n: RouteView) => void;
}) {
  const offering = OFFERINGS.find((o) => o.id === offeringId) ?? OFFERINGS[0];
  const city = citySlug ? ALL_LOCALITIES.find((c) => c.slug === citySlug) : undefined;
  const [openFaq, setOpenFaq] = useState<number>(0);

  const pageTitle = city
    ? `${offering.title} in ${city.name}`
    : `${offering.title} in AP & Telangana`;

  const relatedOfferings = useMemo(() => {
    const sameGroup = OFFERINGS.filter(
      (o) => o.id !== offering.id && o.group === offering.group
    );
    const others = OFFERINGS.filter(
      (o) => o.id !== offering.id && o.group !== offering.group
    );
    return [...sameGroup, ...others].slice(0, 8);
  }, [offering]);

  const serviceFaqs = useMemo(
    () => [
      {
        q: `How do pricing and estimates work for ${offering.title}${city ? ` in ${city.name}` : ''}?`,
        a: `Typical indicative range is ${offering.priceTag}. Contact ${SITE.brand} at ${SITE.phoneDisplay} for a free site visit and itemized written quote with zero hidden charges.`,
      },
      {
        q: `Which locations across Andhra Pradesh & Telangana are covered?`,
        a: `We serve all ${ALL_LOCALITIES.length} hubs including Vijayawada (Head Office ${SITE.officeCoordsText}), Amaravati, Guntur, Visakhapatnam, Tirupati, Rajahmundry, Hyderabad, Gachibowli, Kondapur, and Warangal.`,
      },
      {
        q: `How do I book a free visit or live video walkthrough?`,
        a: `Tap WhatsApp Instant Quote or call ${SITE.phoneDisplay}. Our advisors schedule in-person site inspections 7 days a week (${SITE.hours}) as well as live video calls for outstation or NRI buyers.`,
      },
    ],
    [offering, city]
  );

  const statStrip = [
    { value: 'Free Visit', label: 'Custom Quote' },
    ...offering.quickStats,
  ];

  return (
    <div>
      {/* Hero: Centered Navy Hero (default) or Split Navy Hero (city-localized) */}
      {city ? (
        <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-sky-200 mb-6"
            >
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="hover:text-white hover:underline"
              >
                Home
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'locations' })}
                className="hover:text-white hover:underline"
              >
                Locations
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'city', citySlug: city.slug })}
                className="hover:text-white hover:underline"
              >
                {city.name}
              </button>
              <span>/</span>
              <span className="text-white">{offering.shortTitle}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-semibold">
                    {city.name} · {city.state}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-semibold">
                    {offering.highlightBadge}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight">
                  {pageTitle}
                </h1>
                <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {offering.summary}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl pt-1">
                  {statStrip.map((st) => (
                    <div
                      key={st.label}
                      className="rounded-lg bg-white/10 border border-white/15 p-3"
                    >
                      <p className="font-display font-bold text-sm text-white tabular-nums">
                        {st.value}
                      </p>
                      <p className="text-[11px] text-sky-200">{st.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={waLink(
                      `Hello ${SITE.brand}, please share details and site visit slots for ${pageTitle} (${offering.priceTag}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Book Free Visit
                  </a>
                  <a
                    href={SITE.phoneHref}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
                  >
                    <Phone className="w-4 h-4" />
                    Call: {SITE.phoneDisplay}
                  </a>
                  <select
                    aria-label="Switch location"
                    value={city.slug}
                    onChange={(e) =>
                      onNavigate({
                        page: 'offering',
                        offeringId: offering.id,
                        citySlug: e.target.value || undefined,
                      })
                    }
                    className="h-11 px-3 rounded-lg bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    <option value="">All AP & TS Locations</option>
                    {ALL_LOCALITIES.map((l) => (
                      <option key={l.slug} value={l.slug}>
                        {l.name} ({l.state === 'Andhra Pradesh' ? 'AP' : 'TS'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#0B2545]">
                  <div className="aspect-[16/11]">
                    <img
                      src={offering.image}
                      alt={pageTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{pageTitle}</p>
                      <p className="text-xs text-sky-200 mt-0.5 tabular-nums">
                        {offering.priceTag}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'city', citySlug: city.slug })}
                      className="px-3.5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      {city.name} Hub
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-14 lg:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-bold tracking-wider uppercase">
              {offering.kicker}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              {pageTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
              {offering.tagline} Serving all {ALL_LOCALITIES.length}{' '}
              {SITE.statesLabel} hubs with guided visits, clear documentation & transparent
              pricing.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={waLink(
                  `Hello ${SITE.brand}, please share details and quote for ${pageTitle} (${offering.priceTag}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Instant Quote
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold tabular-nums whitespace-nowrap transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call: {SITE.phoneDisplay}
              </a>
            </div>

            <nav
              aria-label="Breadcrumb"
              className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-sky-200"
            >
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="hover:text-white hover:underline"
              >
                Home
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'services' })}
                className="hover:text-white hover:underline"
              >
                Services
              </button>
              <span>/</span>
              <span className="text-white/85">{offering.title}</span>
            </nav>
          </div>
        </section>
      )}

      {/* 4-Column Stat Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {statStrip.map((st) => (
            <div key={st.label}>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#0284C7] tabular-nums">
                {st.value}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1">{st.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Overview Split: Benefits + Quote Box vs Featured Photo */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Overview & Key Benefits
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Why Choose {SITE.brand} for {offering.shortTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {offering.summary}
            </p>

            <ul className="space-y-3 text-sm text-slate-700 pt-1">
              {offering.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-1" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Indicative Range
                </p>
                <p className="font-display text-lg font-bold text-[#0284C7] tabular-nums">
                  {offering.priceTag}
                </p>
              </div>
              <a
                href={waLink(
                  `Hello ${SITE.brand}, please share exact quotation for ${pageTitle}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Get Exact Estimate
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg aspect-[16/11] bg-slate-100">
              <img
                src={offering.image}
                alt={pageTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications Table */}
      <section className="py-14 bg-[#F4F7FA] border-y border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Project Details
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Technical Specifications
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <dl className="divide-y divide-slate-200/80">
              {offering.specs.map((sp) => (
                <div
                  key={sp.label}
                  className="px-5 sm:px-7 py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                >
                  <dt className="sm:col-span-4 font-bold text-[#0B2545]">
                    {sp.label}
                  </dt>
                  <dd className="sm:col-span-8 text-slate-600">{sp.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Available Across All 37 Locations Card */}
      <section className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-sky-200/80 bg-[#F4F9FD] p-6 sm:p-9 text-center space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0284C7] border border-sky-200 text-[10px] font-bold tracking-wider uppercase">
              AP & Telangana Coverage
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Available Across All {ALL_LOCALITIES.length} AP & Telangana Locations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Free site visit and sample demo available in every listed city and corridor:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {(() => {
                const top = ALL_LOCALITIES.slice(0, 36);
                if (city && !top.some((x) => x.slug === city.slug)) {
                  top.unshift(city);
                }
                return top.map((l) => {
                  const active = city?.slug === l.slug;
                  return (
                    <a
                      key={l.slug}
                      href={`/properties/${offering.id}/${l.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({
                          page: 'offering',
                          offeringId: offering.id,
                          citySlug: l.slug,
                        });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#0B2545] text-white border-[#0B2545]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7]'
                      }`}
                    >
                      {l.name}
                    </a>
                  );
                });
              })()}
              <button
                type="button"
                onClick={() => onNavigate({ page: 'locations' })}
                className="px-3.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
              >
                All {ALL_LOCALITIES.length} Locations →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-14 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Got Questions?
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {serviceFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-display text-sm sm:text-[15px] font-bold text-[#0B2545]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#0284C7] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Services Grid */}
      <section className="py-14 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-9 space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Explore More
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Related Services
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedOfferings.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'offering',
                    offeringId: rel.id,
                    citySlug: city?.slug,
                  })
                }
                className="text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-xl p-5 transition-all hover:shadow-sm group flex flex-col justify-between"
              >
                <p className="font-display text-sm sm:text-[15px] font-bold text-[#0B2545] group-hover:text-[#0284C7] leading-snug transition-colors">
                  {rel.title}
                </p>
                <span className="mt-3 text-xs font-semibold text-[#0284C7] inline-flex items-center gap-1">
                  View Details
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Complete Directory + Inline Dark Navy Visit Strip */}
      <CompleteDirectorySection onNavigate={onNavigate} />

      {/* Project Photos Gallery */}
      <section className="py-14 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-7 space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[11px] font-bold tracking-wider uppercase">
              Project Photos
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {offering.shortTitle} Gallery
            </h2>
            <p className="text-sm text-slate-600">
              Sample views and completed works across Andhra Pradesh & Telangana.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {offering.gallery.map((img, i) => (
              <div
                key={`${img}-${i}`}
                className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs"
              >
                <div className="aspect-[16/10] bg-slate-100">
                  <img
                    src={img}
                    alt={`${pageTitle} view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="px-4 py-3 text-xs font-medium text-slate-600">
                  {offering.shortTitle} · {city ? city.name : SITE.statesLabel} (View{' '}
                  {i + 1})
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Full-Width Blue CTA Band */}
      <section className="bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0B4F8A] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
            Get a Free Quote for {offering.shortTitle}
          </h2>
          <p className="text-sm sm:text-base text-sky-100 max-w-2xl mx-auto leading-relaxed">
            Site visits and doorstep measurements across all {ALL_LOCALITIES.length}{' '}
            {SITE.statesLabel} locations with transparent pricing.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={waLink(
                `Hello ${SITE.brand}, please share a free quote for ${pageTitle}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp For Free Quote
            </a>
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#071A33] hover:bg-[#0B2545] text-white text-sm font-semibold tabular-nums whitespace-nowrap transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call: {SITE.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   3. SEARCHABLE ALL LOCATIONS DIRECTORY
   ========================================================= */
export function LocationsDirectoryView({
  onNavigate,
}: {
  onNavigate: (n: RouteView) => void;
}) {
  const [query, setQuery] = useState('');
  const [beltFilter, setBeltFilter] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState<number>(48);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_LOCALITIES.filter((loc) => {
      const beltMatch =
        beltFilter === 'all' ||
        beltFilter === loc.state ||
        beltFilter === loc.beltId ||
        beltFilter === loc.ulbType;
      const queryMatch =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.beltTitle.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q) ||
        loc.ulbType.toLowerCase().includes(q);
      return beltMatch && queryMatch;
    });
  }, [query, beltFilter]);

  const visibleResults = query.trim()
    ? results
    : results.slice(0, visibleLimit);

  return (
    <div>
      {/* Dark Navy Hero with Search */}
      <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-bold tracking-wider uppercase">
            AP & Telangana Coverage Directory
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Real Estate Across All {ALL_LOCALITIES.length} Locations
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto leading-relaxed">
            Filter by state or corridor to open your city&apos;s dedicated hub page,
            live Google Map focus, and free site-visit booking.
          </p>

          <div className="max-w-xl mx-auto relative pt-2">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-[calc(50%+4px)] -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Vijayawada, Amaravati, Gachibowli, Visakhapatnam..."
              className="w-full h-12 pl-12 pr-4 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {[
              { id: 'all', label: `All Zones (${ALL_LOCALITIES.length})` },
              {
                id: 'Andhra Pradesh',
                label: `Andhra Pradesh (${ALL_LOCALITIES.filter((l) => l.state === 'Andhra Pradesh').length})`,
              },
              {
                id: 'Telangana',
                label: `Telangana (${ALL_LOCALITIES.filter((l) => l.state === 'Telangana').length})`,
              },
              ...REGION_BELTS.map((b) => ({
                id: b.id,
                label: `${b.title} (${b.cities.length})`,
              })),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBeltFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  beltFilter === tab.id
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs font-medium text-slate-500 mb-8 tabular-nums">
            Showing {visibleResults.length} of {results.length} matched ({ALL_LOCALITIES.length} total official AP &amp; Telangana locations)
          </p>

          {results.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3">
              <p className="text-sm font-semibold text-[#0B2545]">
                No locations matched &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setBeltFilter('all');
                  setVisibleLimit(48);
                }}
                className="px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-semibold"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleResults.map((loc) => (
                  <a
                    key={loc.slug}
                    href={`/locations/${loc.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ page: 'city', citySlug: loc.slug });
                    }}
                    className="text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase ${
                            loc.state === 'Andhra Pradesh'
                              ? 'bg-[#E0F2FE] text-[#0284C7]'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {loc.state === 'Andhra Pradesh' ? 'AP' : 'TS'}
                        </span>
                        <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase truncate">
                          {loc.isHeadOffice ? 'Head Office' : loc.ulbType}
                        </span>
                      </div>
                      <h2 className="font-display text-base font-bold text-[#0B2545] group-hover:text-[#0284C7] leading-snug transition-colors">
                        {loc.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">{loc.beltTitle}</p>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-2">
                        {loc.note}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500 font-medium">Free Site Visit</span>
                      <span className="font-semibold text-[#0284C7] whitespace-nowrap shrink-0 tabular-nums">
                        {OFFERINGS.length} Property Pages →
                      </span>
                    </div>
                  </a>
                ))}
              </div>

              {!query.trim() && results.length > visibleLimit && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 60)}
                    className="px-6 py-2.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold transition-colors"
                  >
                    Load More Locations ({results.length - visibleLimit} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(results.length)}
                    className="px-5 py-2.5 rounded-lg border border-slate-300 hover:border-[#0284C7] text-slate-700 hover:text-[#0284C7] text-sm font-semibold transition-colors"
                  >
                    Show All {results.length}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <CompleteDirectorySection onNavigate={onNavigate} />
    </div>
  );
}

/* =========================================================
   4. DEDICATED CITY HUB PAGE (WITH LIVE GOOGLE MAP)
   ========================================================= */
export function LocationHubView({
  citySlug,
  onNavigate,
}: {
  citySlug: string;
  onNavigate: (n: RouteView) => void;
}) {
  const city =
    ALL_LOCALITIES.find((l) => l.slug === citySlug) ?? ALL_LOCALITIES[0];
  const nearby = ALL_LOCALITIES.filter(
    (l) => l.beltId === city.beltId && l.slug !== city.slug
  ).slice(0, 18);

  return (
    <div>
      <PageBanner
        title={`Real Estate in ${city.name}`}
        subtitle={`${city.ulbType} · ${city.beltTitle}, ${city.state} · Guided property site tours, plot shortlists, villas, apartments & commercial spaces.`}
        crumbs={[
          { label: 'Home', target: { page: 'home' } },
          { label: 'Locations', target: { page: 'locations' } },
          { label: city.name },
        ]}
        onNavigate={onNavigate}
      />

      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7]">
              <MapPin className="w-4 h-4" />
              {city.state} {city.isHeadOffice ? '· Head Office Hub' : '· Active Corridor'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
              Dedicated Coverage in {city.name}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{city.note}</p>

            <div className="flex flex-wrap gap-3">
              <a
                href={waLink(
                  `Hello ${SITE.brand}, I am looking for properties / site visits in ${city.name}, ${city.state}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp {city.name} Desk
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {SITE.phoneDisplay}
              </a>
            </div>

            {nearby.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2.5">
                  Nearby Hubs in {city.beltTitle}
                </p>
                <div className="flex flex-wrap gap-2">
                  {nearby.map((n) => (
                    <button
                      key={n.slug}
                      type="button"
                      onClick={() => onNavigate({ page: 'city', citySlug: n.slug })}
                      className="px-3 py-1.5 rounded-md bg-slate-100 hover:bg-[#0284C7] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                    >
                      {n.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <SingleLocationMap
              query={city.isHeadOffice ? undefined : `${city.name}, ${city.state}`}
              label={
                city.isHeadOffice
                  ? SITE.officeName
                  : `${city.name} Service Corridor`
              }
            />
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545] mb-8">
            All {OFFERINGS.length} Property Categories in {city.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {OFFERINGS.map((off) => (
              <button
                key={off.id}
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'offering',
                    offeringId: off.id,
                    citySlug: city.slug,
                  })
                }
                className="text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-xl p-5 flex items-start gap-4 transition-all hover:shadow-sm"
              >
                <img
                  src={off.image}
                  alt={off.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-16 rounded-lg object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-[#0B2545] truncate">
                    {off.title}
                  </p>
                  <p className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    {off.priceTag}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] mt-2">
                    View in {city.name}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   5. PHOTO GALLERY + FULL-SCREEN LIGHTBOX VIEWER
   ========================================================= */
const GALLERY_CATS = [
  'All',
  'Villas',
  'Apartments',
  'Plots & Land',
  'Commercial',
] as const;

export function GalleryView({ onNavigate }: { onNavigate: (n: RouteView) => void }) {
  const [cat, setCat] = useState<(typeof GALLERY_CATS)[number]>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const visiblePhotos =
    cat === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === cat);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setZoomed(false);
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % visiblePhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setZoomed(false);
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIdx, visiblePhotos.length]);

  const activePhoto: GalleryPhoto | null =
    lightboxIdx !== null ? visiblePhotos[lightboxIdx] ?? null : null;

  return (
    <div>
      <PageBanner
        title="Our Live Property Gallery"
        subtitle="Explore gated community villas, high-rise apartments, open residential plots, commercial spaces, and managed farmland across Andhra Pradesh & Telangana."
        crumbs={[{ label: 'Home', target: { page: 'home' } }, { label: 'Gallery' }]}
        onNavigate={onNavigate}
      />

      <section className="py-12 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {GALLERY_CATS.map((c) => {
              const count =
                c === 'All'
                  ? GALLERY_PHOTOS.length
                  : GALLERY_PHOTOS.filter((p) => p.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCat(c);
                    setLightboxIdx(null);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                    cat === c
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  {c} <span className="opacity-75 font-mono tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePhotos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(idx);
                }}
                className="group relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 aspect-[16/11] text-left shadow-xs hover:shadow-lg transition-shadow"
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-300 ${
                    photo.focalClass
                      ? `${photo.focalClass} group-hover:scale-[1.3]`
                      : 'group-hover:scale-105'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081D38]/90 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0284C7] text-white text-[11px] font-semibold">
                  {photo.badge}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="font-display font-bold text-sm sm:text-base">
                    {photo.title}
                  </p>
                  <p className="text-xs text-sky-200 mt-0.5 inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {photo.location}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#05101F]/95 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIdx(null)}
          role="dialog"
          aria-modal="true"
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono text-xs text-slate-300 tabular-nums">
              {lightboxIdx + 1} / {visiblePhotos.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" /> Reset Zoom
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" /> Zoom In
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-red-600 text-white inline-flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 overflow-hidden max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setLightboxIdx(
                  (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
                );
              }}
              aria-label="Previous photo"
              className="absolute left-2 sm:left-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={activePhoto.image}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[62vh] max-w-full rounded-xl object-contain transition-transform duration-300 cursor-zoom-in ${
                zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
              }`}
            />

            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length);
              }}
              aria-label="Next photo"
              className="absolute right-2 sm:right-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white inline-flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Info + WhatsApp Quote Bar */}
          <div
            className="max-w-5xl w-full mx-auto bg-[#0B2545] border border-white/15 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs text-sky-300 font-medium">
                {activePhoto.badge} · {activePhoto.location}
              </p>
              <p className="font-display text-lg font-bold mt-0.5">
                {activePhoto.title}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">{activePhoto.caption}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={waLink(
                  `Hi ${SITE.brand}, I saw "${activePhoto.title}" (${activePhoto.location}) in your gallery. Please share details and quotation.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                Quote on WhatsApp
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" />
                Call {SITE.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   6. CONTACT PAGE (ENQUIRY FORM + INFO CARD + GOOGLE MAP)
   ========================================================= */
export function ContactView({ onNavigate }: { onNavigate: (n: RouteView) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(OFFERINGS[0].title);
  const [details, setDetails] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErr('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setErr('Please enter a valid 10-digit mobile number.');
      return;
    }
    setErr(null);
    const msg = [
      `Hello ${SITE.brand}, new enquiry from ${SITE.domain}:`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Interested In: ${service}`,
      details.trim() ? `Details: ${details.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    setSubmitted(msg);
  };

  return (
    <div>
      <PageBanner
        title={`Contact ${SITE.brand}`}
        subtitle={`Reach our Vijayawada head office (${SITE.officeCoordsText}) for guided property visits, transparent pricing, and documentation support across ${SITE.statesLabel}.`}
        crumbs={[{ label: 'Home', target: { page: 'home' } }, { label: 'Contact' }]}
        onNavigate={onNavigate}
      />

      <section className="py-14 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left White Enquiry Form Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <p className="text-xs font-bold tracking-widest text-[#0284C7] uppercase">
              Book Free Visit
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
              Send Us An Enquiry
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Fill out the details below and our AP & Telangana desk will reply on phone
              or WhatsApp.
            </p>

            {submitted ? (
              <div className="mt-6 space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                  Your enquiry summary is ready. Tap below to send it directly on
                  WhatsApp to {SITE.phoneDisplay}.
                </div>
                <pre className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono whitespace-pre-wrap text-slate-700">
                  {submitted}
                </pre>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={waLink(submitted)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-5 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium"
                  >
                    Edit Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {err && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {err}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Srinivas Rao"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., 95028 68829"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Property / Service Required *
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    >
                      {OFFERINGS.map((o) => (
                        <option key={o.id} value={o.title}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City in AP/Telangana & Specific Requirement
                  </label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="e.g., Looking for 200 sq. yd. open plot near Amaravati, or 3 BHK flat in Vijayawada..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7] resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                  >
                    Submit Enquiry & Book Visit
                  </button>
                  <a
                    href={waLink(
                      `Hello ${SITE.brand}, I would like to inquire about ${service}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Quick WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Right Dark Navy Contact Card + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0B2545] text-white rounded-2xl p-6 sm:p-8 space-y-5 shadow-lg">
              <h3 className="font-display text-2xl font-bold">Contact Information</h3>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-sky-300 font-semibold">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={SITE.phoneHref}
                    className="text-lg font-mono font-bold text-white hover:text-sky-300 tabular-nums"
                  >
                    {SITE.phoneDisplay}
                  </a>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Direct response 7 days a week
                  </p>
                </div>

                <div>
                  <p className="text-xs text-sky-300 font-semibold">Website</p>
                  <p className="font-medium text-white">{SITE.domain}</p>
                </div>

                <div>
                  <p className="text-xs text-sky-300 font-semibold">
                    Head Office Location
                  </p>
                  <p className="font-medium text-white">{SITE.officeCity}</p>
                  <p className="text-xs font-mono text-slate-300 mt-0.5 tabular-nums">
                    GPS: {SITE.officeCoordsText}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-sky-300 font-semibold">
                    Service Territory
                  </p>
                  <p className="text-slate-200">{SITE.statesLabel}</p>
                </div>

                <div>
                  <p className="text-xs text-sky-300 font-semibold">
                    Operating Hours
                  </p>
                  <p className="text-slate-200">{SITE.hours}</p>
                </div>
              </div>
            </div>

            <SingleLocationMap heightClass="h-[300px]" label={SITE.officeName} />
          </div>
        </div>
      </section>
    </div>
  );
}
