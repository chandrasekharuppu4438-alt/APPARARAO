import { ArrowRight, Phone } from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_INFO } from '../data/catalog';
import type { Division } from '../data/realEstate';

const RE_HERO_IMAGE = '/src/assets/images/re_hero_villa_1798732113176.jpg';

const RE_HIGHLIGHTS = [
  { value: 'AP & TS', label: 'Prime growth corridors covered' },
  { value: '100%', label: 'Document & approval check support' },
  { value: '15 Cities', label: 'Vijayawada, Hyderabad, Vizag & more' },
  { value: '7 Days', label: 'Guided site visits & video tours' },
];

interface RealEstateHeroProps {
  division: Division;
  onDivisionChange: (div: Division) => void;
}

export function RealEstateHero({ division, onDivisionChange }: RealEstateHeroProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-12 lg:pt-8 lg:pb-16">
        {/* Clean inline division switcher (lives below Header to respect Top Bar Contract) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Ajarealventures divisions"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={division === 'realestate'}
              onClick={() => onDivisionChange('realestate')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                division === 'realestate'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Real Estate
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={division === 'safety'}
              onClick={() => onDivisionChange('safety')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                division === 'safety'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Invisible Grills & Nets
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Andhra Pradesh · Telangana · {BUSINESS_INFO.officeRegion}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#0F5C6E] mb-4">
                Ajarealventures Property Advisory
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Verified plots, villas, and homes built for lasting value.
              </h1>

              <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-slate-600 max-w-lg">
                Ajarealventures helps families and investors buy residential open plots,
                gated villas, high-rise apartments, commercial spaces, and managed farmland
                across Andhra Pradesh and Telangana — with transparent pricing and site tours.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <a
                href="#estimator"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F5C6E] hover:bg-[#0B4755] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F5C6E]"
              >
                Plan Budget & EMI
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0F5C6E] transition-colors whitespace-nowrap shrink-0 tabular-nums py-2"
              >
                <Phone className="w-4 h-4 text-[#0F5C6E]" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70">
            {!imgError ? (
              <img
                src={RE_HERO_IMAGE}
                alt="Modern gated community villa in South India surrounded by landscaped palms at golden hour"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 p-8 text-center">
                <span className="font-display text-xl font-semibold text-slate-900">
                  {BUSINESS_INFO.brand}
                </span>
                <span className="mt-1 text-sm">Real Estate · Andhra Pradesh & Telangana</span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-3 text-white">
              <div>
                <p className="text-sm font-medium">Residential Villas, Plots & Apartments</p>
                <p className="text-xs text-white/80">
                  CRDA, HMDA & DTCP corridor advisory · End-to-end registration help
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-white/90">
                Plots from ₹12,000 / sq. yd.
              </span>
            </div>
          </div>
        </div>

        {/* Full-width 4-column specs strip below the hero split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {RE_HIGHLIGHTS.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 tabular-nums">
                {item.value}
              </p>
              <p className="text-sm text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
