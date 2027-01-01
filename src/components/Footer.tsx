import { BUSINESS_INFO, buildWhatsAppUrl } from '../data/catalog';
import type { Division } from '../data/realEstate';

interface FooterProps {
  division: Division;
}

export function Footer({ division }: FooterProps) {
  const isRE = division === 'realestate';
  return (
    <footer className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 pb-10 border-b border-slate-200">
          <div className="space-y-2.5 max-w-sm">
            <a
              href="#top"
              className="font-display text-xl font-bold tracking-tight text-slate-900"
            >
              {BUSINESS_INFO.brand}
            </a>
            <p className="text-sm leading-relaxed text-slate-600">
              {isRE
                ? `Residential plots, gated villas, high-rise apartments, commercial spaces, and managed farmland across ${BUSINESS_INFO.serviceStates}.`
                : `Marine-grade invisible grills, balcony safety nets, anti-bird netting, mosquito mesh doors, and ceiling cloth hangers serving ${BUSINESS_INFO.serviceStates}.`}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {BUSINESS_INFO.officeRegion} · {BUSINESS_INFO.officeCoordsText}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-2.5">
              <p className="font-semibold text-slate-900">Sections</p>
              <ul className="space-y-2 text-slate-600">
                <li>
                  <a href="#solutions" className="hover:text-slate-900">
                    {isRE ? 'Properties' : 'Solutions'}
                  </a>
                </li>
                <li>
                  <a href="#estimator" className="hover:text-slate-900">
                    {isRE ? 'Budget & EMI Planner' : 'Cost Estimator'}
                  </a>
                </li>
                <li>
                  <a href="#specifications" className="hover:text-slate-900">
                    {isRE ? 'Compare Formats' : 'Specifications'}
                  </a>
                </li>
                <li>
                  <a href="#coverage" className="hover:text-slate-900">
                    Coverage Map
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-slate-900">Regions</p>
              <ul className="space-y-2 text-slate-600">
                <li>Vijayawada & Guntur</li>
                <li>Visakhapatnam</li>
                <li>Tirupati & Nellore</li>
                <li>Hyderabad & Warangal</li>
              </ul>
            </div>

            <div className="space-y-2.5 col-span-2 sm:col-span-1">
              <p className="font-semibold text-slate-900">Direct Contact</p>
              <ul className="space-y-2 text-slate-600">
                <li>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="font-mono text-slate-900 hover:text-[#0F5C6E] tabular-nums"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Ajarealventures, I would like to request a quote.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#166534] font-medium hover:underline"
                  >
                    WhatsApp Desk
                  </a>
                </li>
                <li className="text-slate-500">{BUSINESS_INFO.domain}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.brand} ({BUSINESS_INFO.domain}).
            All rights reserved.
          </p>
          <p>
            Maps powered by{' '}
            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-700"
            >
              Google Maps Platform
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
