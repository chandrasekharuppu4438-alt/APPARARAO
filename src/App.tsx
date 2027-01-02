import { ArrowUp, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AboutView,
  ContactView,
  GalleryView,
  LocationHubView,
  LocationsDirectoryView,
  OfferingDetailView,
  ServicesCatalogView,
} from './components/DetailViews';
import { HomeView } from './components/HomeView';
import { PortalFooter } from './components/PortalFooter';
import { PortalHeader, type RouteView } from './components/PortalHeader';
import { Guntur360View, GunturLocalityView } from './components/Guntur360View';
import { Mtmc360View, MtmcLocalityView } from './components/Mtmc360View';
import { Regional360View, RegionalLocalityView } from './components/Regional360View';
import { District360View } from './components/District360View';
import { PortalWorkspaceView } from './components/PortalWorkspaceView';
import {
  Vijayawada360View,
  VijayawadaLocalityView,
} from './components/Vijayawada360View';
import { SITE, waLink } from './data/directory';
import { applyRouteSeo, pathToRoute, routeToPath } from './utils/seo';

export default function App() {
  const [route, setRoute] = useState<RouteView>(() =>
    typeof window !== 'undefined'
      ? pathToRoute(window.location.pathname)
      : { page: 'home' }
  );
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    const onScroll = () => setShowTop(window.scrollY > 400);
    const onPopState = () => setRoute(pathToRoute(window.location.pathname));
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    applyRouteSeo(route);
  }, [route]);

  const handleNavigate = (next: RouteView) => {
    const targetPath = routeToPath(next);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route.page === 'portal') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-slate-900">
        <PortalWorkspaceView onNavigateHome={() => handleNavigate({ page: 'home' })} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <PortalHeader route={route} onNavigate={handleNavigate} />

      <main className="flex-1">
        {route.page === 'home' && <HomeView onNavigate={handleNavigate} />}
        {route.page === 'about' && <AboutView onNavigate={handleNavigate} />}
        {route.page === 'services' && (
          <ServicesCatalogView onNavigate={handleNavigate} />
        )}
        {route.page === 'gallery' && <GalleryView onNavigate={handleNavigate} />}
        {route.page === 'contact' && <ContactView onNavigate={handleNavigate} />}
        {route.page === 'locations' && (
          <LocationsDirectoryView onNavigate={handleNavigate} />
        )}
        {route.page === 'offering' && (
          <OfferingDetailView
            offeringId={route.offeringId}
            citySlug={route.citySlug}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'city' && (
          <LocationHubView citySlug={route.citySlug} onNavigate={handleNavigate} />
        )}
        {route.page === 'vja360' && (
          <Vijayawada360View
            initialDirection={route.direction}
            initialTab={route.tab}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'vjaLocality' && (
          <VijayawadaLocalityView
            direction={route.direction}
            slug={route.slug}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'mtmc360' && (
          <Mtmc360View initialTab={route.tab} onNavigate={handleNavigate} />
        )}
        {route.page === 'mtmcLocality' && (
          <MtmcLocalityView slug={route.slug} onNavigate={handleNavigate} />
        )}
        {route.page === 'guntur360' && (
          <Guntur360View initialTab={route.tab} onNavigate={handleNavigate} />
        )}
        {route.page === 'gunturLocality' && (
          <GunturLocalityView slug={route.slug} onNavigate={handleNavigate} />
        )}
        {route.page === 'regional360' && (
          <Regional360View
            citySlug={route.citySlug}
            initialTab={route.tab}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'regionalLocality' && (
          <RegionalLocalityView
            citySlug={route.citySlug}
            slug={route.slug}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'district360' && (
          <District360View
            districtSlug={route.districtSlug}
            initialTab={route.tab}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <PortalFooter onNavigate={handleNavigate} />

      {/* Right-Edge Floating Actions (WhatsApp + Call) */}
      <div className="fixed bottom-5 right-4 sm:right-5 z-30 flex flex-col gap-2.5">
        <a
          href={waLink(
            `Hello ${SITE.brand}, I would like details on real estate plots, villas, apartments or commercial properties in AP & Telangana.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Ajarealventures"
          className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-11 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
        <a
          href={SITE.phoneHref}
          aria-label="Call Ajarealventures"
          className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-11 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold shadow-lg transition-transform hover:scale-105"
        >
          <Phone className="w-4 h-4" />
          <span className="hidden sm:inline">Call Now</span>
        </a>
      </div>

      {/* Back to Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-5 left-4 z-30 w-10 h-10 rounded-full bg-[#0B2545] hover:bg-[#0284C7] text-white shadow-lg inline-flex items-center justify-center transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
