import { MessageCircle, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BUSINESS_INFO,
  CITY_HUBS,
  PRIMARY_SOLUTIONS,
  buildWhatsAppUrl,
} from '../data/catalog';

interface CostEstimatorProps {
  selectedSolutionId: string;
  onSolutionChange: (id: string) => void;
}

const SPACING_OPTIONS = [
  { id: '2in', label: '2 inch spacing', note: 'Child & pet safe', delta: 15 },
  { id: '3in', label: '3 inch spacing', note: 'Standard view', delta: 0 },
  { id: '4in', label: '4 inch spacing', note: 'Wide panorama', delta: -10 },
];

export function CostEstimator({
  selectedSolutionId,
  onSolutionChange,
}: CostEstimatorProps) {
  const [widthFt, setWidthFt] = useState(12);
  const [heightFt, setHeightFt] = useState(8);
  const [unitQty, setUnitQty] = useState(1);
  const [spacing, setSpacing] = useState<'2in' | '3in' | '4in'>('2in');
  const [stateFilter, setStateFilter] = useState<'Andhra Pradesh' | 'Telangana'>(
    'Andhra Pradesh'
  );
  const [city, setCity] = useState('Vijayawada');

  const solution =
    PRIMARY_SOLUTIONS.find((s) => s.id === selectedSolutionId) ?? PRIMARY_SOLUTIONS[0];

  const stateCities = useMemo(
    () => CITY_HUBS.filter((c) => c.state === stateFilter),
    [stateFilter]
  );

  const isGrill = solution.category === 'grills';
  const isPerUnit = solution.unit === 'unit';

  const calculation = useMemo(() => {
    if (isPerUnit) {
      const subtotal = solution.baseRate * unitQty;
      const low = Math.round(subtotal * 0.9);
      const high = Math.round(subtotal * 1.15);
      return {
        areaOrQty: `${unitQty} set${unitQty > 1 ? 's' : ''}`,
        ratePerUnit: solution.baseRate,
        subtotal,
        low,
        high,
      };
    }

    const area = Math.max(10, Math.round(widthFt * heightFt * 10) / 10);
    const spacingObj = SPACING_OPTIONS.find((o) => o.id === spacing) ?? SPACING_OPTIONS[0];
    const effectiveRate = solution.baseRate + (isGrill ? spacingObj.delta : 0);
    const subtotal = Math.round(area * effectiveRate);
    const low = Math.round(subtotal * 0.92);
    const high = Math.round(subtotal * 1.1);
    return {
      areaOrQty: `${area} sq. ft.`,
      ratePerUnit: effectiveRate,
      subtotal,
      low,
      high,
    };
  }, [isPerUnit, isGrill, solution, unitQty, widthFt, heightFt, spacing]);

  const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const handleStateSwitch = (nextState: 'Andhra Pradesh' | 'Telangana') => {
    setStateFilter(nextState);
    const firstCity = CITY_HUBS.find((c) => c.state === nextState);
    if (firstCity) setCity(firstCity.name);
  };

  const handleReset = () => {
    onSolutionChange(PRIMARY_SOLUTIONS[0].id);
    setWidthFt(12);
    setHeightFt(8);
    setUnitQty(1);
    setSpacing('2in');
    setStateFilter('Andhra Pradesh');
    setCity('Vijayawada');
  };

  const waMessage = [
    `Hello ${BUSINESS_INFO.brand}, I would like an exact quotation.`,
    `Solution: ${solution.title}`,
    isGrill ? `Cable Spacing: ${spacing}` : null,
    isPerUnit
      ? `Quantity: ${calculation.areaOrQty}`
      : `Approx. Size: ${widthFt} ft x ${heightFt} ft (${calculation.areaOrQty})`,
    `Location: ${city}, ${stateFilter}`,
    `Estimated Range: ${formatINR(calculation.low)} – ${formatINR(calculation.high)}`,
    'Please schedule a free doorstep measurement.',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section id="estimator" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Instant cost estimator
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Enter approximate dimensions to view a ballpark budget before we visit your
              balcony for free laser measurement.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-4 h-4" />
            Reset values
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls Column */}
          <div className="lg:col-span-7 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-7">
            {/* Solution Select */}
            <div>
              <label
                htmlFor="est-solution"
                className="block text-sm font-semibold text-slate-900 mb-2"
              >
                Select installation type
              </label>
              <select
                id="est-solution"
                value={solution.id}
                onChange={(e) => onSolutionChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E] focus:border-[#0F5C6E]"
              >
                {PRIMARY_SOLUTIONS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} ({item.rateLabel})
                  </option>
                ))}
              </select>
            </div>

            {/* Cable Spacing (only for invisible grills) */}
            {isGrill && (
              <div>
                <p className="text-sm font-semibold text-slate-900 mb-2.5">
                  Cable spacing
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SPACING_OPTIONS.map((opt) => {
                    const active = spacing === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSpacing(opt.id as '2in' | '3in' | '4in')}
                        className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                          active
                            ? 'border-[#0F5C6E] bg-[#0F5C6E]/5 text-slate-900'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        <div className="text-sm font-semibold text-slate-900">
                          {opt.label}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.note}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dimensions or Units */}
            {!isPerUnit ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="est-width"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Total width (feet)
                    </label>
                    <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                      {widthFt} ft
                    </span>
                  </div>
                  <input
                    id="est-width"
                    type="range"
                    min={4}
                    max={60}
                    step={1}
                    value={widthFt}
                    onChange={(e) => setWidthFt(Number(e.target.value))}
                    className="w-full accent-[#0F5C6E]"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                    <span>4 ft</span>
                    <span>60 ft</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="est-height"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Opening height (feet)
                    </label>
                    <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                      {heightFt} ft
                    </span>
                  </div>
                  <input
                    id="est-height"
                    type="range"
                    min={3}
                    max={14}
                    step={0.5}
                    value={heightFt}
                    onChange={(e) => setHeightFt(Number(e.target.value))}
                    className="w-full accent-[#0F5C6E]"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                    <span>3 ft</span>
                    <span>14 ft</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="est-units"
                  className="block text-sm font-semibold text-slate-900 mb-2"
                >
                  Number of hanger sets
                </label>
                <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setUnitQty((q) => Math.max(1, q - 1))}
                    className="w-11 h-11 text-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <input
                    id="est-units"
                    type="number"
                    min={1}
                    max={12}
                    value={unitQty}
                    onChange={(e) =>
                      setUnitQty(Math.min(12, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="w-16 h-11 text-center font-mono text-sm font-medium text-slate-900 border-x border-slate-200 tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setUnitQty((q) => Math.min(12, q + 1))}
                    className="w-11 h-11 text-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* State & City */}
            <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm font-semibold text-slate-900 mb-2">
                  State
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['Andhra Pradesh', 'Telangana'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStateSwitch(st)}
                      className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        stateFilter === st
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st === 'Andhra Pradesh' ? 'Andhra Pradesh' : 'Telangana'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="est-city"
                  className="block text-sm font-semibold text-slate-900 mb-2"
                >
                  City / Service hub
                </label>
                <select
                  id="est-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                >
                  {stateCities.map((hub) => (
                    <option key={hub.name} value={hub.name}>
                      {hub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-5 bg-[#0F172A] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-300">
                Estimated installed budget
              </p>

              <p className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                {formatINR(calculation.low)} – {formatINR(calculation.high)}
              </p>

              <p className="mt-2 text-xs text-slate-300">
                Indicative quote for {city}, {stateFilter}. Final price confirmed after
                free on-site measurement.
              </p>

              <dl className="mt-8 divide-y divide-slate-800 border-y border-slate-800 text-sm">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Solution</dt>
                  <dd className="font-medium text-right text-slate-100">
                    {solution.shortTitle}
                  </dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">
                    {isPerUnit ? 'Quantity' : 'Estimated area'}
                  </dt>
                  <dd className="font-mono font-medium text-slate-100 tabular-nums">
                    {calculation.areaOrQty}
                  </dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Indicative base rate</dt>
                  <dd className="font-mono font-medium text-slate-100 tabular-nums">
                    {formatINR(calculation.ratePerUnit)} / {isPerUnit ? 'set' : 'sq. ft.'}
                  </dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Warranty included</dt>
                  <dd className="font-medium text-slate-100">{solution.warranty}</dd>
                </div>
              </dl>

              <p className="mt-5 text-xs leading-relaxed text-slate-400">
                Includes mounting hardware, anchor bolts, tensioning, and site inspection.
                GST and custom scaffolding (if above standard reach) quoted separately.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send Estimate on WhatsApp
              </a>

              <a
                href="#contact"
                className="w-full inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 rounded-lg transition-colors"
              >
                Or schedule a callback
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
