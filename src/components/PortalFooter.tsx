import {
  Clock,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ALL_LOCALITIES, OFFERINGS, SITE, waLink } from '../data/directory';
import { REGIONAL_CITIES } from '../data/regionalCities';
import { DISTRICTS_360 } from '../data/districts360';
import type { RouteView } from './PortalHeader';

interface PortalFooterProps {
  onNavigate: (next: RouteView) => void;
}

const TOP_HUBS = [
  'Vijayawada',
  'Amaravati',
  'Guntur',
  'Visakhapatnam',
  'Hyderabad',
  'Gachibowli',
  'Tirupati',
];

export function PortalFooter({ onNavigate }: PortalFooterProps) {
  const linkCls =
    'text-slate-300/90 hover:text-white transition-colors text-left text-sm leading-snug';

  return (
    <footer className="bg-[#0B1628] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Top 4-Column Row (matching screenshot layout) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Col 1: Brand tile, description & WhatsApp pill */}
          <div className="lg:col-span-4 space-y-5 pr-0 lg:pr-6">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              aria-label="AJA Real Ventures — Home"
              className="group inline-flex flex-col items-start gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
            >
              <span className="inline-flex items-center p-3 sm:p-4 rounded-2xl bg-[#040C20] ring-2 ring-amber-400/90 shadow-[0_0_30px_rgba(251,191,36,0.36)] group-hover:ring-amber-300 group-hover:shadow-[0_0_40px_rgba(251,191,36,0.52)] transition-all">
                <img
                  src="/assets/aistudio/image_9fcc2bbb.png"
                  alt="AJA Real Ventures — Real Estate, Investment, Development"
                  className="h-28 sm:h-32 w-auto max-w-full object-contain"
                />
              </span>
              <span className="text-[11px] font-bold tracking-[0.14em] text-[#38BDF8] uppercase">
                Andhra Pradesh • Telangana
              </span>
            </button>

            <p className="text-sm leading-relaxed text-slate-300/85 max-w-sm">
              Clear-title gated community villas, high-rise apartments, open
              residential plots, duplex homes, commercial spaces, and managed
              farmland across all {ALL_LOCALITIES.length} Andhra Pradesh &amp;
              Telangana locations.
            </p>

            <a
              href={waLink(
                `Hello ${SITE.brand}, I would like details on available properties and site visits in AP & Telangana.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#16A34A] to-[#059669] hover:from-[#15803D] hover:to-[#047857] text-white text-sm font-semibold shadow-lg shadow-emerald-950/50 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 lg:pl-4">
            <h3 className="font-display text-base font-bold text-white mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className={linkCls}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className={linkCls}
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'services' })}
                  className={linkCls}
                >
                  All {OFFERINGS.length} Properties
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'locations' })}
                  className={linkCls}
                >
                  All {ALL_LOCALITIES.length} Locations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'gallery' })}
                  className={linkCls}
                >
                  Property Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className={linkCls}
                >
                  Contact Us
                </button>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkCls}
                >
                  XML Sitemap ({ALL_LOCALITIES.length}+ URLs)
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Top AP & TS Hubs */}
          <div className="lg:col-span-3 lg:pl-4">
            <h3 className="font-display text-base font-bold text-white mb-5">
              Top AP &amp; TS Hubs
            </h3>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'vja360' })}
                  className="text-sky-300 hover:text-white transition-colors text-left text-sm font-semibold leading-snug"
                >
                  Vijayawada 360° (86 Wards)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'mtmc360' })}
                  className="text-amber-300 hover:text-white transition-colors text-left text-sm font-semibold leading-snug"
                >
                  Mangalagiri–Tadepalli 360° (62 Wards)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'guntur360' })}
                  className="text-emerald-300 hover:text-white transition-colors text-left text-sm font-semibold leading-snug"
                >
                  Guntur 360° (76 Wards)
                </button>
              </li>
              {TOP_HUBS.map((city) => {
                const rec = ALL_LOCALITIES.find((l) => l.name === city);
                if (!rec) return null;
                return (
                  <li key={city}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'city', citySlug: rec.slug })
                      }
                      className={linkCls}
                    >
                      {city}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Col 4: Popular Properties */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-bold text-white mb-5">
              Popular Properties
            </h3>
            <ul className="space-y-3">
              {OFFERINGS.map((off) => (
                <li key={off.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'offering', offeringId: off.id })
                    }
                    className={linkCls}
                  >
                    {off.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* AP District 360° Command Centres */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300 mb-3">
            {DISTRICTS_360.length} District 360° Command Centres — Andhra Pradesh (
            {DISTRICTS_360.reduce((sum, d) => sum + d.divisions.length, 0)} Divisions ·{' '}
            {DISTRICTS_360.reduce((sum, d) => sum + d.mandals.length, 0)} Mandals)
          </h3>
          <div className="flex flex-wrap gap-2">
            {DISTRICTS_360.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => onNavigate({ page: 'district360', districtSlug: d.slug })}
                className="px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500 border border-amber-400/30 text-xs font-semibold text-amber-200 hover:text-[#0B1628] transition-colors"
              >
                {d.shortName} · {d.mandals.length}M
              </button>
            ))}
          </div>
        </div>

        {/* Regional 360° Network Links (Cities 04-30) */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#38BDF8] mb-3">
            360° Regional Hubs — Guntur, Palnadu &amp; Bapatla Districts
          </h3>
          <div className="flex flex-wrap gap-2">
            {REGIONAL_CITIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => onNavigate({ page: 'regional360', citySlug: c.slug })}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-[#0284C7] border border-white/10 text-xs font-medium text-slate-200 hover:text-white transition-colors"
              >
                {c.shortName}
                {c.expectedWardCount ? ` · ${c.expectedWardCount}W` : ' · GP'}
              </button>
            ))}
          </div>
        </div>

        {/* Dedicated Dispatch Block (matching screenshot's bottom-left section) */}
        <div className="mt-12 max-w-md space-y-4">
          <h3 className="inline-block font-display text-base font-bold text-white pb-2 border-b-2 border-white">
            AP &amp; Telangana Dispatch
          </h3>

          <p className="text-sm text-slate-300/85">
            Free guided site visits across {ALL_LOCALITIES.length} Andhra
            Pradesh &amp; Telangana locations
          </p>

          <ul className="space-y-3 text-sm pt-1">
            <li>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2.5 text-white font-semibold hover:text-sky-300 tabular-nums transition-colors"
              >
                <Phone className="w-4 h-4 text-[#F472B6] shrink-0" />
                {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="inline-flex items-center gap-2.5 text-slate-200 hover:text-sky-300 transition-colors"
              >
                <Globe className="w-4 h-4 text-slate-200 shrink-0" />
                {SITE.domain}
              </button>
            </li>
            <li className="inline-flex items-center gap-2.5 text-slate-200">
              <Clock className="w-4 h-4 text-[#FB923C] shrink-0" />
              <span>{SITE.hours}</span>
            </li>
            <li className="inline-flex items-center gap-2.5 text-slate-300/90">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span>
                {SITE.officeCity} ·{' '}
                <span className="font-mono text-xs tabular-nums">
                  {SITE.officeCoordsText}
                </span>
              </span>
            </li>
          </ul>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SITE.brand}. All Rights Reserved.
            Clear-Title Real Estate Across {SITE.statesLabel}.
          </p>
          <p className="inline-flex items-center gap-3 text-slate-300 font-medium">
            <span>Made by</span>
            <span className="inline-flex items-center bg-white rounded-lg px-3 py-1.5 shadow-sm">
              <img
                src="/assets/aistudio/image_9df5e5ff.png"
                alt="Sujju Software Solutions Pvt Ltd"
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </span>
            <span className="font-semibold text-white">
              Sujju Software Solutions Pvt Ltd
            </span>
          </p>
          <p>
            Maps by{' '}
            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white transition-colors"
            >
              Google Maps Platform
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
