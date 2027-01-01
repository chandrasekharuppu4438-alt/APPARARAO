import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import {
  PRIMARY_SOLUTIONS,
  SPECIALTY_SERVICES,
  type SolutionCategory,
  type SolutionItem,
  buildWhatsAppUrl,
} from '../data/catalog';

interface SolutionsSectionProps {
  onSelectSolution: (item: SolutionItem) => void;
}

const FILTER_TABS: { id: SolutionCategory; label: string }[] = [
  { id: 'all', label: 'All Solutions' },
  { id: 'grills', label: 'Invisible Grills' },
  { id: 'nets', label: 'Safety Nets' },
  { id: 'screens', label: 'Mesh & Hangers' },
];

function SolutionCard({
  item,
  wide = false,
  onClick,
}: {
  item: SolutionItem;
  wide?: boolean;
  onClick: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group text-left flex flex-col h-full bg-white border border-slate-200/90 rounded-xl overflow-hidden transition-colors hover:border-[#0F5C6E]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C6E] ${
        wide ? 'md:col-span-2' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-slate-100 ${
          wide ? 'aspect-[16/9] md:aspect-[21/10]' : 'aspect-[4/3]'
        }`}
      >
        {!imgError ? (
          <img
            src={item.image}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 px-6 text-center">
            <span className="font-display text-lg font-semibold text-slate-700">{item.title}</span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{item.material}</span>
            <span aria-hidden="true">·</span>
            <span>{item.warranty}</span>
          </div>

          <div className="mt-2 flex items-start justify-between gap-4">
            <h3 className="font-display text-xl font-semibold text-slate-900 group-hover:text-[#0F5C6E] transition-colors">
              {item.title}
            </h3>
            <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-[#0F5C6E] shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.summary}</p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="font-mono text-sm font-medium text-slate-900 tabular-nums">
            {item.rateLabel}
          </span>
          <span className="text-xs font-medium text-[#0F5C6E] whitespace-nowrap">
            View specs
          </span>
        </div>
      </div>
    </button>
  );
}

export function SolutionsSection({ onSelectSolution }: SolutionsSectionProps) {
  const [filter, setFilter] = useState<SolutionCategory>('all');

  const visibleSolutions =
    filter === 'all'
      ? PRIMARY_SOLUTIONS
      : PRIMARY_SOLUTIONS.filter((item) => item.category === filter);

  return (
    <section id="solutions" className="py-16 lg:py-24 bg-[#F6F7F8] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Safety & home utility installations
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Every system is custom-fitted on site with corrosion-resistant hardware. Select
              any installation to inspect materials, load ratings, and indicative pricing.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter solutions"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C6E] ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleSolutions.map((item, idx) => (
            <SolutionCard
              key={item.id}
              item={item}
              wide={filter === 'all' && idx === 0}
              onClick={() => onSelectSolution(item)}
            />
          ))}
        </div>

        {/* Secondary Specialty Installations (Clean Hairline Rows — zero image placeholders) */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Additional specialty netting & bird control
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Custom fabricated and installed across apartments, villas, schools, and active sites.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Hello Ajarealventures, I would like a quote for specialty safety netting.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#0F5C6E] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Ask for specialty rate
            </a>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {SPECIALTY_SERVICES.map((service) => (
              <div
                key={service.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-4 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {service.index}.
                  </span>
                  <h4 className="font-display text-base font-semibold text-slate-900">
                    {service.name}
                  </h4>
                </div>
                <div className="md:col-span-2 text-xs text-slate-500">
                  {service.category}
                </div>
                <div className="md:col-span-4 text-sm text-slate-600">
                  {service.summary}
                </div>
                <div className="md:col-span-2 md:text-right">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Ajarealventures, please share pricing and site visit details for ${service.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5C6E] hover:text-[#0B4755] whitespace-nowrap"
                  >
                    Inquire
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
