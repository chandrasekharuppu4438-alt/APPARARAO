import type { RouteView } from '../components/PortalHeader';
import { ALL_LOCALITIES, OFFERINGS, SITE } from '../data/directory';
import { SEED_GUNTUR_LOCATIONS } from '../data/guntur360';
import { SEED_MTMC_LOCATIONS } from '../data/mangalagiriTadepalli';
import {
  SEED_VJA_LOCATIONS,
  VJA_DIRECTIONS,
  type VjaDirection,
} from '../data/vijayawada360';
import {
  REGIONAL_CITY_SLUGS,
  buildRegionalSeedLocations,
  getRegionalCity,
} from '../data/regionalCities';
import { DISTRICT_SLUGS, getDistrictConfig } from '../data/districts360';

const VALID_DIRS = new Set<string>(['central', 'north', 'south', 'east', 'west', 'outer']);

export function routeToPath(route: RouteView): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'about':
      return '/about';
    case 'services':
      return '/properties';
    case 'gallery':
      return '/gallery';
    case 'contact':
      return '/contact';
    case 'locations':
      return '/locations';
    case 'city':
      return `/locations/${route.citySlug}`;
    case 'vja360':
      return route.direction
        ? `/locations/vijayawada/${route.direction}`
        : '/locations/vijayawada';
    case 'vjaLocality':
      return `/locations/vijayawada/${route.direction}/${route.slug}`;
    case 'mtmc360':
      return '/locations/mangalagiri-tadepalli';
    case 'mtmcLocality':
      return `/locations/mangalagiri-tadepalli/${route.slug}`;
    case 'guntur360':
      return '/locations/guntur';
    case 'gunturLocality':
      return `/locations/guntur/${route.slug}`;
    case 'regional360':
      return `/locations/${route.citySlug}`;
    case 'regionalLocality':
      return `/locations/${route.citySlug}/${route.slug}`;
    case 'district360':
      return `/districts/${route.districtSlug}`;
    case 'portal':
      return '/staff-login';
    case 'offering':
      return route.citySlug
        ? `/properties/${route.offeringId}/${route.citySlug}`
        : `/properties/${route.offeringId}`;
  }
}

