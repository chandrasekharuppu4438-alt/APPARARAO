import {
  ChevronDown,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ALL_LOCALITIES,
  OFFERINGS,
  REGION_BELTS,
  SITE,
  waLink,
} from '../data/directory';

import type { VjaDirection } from '../data/vijayawada360';
import { REGIONAL_CITIES } from '../data/regionalCities';
import { DISTRICTS_360 } from '../data/districts360';
import type { DistrictTab } from './District360View';

export type RouteView =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'services' }
  | { page: 'gallery' }
  | { page: 'contact' }
  | { page: 'locations' }
  | { page: 'offering'; offeringId: string; citySlug?: string }
  | { page: 'city'; citySlug: string }
  | {
      page: 'vja360';
      direction?: VjaDirection;
      tab?: 'explorer' | 'dashboard' | 'tree' | 'register' | 'admin';
    }
  | { page: 'vjaLocality'; direction: VjaDirection; slug: string }
  | {
      page: 'mtmc360';
      tab?: 'explorer' | 'wards' | 'audit' | 'register' | 'admin';
    }
  | { page: 'mtmcLocality'; slug: string }
  | {
      page: 'guntur360';
      tab?: 'explorer' | 'wards' | 'audit' | 'register' | 'admin';
    }
  | { page: 'gunturLocality'; slug: string }
  | {
      page: 'regional360';
      citySlug: string;
      tab?: 'explorer' | 'wards' | 'audit' | 'register' | 'admin';
    }
  | { page: 'regionalLocality'; citySlug: string; slug: string }
  | { page: 'district360'; districtSlug: string; tab?: DistrictTab }
  | { page: 'portal' };

interface PortalHeaderProps {
  route: RouteView;
  onNavigate: (next: RouteView) => void;
}

