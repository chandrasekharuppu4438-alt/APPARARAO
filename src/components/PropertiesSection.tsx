import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl } from '../data/catalog';
import {
  ADVISORY_SERVICES,
  PROPERTY_OFFERINGS,
  type PropertyCategory,
  type PropertyOffering,
} from '../data/realEstate';

interface PropertiesSectionProps {
  onSelectProperty: (item: PropertyOffering) => void;
}

const FILTER_TABS: { id: PropertyCategory; label: string }[] = [
  { id: 'all', label: 'All Properties' },
  { id: 'residential', label: 'Villas & Flats' },
  { id: 'plots', label: 'Plots & Farmland' },
  { id: 'commercial', label: 'Commercial' },
];

function PropertyCard({
  item,
  wide = false,
  onClick,
}: {
  item: PropertyOffering;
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
            <span className="font-display text-lg font-semibold text-slate-700">
              {item.title}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{item.corridor}</span>
            <span aria-hidden="true">·</span>
            <span>{item.possession}</span>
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
            {item.priceLabel}
          </span>
          <span className="text-xs font-medium text-[#0F5C6E] whitespace-nowrap">
            View details
          </span>
        </div>
      </div>
    </button>
  );
}

export function PropertiesSection({ onSelectProperty }: PropertiesSectionProps) {
  const [filter, setFilter] = useState<PropertyCategory>('all');

  const visibleItems =
    filter === 'all'
      ? PROPERTY_OFFERINGS
      : PROPERTY_OFFERINGS.filter((item) => item.category === filter);

  return (
    <section
      id="solutions"
      className="py-16 lg:py-24 bg-[#F6F7F8] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Explore property categories
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Curated residential, plotted, commercial, and farmland opportunities across
              high-growth corridors in Andhra Pradesh and Telangana.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter property categories"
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
          {visibleItems.map((item, idx) => (
            <PropertyCard
              key={item.id}
              item={item}
              wide={filter === 'all' && idx === 0}
              onClick={() => onSelectProperty(item)}
            />
          ))}
        </div>

        {/* Advisory & Transaction Services (Clean Hairline Rows) */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Legal, loan & advisory support
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                End-to-end assistance from due diligence through registration and move-in.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Hello Ajarealventures, I would like to discuss real estate buying and documentation support.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#0F5C6E] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Speak with an advisor
            </a>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {ADVISORY_SERVICES.map((service) => (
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
                      `Hello Ajarealventures, please share details about ${service.name}.`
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