export function pathToRoute(pathname: string): RouteView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/properties') return { page: 'services' };
  if (clean === '/gallery') return { page: 'gallery' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/locations') return { page: 'locations' };
  const lower = clean.toLowerCase();
  if (lower === '/staff-login' || lower === '/portal') return { page: 'portal' };

  if (clean === '/locations/vijayawada') return { page: 'vja360' };
  if (clean === '/locations/mangalagiri-tadepalli') return { page: 'mtmc360' };
  if (clean === '/locations/guntur') return { page: 'guntur360' };

  const districtMatch = clean.match(/^\/districts\/([a-z0-9-]+)$/i);
  if (districtMatch) {
    const slug = districtMatch[1].toLowerCase();
    if (DISTRICT_SLUGS.has(slug)) {
      return { page: 'district360', districtSlug: slug };
    }
    return { page: 'locations' };
  }

  const gunturLocMatch = clean.match(/^\/locations\/guntur\/([a-z0-9-]+)$/i);
  if (gunturLocMatch) {
    return {
      page: 'gunturLocality',
      slug: gunturLocMatch[1].toLowerCase(),
    };
  }

  const mtmcLocMatch = clean.match(/^\/locations\/mangalagiri-tadepalli\/([a-z0-9-]+)$/i);
  if (mtmcLocMatch) {
    return {
      page: 'mtmcLocality',
      slug: mtmcLocMatch[1].toLowerCase(),
    };
  }

  const vjaLocMatch = clean.match(/^\/locations\/vijayawada\/([a-z]+)\/([a-z0-9-]+)$/i);
  if (vjaLocMatch && VALID_DIRS.has(vjaLocMatch[1].toLowerCase())) {
    return {
      page: 'vjaLocality',
      direction: vjaLocMatch[1].toLowerCase() as VjaDirection,
      slug: vjaLocMatch[2].toLowerCase(),
    };
  }

  const vjaDirMatch = clean.match(/^\/locations\/vijayawada\/([a-z]+)$/i);
  if (vjaDirMatch && VALID_DIRS.has(vjaDirMatch[1].toLowerCase())) {
    return {
      page: 'vja360',
      direction: vjaDirMatch[1].toLowerCase() as VjaDirection,
    };
  }

  const locTwoPart = clean.match(/^\/locations\/([a-z0-9-]+)\/([a-z0-9-]+)$/i);
  if (locTwoPart && REGIONAL_CITY_SLUGS.has(locTwoPart[1].toLowerCase())) {
    return {
      page: 'regionalLocality',
      citySlug: locTwoPart[1].toLowerCase(),
      slug: locTwoPart[2].toLowerCase(),
    };
  }

  const locMatch = clean.match(/^\/locations\/([a-z0-9-]+)$/i);
  if (locMatch) {
    const slug = locMatch[1].toLowerCase();
    if (REGIONAL_CITY_SLUGS.has(slug)) {
      return { page: 'regional360', citySlug: slug };
    }
    const exists = ALL_LOCALITIES.some((l) => l.slug === slug);
    if (exists) return { page: 'city', citySlug: slug };
    return { page: 'locations' };
  }

  const offCityMatch = clean.match(/^\/properties\/([a-z0-9-]+)\/([a-z0-9-]+)$/i);
  if (offCityMatch) {
    const offeringId = offCityMatch[1].toLowerCase();
    const citySlug = offCityMatch[2].toLowerCase();
    const offOk = OFFERINGS.some((o) => o.id === offeringId);
    const cityOk = ALL_LOCALITIES.some((l) => l.slug === citySlug);
    if (offOk && cityOk) return { page: 'offering', offeringId, citySlug };
    if (offOk) return { page: 'offering', offeringId };
  }

  const offMatch = clean.match(/^\/properties\/([a-z0-9-]+)$/i);
  if (offMatch) {
    const offeringId = offMatch[1].toLowerCase();
    if (OFFERINGS.some((o) => o.id === offeringId)) {
      return { page: 'offering', offeringId };
    }
  }

  return { page: 'home' };
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyRouteSeo(route: RouteView): void {
  const path = routeToPath(route);
  const canonicalOrigin = `https://${SITE.domain}`;
  const canonicalUrl = `${canonicalOrigin}${path}`;

  let title = `${SITE.brand} — Real Estate, Plots, Villas & Flats | AP & Telangana`;
  let description = `Ajarealventures: clear-title open plots, gated villas, apartments, commercial spaces & farmland across ${ALL_LOCALITIES.length} Andhra Pradesh and Telangana locations. Call ${SITE.phoneDisplay}.`;
  let jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.brand,
    url: canonicalOrigin,
    telephone: SITE.phoneDisplay,
    areaServed: ['Andhra Pradesh', 'Telangana'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Vijayawada',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE.officeCoords.lat,
      longitude: SITE.officeCoords.lng,
    },
  };

  if (route.page === 'about') {
    title = `About ${SITE.brand} | AP & Telangana Real Estate Experts`;
    description = `Meet ${SITE.brand}, headquartered in Vijayawada serving ${ALL_LOCALITIES.length} towns and cities across Andhra Pradesh and Telangana with clear-title properties.`;
  } else if (route.page === 'services') {
    title = `All ${OFFERINGS.length} Property Categories | ${SITE.brand}`;
    description = `Browse gated villas, high-rise apartments, open plots, commercial offices, duplex homes, and managed farmland across ${ALL_LOCALITIES.length} AP & Telangana locations.`;
  } else if (route.page === 'gallery') {
    title = `Property Gallery | ${SITE.brand} AP & Telangana`;
    description = `Explore curated villa, apartment, open plot, and commercial real estate photographs from ${SITE.brand} across Andhra Pradesh and Telangana.`;
  } else if (route.page === 'contact') {
    title = `Contact ${SITE.brand} | Book a Free Site Visit`;
    description = `Call or WhatsApp ${SITE.phoneDisplay} to book a guided site visit across ${ALL_LOCALITIES.length} Andhra Pradesh & Telangana hubs. Head office in Vijayawada.`;
  } else if (route.page === 'portal') {
    title = `Staff & Management Portal | ${SITE.brand}`;
    description = `Role-based employee promotion policy, 9-rank hierarchy (Chairman Club to MM), and official commission ledger for ${SITE.brand}.`;
  } else if (route.page === 'locations') {
    title = `All ${ALL_LOCALITIES.length} AP & Telangana Locations | ${SITE.brand}`;
    description = `Search real estate plots, villas, flats & commercial spaces across all ${ALL_LOCALITIES.length} Andhra Pradesh & Telangana cities, municipalities & growth hubs.`;
  } else if (route.page === 'city') {
    const city =
      ALL_LOCALITIES.find((l) => l.slug === route.citySlug) ?? ALL_LOCALITIES[0];
    title = `Real Estate in ${city.name}, ${city.state} | Plots, Villas & Flats – ${SITE.brand}`;
    description = `Verified open plots, gated villas, 2/3/4 BHK apartments & commercial properties in ${city.name} (${city.ulbType}, ${city.beltTitle}, ${city.state}). Call ${SITE.phoneDisplay} for a free site visit.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: `${SITE.brand} – ${city.name}`,
      url: canonicalUrl,
      telephone: SITE.phoneDisplay,
      areaServed: {
        '@type': 'City',
        name: city.name,
        containedInPlace: {
          '@type': 'State',
          name: city.state,
        },
      },
      description,
    };
  } else if (route.page === 'vja360') {
    const dirMeta = route.direction
      ? VJA_DIRECTIONS.find((d) => d.id === route.direction)
      : undefined;
    title = dirMeta
      ? `${dirMeta.title} Real Estate Explorer | ${SITE.brand}`
      : `Vijayawada 360° Complete Location Explorer & 86-Ward Audit | ${SITE.brand}`;
    description = dirMeta
      ? `${dirMeta.description} View verified PINs, colonies, maps & properties with ${SITE.brand}.`
      : `Explore North, South, East, West, Central Vijayawada and outer growth corridors with interactive maps, verified PINs & VMC 86-ward audit.`;
  } else if (route.page === 'vjaLocality') {
    const node = SEED_VJA_LOCATIONS.find(
      (l) => l.slug === route.slug && l.direction === route.direction
    );
    const name = node?.name ?? route.slug.replace(/-/g, ' ');
    title = `Real Estate in ${name}, Vijayawada | Plots, Villas & Flats – ${SITE.brand}`;
    description = `${name} (${route.direction} Vijayawada)${node?.pinCode ? `, PIN ${node.pinCode}` : ''}${node?.wardRef ? `, ${node.wardRef}` : ''}. Browse properties, colonies, map & book a free site visit with ${SITE.brand}.`;
  } else if (route.page === 'mtmc360') {
    title = `Mangalagiri–Tadepalli 360° Location Explorer & 62-Ward Audit | ${SITE.brand}`;
    description = `Complete database-driven real estate explorer across MTMC Core (Mangalagiri, Tadepalli & 21 merged villages) and Greater Mangalagiri Market with official 62-ward Gazette tracking and India Post PINs.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: `${SITE.brand} – Mangalagiri–Tadepalli`,
      url: canonicalUrl,
      telephone: SITE.phoneDisplay,
      areaServed: { '@type': 'City', name: 'Mangalagiri-Tadepalli' },
      description,
    };
  } else if (route.page === 'mtmcLocality') {
    const node = SEED_MTMC_LOCATIONS.find((l) => l.slug === route.slug);
    const name = node?.name ?? route.slug.replace(/-/g, ' ');
    const cls =
      node?.corporationClass === 'GREATER_MANGALAGIRI_MARKET'
        ? 'Greater Mangalagiri Market'
        : 'MTMC Core';
    title = `Real Estate in ${name} (${cls}), Mangalagiri–Tadepalli | ${SITE.brand}`;
    description = `Explore ${name} in Mangalagiri–Tadepalli (${cls})${node?.pinCode ? `, PIN ${node.pinCode}` : ''}. View interactive map, sub-localities, approved properties & enquire with ${SITE.brand}.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: `${name}, Mangalagiri–Tadepalli`,
      url: canonicalUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: name,
        addressRegion: 'Andhra Pradesh',
        postalCode: node?.pinCode || undefined,
        addressCountry: 'IN',
      },
      ...(node?.lat !== undefined && node?.lng !== undefined
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: node.lat,
              longitude: node.lng,
            },
          }
        : {}),
    };
  } else if (route.page === 'guntur360') {
    title = `Guntur City 360° Location Explorer & 76-Ward Audit | ${SITE.brand}`;
    description = `Explore GMC Core (all 10 merged 2012 gram panchayats & urban localities) and Greater Guntur Property Market across 10 compass groups, 76-ward Gazette tracking & 19 India Post PINs.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: `${SITE.brand} – Guntur City`,
      url: canonicalUrl,
      telephone: SITE.phoneDisplay,
      areaServed: { '@type': 'City', name: 'Guntur' },
      description,
    };
  } else if (route.page === 'gunturLocality') {
    const node = SEED_GUNTUR_LOCATIONS.find((l) => l.slug === route.slug);
    const name = node?.name ?? route.slug.replace(/-/g, ' ');
    const cls =
      node?.corporationClass === 'GREATER_GUNTUR_PROPERTY_MARKET'
        ? 'Greater Guntur Market'
        : 'GMC Core';
    title = `Real Estate in ${name} (${cls}), Guntur | ${SITE.brand}`;
    description = `Explore ${name} in Guntur (${cls})${node?.pinCode ? `, PIN ${node.pinCode}` : ''}. Interactive map, colonies, approved Firestore properties & enquire with ${SITE.brand}.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: `${name}, Guntur`,
      url: canonicalUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: name,
        addressRegion: 'Andhra Pradesh',
        postalCode: node?.pinCode || undefined,
        addressCountry: 'IN',
      },
      ...(node?.lat !== undefined && node?.lng !== undefined
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: node.lat,
              longitude: node.lng,
            },
          }
        : {}),
    };
  } else if (route.page === 'regional360') {
    const city = getRegionalCity(route.citySlug);
    if (city) {
      title = `${city.name} 360° Complete Location Explorer${city.expectedWardCount ? ` & ${city.expectedWardCount}-Ward Audit` : ' (Gram Panchayat)'} | ${SITE.brand}`;
      description = `Explore ${city.coreLabel} and ${city.greaterLabel} across 10 compass groups in ${city.district} District, Andhra Pradesh. ${city.wardNote}`;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'RealEstateAgent',
        name: `${SITE.brand} – ${city.name}`,
        url: canonicalUrl,
        telephone: SITE.phoneDisplay,
        areaServed: { '@type': 'City', name: city.name },
        description,
      };
    }
  } else if (route.page === 'regionalLocality') {
    const city = getRegionalCity(route.citySlug);
    if (city) {
      const node = buildRegionalSeedLocations(city).find((l) => l.slug === route.slug);
      const name = node?.name ?? route.slug.replace(/-/g, ' ');
      const scopeLabel =
        node?.corporationClass === city.greaterClass ? city.greaterLabel : city.coreLabel;
      title = `Real Estate in ${name}, ${city.name} (${scopeLabel}) | ${SITE.brand}`;
      description = `Verified plots, homes & commercial properties in ${name}, ${city.name} (${city.district} District)${node?.pinCode ? `, PIN ${node.pinCode}` : ''}. Call ${SITE.phoneDisplay}.`;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Place',
        name: `${name}, ${city.name}`,
        url: canonicalUrl,
        address: {
          '@type': 'PostalAddress',
          addressLocality: name,
          addressRegion: 'Andhra Pradesh',
          postalCode: node?.pinCode || undefined,
          addressCountry: 'IN',
        },
        ...(node?.lat !== undefined && node?.lng !== undefined
          ? {
              geo: {
                '@type': 'GeoCoordinates',
                latitude: node.lat,
                longitude: node.lng,
              },
            }
          : {}),
      };
    }
  } else if (route.page === 'district360') {
    const dist = getDistrictConfig(route.districtSlug);
    if (dist) {
      title = `${dist.name} 360° Geographic Command Centre (${dist.mandals.length} Mandals) | ${SITE.brand}`;
      description = `${dist.summary} Call ${SITE.phoneDisplay} for clear-title real estate guidance across ${dist.name}, ${dist.state}.`;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'RealEstateAgent',
        name: `${SITE.brand} – ${dist.name}`,
        url: canonicalUrl,
        telephone: SITE.phoneDisplay,
        areaServed: {
          '@type': 'AdministrativeArea',
          name: dist.name,
          containedInPlace: {
            '@type': 'State',
            name: dist.state,
          },
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: dist.center.lat,
          longitude: dist.center.lng,
        },
        description,
      };
    }
  } else if (route.page === 'offering') {
    const offering = OFFERINGS.find((o) => o.id === route.offeringId) ?? OFFERINGS[0];
    const city = route.citySlug
      ? ALL_LOCALITIES.find((l) => l.slug === route.citySlug)
      : undefined;
    if (city) {
      title = `${offering.title} in ${city.name}, ${city.state} | ${SITE.brand}`;
      description = `Find ${offering.title.toLowerCase()} in ${city.name} (${city.state}). Indicative range ${offering.priceTag}. Free guided site visit & title check — call ${SITE.phoneDisplay}.`;
    } else {
      title = `${offering.title} in AP & Telangana | ${SITE.brand}`;
      description = `${offering.tagline} Indicative pricing ${offering.priceTag}. Book a free site visit across ${ALL_LOCALITIES.length} locations — call ${SITE.phoneDisplay}.`;
    }
  }

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setCanonical(canonicalUrl);

  let script = document.getElementById('aja-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'aja-jsonld';
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(jsonLd);
}
