import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_INFO } from '../data/catalog';
import type { Division } from '../data/realEstate';

interface NavbarProps {
  division: Division;
}

export function Navbar({ division }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks =
    division === 'realestate'
      ? [
          { label: 'Properties', href: '#solutions' },
          { label: 'EMI Planner', href: '#estimator' },
          { label: 'Compare', href: '#specifications' },
          { label: 'Locations', href: '#coverage' },
          { label: 'Contact', href: '#contact' },
        ]
      : [
          { label: 'Solutions', href: '#solutions' },
          { label: 'Estimator', href: '#estimator' },
          { label: 'Specifications', href: '#specifications' },
          { label: 'Coverage', href: '#coverage' },
          { label: 'Contact', href: '#contact' },
        ];

  const ctaLabel = division === 'realestate' ? 'Book Site Visit' : 'Get Free Quote';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C6E] rounded"
        >
          {BUSINESS_INFO.brand}
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4 decoration-slate-300"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0F5C6E] hover:bg-[#0B4755] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F5C6E]"
          >
            {ctaLabel}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-1">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-sm font-medium text-slate-700 hover:text-[#0F5C6E] border-b border-slate-100 last:border-b-0"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="mt-3 block w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#0F5C6E] rounded-lg"
          >
            {ctaLabel}
          </a>
        </div>
      )}
    </header>
  );
}
