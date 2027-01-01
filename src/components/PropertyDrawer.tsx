import { Calculator, MessageCircle, Phone, X } from 'lucide-react';
import { useEffect } from 'react';
import { BUSINESS_INFO, buildWhatsAppUrl } from '../data/catalog';
import type { PropertyOffering } from '../data/realEstate';

interface PropertyDrawerProps {
  item: PropertyOffering | null;
  onClose: () => void;
  onEstimate: (propertyId: string) => void;
}

export function PropertyDrawer({ item, onClose, onEstimate }: PropertyDrawerProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  if (!item) return null;

  const waUrl = buildWhatsAppUrl(
    `Hello Ajarealventures, please share available listings and site visit slots for ${item.title} (${item.priceLabel}) across ${item.corridor}.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-drawer-title"
    >
      <div
        className="relative w-full max-w-lg bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              {item.approvalNote} · {item.possession}
            </p>
            <h2
              id="property-drawer-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details panel"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80">
            <img
              src={item.image}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-200">
            <span className="text-sm text-slate-600">Indicative market range</span>
            <span className="font-mono text-lg font-medium text-slate-900 tabular-nums">
              {item.priceLabel}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{item.summary}</p>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
              Key specifications & overview
            </h3>
            <dl className="divide-y divide-slate-100 border-y border-slate-200">
              {item.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-3 grid grid-cols-12 gap-3 text-sm"
                >
                  <dt className="col-span-5 text-slate-500">{spec.label}</dt>
                  <dd className="col-span-7 text-slate-900 font-medium">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 mb-2.5">
              Buyer highlights
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {item.highlights.map((hl) => (
                <li key={hl} className="flex items-baseline gap-2.5">
                  <span className="text-[#0F5C6E] font-mono text-xs">—</span>
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-5 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onEstimate(item.id);
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#0F5C6E] hover:bg-[#0B4755] rounded-lg transition-colors"
          >
            <Calculator className="w-4 h-4" />
            Estimate Budget & EMI
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-[#166534] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