export function PortalHeader({ route, onNavigate }: PortalHeaderProps) {
  const [openMenu, setOpenMenu] = useState<'properties' | 'locations' | null>(null);
  const [locTab, setLocTab] = useState<'Andhra Pradesh' | 'Telangana'>('Andhra Pradesh');
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const go = (next: RouteView) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(next);
  };

  const residentialItems = OFFERINGS.filter((o) => o.filter === 'residential');
  const plotItems = OFFERINGS.filter((o) => o.filter === 'plots');
  const commercialItems = OFFERINGS.filter((o) => o.filter === 'commercial');

  const activeBelts = REGION_BELTS.filter((b) => b.state === locTab);

  const linkCls = (isActive: boolean) =>
    `text-sm font-semibold transition-colors whitespace-nowrap shrink-0 py-1.5 border-b-2 ${
      isActive
        ? 'text-[#0284C7] border-[#0284C7]'
        : 'text-slate-800 border-transparent hover:text-[#0284C7]'
    }`;

  return (
    <>
      {/* 2-Row Dark Navy Top Utility Bar (matches screenshot) */}
      <div className="bg-[#0B1628] text-slate-100 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 space-y-2">
          {/* Row 1: Contact, Website, WhatsApp, Locations */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-1.5 text-xs sm:text-[13px]">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-1.5 font-medium text-white hover:text-sky-300 tabular-nums whitespace-nowrap transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              {SITE.phoneDisplay}
            </a>

            <button
              type="button"
              onClick={() => go({ page: 'home' })}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-sky-300 whitespace-nowrap transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              {SITE.domain}
            </button>

            <a
              href={waLink(
                `Hello ${SITE.brand}, I would like details on available properties in Andhra Pradesh & Telangana.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-emerald-300 whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => go({ page: 'locations' })}
              className="hidden md:inline-flex items-center gap-1.5 text-slate-200 hover:text-sky-300 whitespace-nowrap transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              Serving All {ALL_LOCALITIES.length} AP & Telangana Locations
            </button>
          </div>

          {/* Row 2: Sky-Blue Real Estate Trust Highlights + Credit */}
          <div className="hidden sm:flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs font-semibold text-[#38BDF8]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                Clear-Title Properties
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                Free Guided Site Visit
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                CRDA / HMDA / DTCP Focus
              </span>
            </div>
            <span className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-300 whitespace-nowrap">
              <span>Made by</span>
              <span className="inline-flex items-center bg-white rounded-md px-2.5 py-1 shadow-sm">
                <img
                  src="/assets/aistudio/image_9df5e5ff.png"
                  alt="Sujju Software Solutions Pvt Ltd"
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </span>
              <span className="font-semibold text-white">
                Sujju Software Solutions Pvt Ltd
              </span>
            </span>
          </div>
          <div className="sm:hidden flex items-center justify-center gap-2 text-[11px] font-medium text-slate-300">
            <span>Made by</span>
            <span className="inline-flex items-center bg-white rounded-md px-2 py-0.5 shadow-sm">
              <img
                src="/assets/aistudio/image_9df5e5ff.png"
                alt="Sujju Software Solutions Pvt Ltd"
                className="h-7 w-auto object-contain"
              />
            </span>
            <span className="font-semibold text-white">
              Sujju Software Solutions Pvt Ltd
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky White Navbar */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[92px] sm:h-[108px] flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Highlighted AJA Real Ventures Logo */}
          <button
            type="button"
            onClick={() => go({ page: 'home' })}
            aria-label="AJA Real Ventures — Home"
            className="shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
          >
            <span className="inline-flex items-center h-[68px] sm:h-[84px] px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#040C20] ring-2 ring-amber-400/90 shadow-[0_0_24px_rgba(251,191,36,0.42)] group-hover:ring-amber-300 group-hover:shadow-[0_0_32px_rgba(251,191,36,0.60)] transition-all">
              <img
                src="/assets/aistudio/image_9fcc2bbb.png"
                alt="AJA Real Ventures — Real Estate, Investment, Development"
                className="h-full w-auto object-contain"
              />
            </span>
          </button>

        {/* Zone 2: Single-line nav links with Properties & Locations mega-menus */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7"
        >
          <button
            type="button"
            onClick={() => go({ page: 'home' })}
            className={linkCls(route.page === 'home')}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => go({ page: 'about' })}
            className={linkCls(route.page === 'about')}
          >
            About Us
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'properties' ? null : 'properties'))
            }
            aria-expanded={openMenu === 'properties'}
            className={`${linkCls(
              route.page === 'offering' ||
                route.page === 'services' ||
                openMenu === 'properties'
            )} inline-flex items-center gap-1`}
          >
            Properties
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'properties' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'locations' ? null : 'locations'))
            }
            aria-expanded={openMenu === 'locations'}
            className={`${linkCls(
              route.page === 'locations' ||
                route.page === 'city' ||
                route.page === 'vja360' ||
                route.page === 'vjaLocality' ||
                route.page === 'mtmc360' ||
                route.page === 'mtmcLocality' ||
                route.page === 'guntur360' ||
                route.page === 'gunturLocality' ||
                route.page === 'regional360' ||
                route.page === 'regionalLocality' ||
                route.page === 'district360' ||
                openMenu === 'locations'
            )} inline-flex items-center gap-1`}
          >
            Locations
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'locations' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => go({ page: 'gallery' })}
            className={linkCls(route.page === 'gallery')}
          >
            Gallery
          </button>

          <button
            type="button"
            onClick={() => go({ page: 'contact' })}
            className={linkCls(route.page === 'contact')}
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => go({ page: 'portal' })}
            className={linkCls(route.page === 'portal')}
          >
            Staff Login
          </button>
        </nav>

        {/* Zone 3: Call Pill + Round WhatsApp Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={SITE.phoneHref}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-full transition-colors whitespace-nowrap shrink-0 tabular-nums shadow-sm"
          >
            <Phone className="w-4 h-4" />
            Call: 95028 68829
          </a>

          <a
            href={waLink(
              `Hello ${SITE.brand}, I would like to enquire about real estate properties in AP & Telangana.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-sm transition-colors shrink-0"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Properties Mega-Menu */}
      {openMenu === 'properties' && (
        <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-xl">
          <div className="max-w-7xl mx-auto px-6 py-7">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                All {OFFERINGS.length} Real Estate Categories
              </p>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Close
              </button>
            </div>

            <div className="grid grid-cols-4 gap-8">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#0B2545] mb-3 uppercase">
                  Residential & Villas
                </p>
                <ul className="space-y-2.5">
                  {residentialItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => go({ page: 'offering', offeringId: item.id })}
                        className="text-sm text-slate-700 hover:text-[#0284C7] font-medium text-left"
                      >
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-bold tracking-wider text-[#0B2545] mb-3 uppercase">
                  Plots & Farmland
                </p>
                <ul className="space-y-2.5">
                  {plotItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => go({ page: 'offering', offeringId: item.id })}
                        className="text-sm text-slate-700 hover:text-[#0284C7] font-medium text-left"
                      >
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-bold tracking-wider text-[#0B2545] mb-3 uppercase">
                  Commercial & Leasing
                </p>
                <ul className="space-y-2.5">
                  {commercialItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => go({ page: 'offering', offeringId: item.id })}
                        className="text-sm text-slate-700 hover:text-[#0284C7] font-medium text-left"
                      >
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#EEF6FC] rounded-xl p-5 flex flex-col justify-between border border-sky-200/70">
                <div>
                  <p className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
                    Complete Catalog
                  </p>
                  <p className="font-display text-lg font-bold text-[#0B2545] mt-1 tabular-nums">
                    All {OFFERINGS.length} Categories
                  </p>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Guided site tours, title document checks, and home loan support across{' '}
                    {SITE.statesLabel}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => go({ page: 'services' })}
                  className="mt-5 w-full py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
                >
                  View All {OFFERINGS.length} Categories →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Locations Mega-Menu */}
      {openMenu === 'locations' && (
        <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-xl">
          <div className="max-w-6xl mx-auto px-6 py-7">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  ALL {ALL_LOCALITIES.length} AP & TELANGANA LOCATIONS
                </p>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['Andhra Pradesh', 'Telangana'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLocTab(st)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                        locTab === st
                          ? 'bg-[#0B2545] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {activeBelts.map((belt) => (
                <div key={belt.id}>
                  <p className="text-xs font-bold text-[#0B2545] mb-2.5 pb-1.5 border-b border-slate-100 flex items-center justify-between gap-2">
                    <span>{belt.title}</span>
                    <span className="text-[11px] font-mono text-[#0284C7] tabular-nums">
                      ({belt.cities.length})
                    </span>
                  </p>
                  <ul className="space-y-2">
                    {belt.cities.slice(0, 10).map((city) => {
                      const rec = ALL_LOCALITIES.find((l) => l.name === city);
                      if (!rec) return null;
                      return (
                        <li key={city}>
                          <button
                            type="button"
                            onClick={() => go({ page: 'city', citySlug: rec.slug })}
                            className="text-sm text-slate-600 hover:text-[#0284C7] font-medium"
                          >
                            {city}
                            {rec.isHeadOffice ? ' (HQ)' : ''}
                          </button>
                        </li>
                      );
                    })}
                    {belt.cities.length > 10 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => go({ page: 'locations' })}
                          className="text-xs font-semibold text-[#0284C7] hover:underline"
                        >
                          +{belt.cities.length - 10} more towns →
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => go({ page: 'vja360' })}
                    className="px-3.5 py-1.5 rounded-full bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold transition-colors"
                  >
                    Vijayawada 360° (86 Wards) →
                  </button>
                  <button
                    type="button"
                    onClick={() => go({ page: 'mtmc360' })}
                    className="px-3.5 py-1.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold transition-colors"
                  >
                    Mangalagiri–Tadepalli 360° (62 Wards) →
                  </button>
                  <button
                    type="button"
                    onClick={() => go({ page: 'guntur360' })}
                    className="px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors"
                  >
                    Guntur 360° (76 Wards) →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => go({ page: 'locations' })}
                  className="font-semibold text-[#0284C7] hover:underline"
                >
                  View All {ALL_LOCALITIES.length} AP &amp; TS Locations →
                </button>
              </div>
              <div className="space-y-1.5 pt-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {DISTRICTS_360.length} District 360° Command Centres (Andhra Pradesh):
                </span>
                <div className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {DISTRICTS_360.map((d) => (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => go({ page: 'district360', districtSlug: d.slug })}
                      className="px-2.5 py-1 rounded-full bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold transition-colors"
                    >
                      {d.shortName} ({d.mandals.length}M)
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  Regional 360° Hubs:
                </span>
                {REGIONAL_CITIES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => go({ page: 'regional360', citySlug: c.slug })}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#0B2545] text-slate-700 hover:text-white font-semibold transition-colors"
                  >
                    {c.shortName}
                    {c.expectedWardCount ? ` (${c.expectedWardCount})` : ''}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          {(
            [
              { label: 'Home', target: { page: 'home' } },
              { label: 'Vijayawada 360° Explorer & Map', target: { page: 'vja360' } },
              { label: 'Mangalagiri–Tadepalli 360° (City 02)', target: { page: 'mtmc360' } },
              { label: 'Guntur 360° (City 03 · 76 Wards)', target: { page: 'guntur360' } },
              ...DISTRICTS_360.map((d) => ({
                label: `${d.name} 360° (${d.mandals.length} Mandals)`,
                target: { page: 'district360', districtSlug: d.slug } as RouteView,
              })),
              ...REGIONAL_CITIES.map((c) => ({
                label: `${c.name} 360°${c.expectedWardCount ? ` (${c.expectedWardCount} Wards)` : ' (Gram Panchayat)'}`,
                target: { page: 'regional360', citySlug: c.slug } as RouteView,
              })),
              { label: 'About Us', target: { page: 'about' } },
              { label: `All ${OFFERINGS.length} Properties`, target: { page: 'services' } },
              { label: `Locations Directory (${ALL_LOCALITIES.length})`, target: { page: 'locations' } },
              { label: 'Gallery', target: { page: 'gallery' } },
              { label: 'Contact', target: { page: 'contact' } },
              { label: 'Staff & Management Login (9 Ranks)', target: { page: 'portal' } },
            ] as { label: string; target: RouteView }[]
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => go(item.target)}
              className="w-full text-left py-2.5 text-sm font-medium text-slate-700 hover:text-[#0284C7] border-b border-slate-100"
            >
              {item.label}
            </button>
          ))}
          <a
            href={SITE.phoneHref}
            className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#0284C7] text-white text-sm font-semibold"
          >
            <Phone className="w-4 h-4" />
            Call {SITE.phoneDisplay}
          </a>
        </div>
      )}
      </header>
    </>
  );
}
