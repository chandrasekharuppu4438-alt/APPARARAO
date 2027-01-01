import { MessageCircle, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BUSINESS_INFO, CITY_HUBS, buildWhatsAppUrl } from '../data/catalog';
import { PROPERTY_OFFERINGS } from '../data/realEstate';

interface EmiBudgetEstimatorProps {
  selectedPropertyId: string;
  onPropertyChange: (id: string) => void;
}

type CalcMode = 'budget' | 'emi';

export function EmiBudgetEstimator({
  selectedPropertyId,
  onPropertyChange,
}: EmiBudgetEstimatorProps) {
  const [mode, setMode] = useState<CalcMode>('budget');
  const [stateFilter, setStateFilter] = useState<'Andhra Pradesh' | 'Telangana'>(
    'Andhra Pradesh'
  );
  const [city, setCity] = useState('Vijayawada');

  const property =
    PROPERTY_OFFERINGS.find((p) => p.id === selectedPropertyId) ?? PROPERTY_OFFERINGS[0];

  const [area, setArea] = useState<number>(property.defaultArea);
  const [rate, setRate] = useState<number>(property.baseRate);

  // EMI inputs
  const [loanLakhs, setLoanLakhs] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(8.75);
  const [tenureYears, setTenureYears] = useState<number>(20);

  const stateCities = useMemo(
    () => CITY_HUBS.filter((c) => c.state === stateFilter),
    [stateFilter]
  );

  const handlePropertySelect = (nextId: string) => {
    onPropertyChange(nextId);
    const nextProp = PROPERTY_OFFERINGS.find((p) => p.id === nextId);
    if (nextProp) {
      setArea(nextProp.defaultArea);
      setRate(nextProp.baseRate);
    }
  };

  const handleStateSwitch = (nextState: 'Andhra Pradesh' | 'Telangana') => {
    setStateFilter(nextState);
    const firstCity = CITY_HUBS.find((c) => c.state === nextState);
    if (firstCity) setCity(firstCity.name);
  };

  const handleReset = () => {
    handlePropertySelect(PROPERTY_OFFERINGS[0].id);
    setLoanLakhs(60);
    setInterestRate(8.75);
    setTenureYears(20);
    setStateFilter('Andhra Pradesh');
    setCity('Vijayawada');
  };

  const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const formatCompactINR = (amount: number) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)} L`;
    }
    return formatINR(amount);
  };

  const budgetCalc = useMemo(() => {
    const baseValue = Math.round(area * rate);
    const stampDutyApprox = Math.round(baseValue * 0.075);
    const grandTotal = baseValue + stampDutyApprox;
    const downPayment20 = Math.round(baseValue * 0.2);
    return { baseValue, stampDutyApprox, grandTotal, downPayment20 };
  }, [area, rate]);

  const emiCalc = useMemo(() => {
    const principal = loanLakhs * 100000;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    if (r === 0) {
      const emi = Math.round(principal / n);
      return { principal, emi, totalInterest: 0, totalPayable: principal };
    }
    const factor = Math.pow(1 + r, n);
    const emi = Math.round((principal * r * factor) / (factor - 1));
    const totalPayable = emi * n;
    const totalInterest = totalPayable - principal;
    return { principal, emi, totalInterest, totalPayable };
  }, [loanLakhs, interestRate, tenureYears]);

  const waMessage =
    mode === 'budget'
      ? [
          `Hello ${BUSINESS_INFO.brand}, please share verified options matching this budget.`,
          `Category: ${property.title}`,
          `Preferred Area: ${area.toLocaleString('en-IN')} ${property.unitLabel}`,
          `Indicative Rate: ${formatINR(rate)} / ${property.unitLabel}`,
          `Est. Base Value: ${formatCompactINR(budgetCalc.baseValue)}`,
          `Location: ${city}, ${stateFilter}`,
          'Please arrange a callback or site tour.',
        ].join('\n')
      : [
          `Hello ${BUSINESS_INFO.brand}, I would like property suggestions and loan guidance.`,
          `Target Loan: ₹${loanLakhs} Lakhs`,
          `Rate: ${interestRate}% p.a. · Tenure: ${tenureYears} yrs`,
          `Monthly EMI: ${formatINR(emiCalc.emi)}`,
          `Preferred Location: ${city}, ${stateFilter}`,
        ].join('\n');

  return (
    <section id="estimator" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Budget & home loan EMI planner
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Estimate your total acquisition budget including approximate registration
              costs, or check monthly bank EMI commitments before visiting sites.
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
            {/* Mode Switch */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('budget')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'budget'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Plot / Property Budget
              </button>
              <button
                type="button"
                onClick={() => setMode('emi')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'emi'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Home Loan EMI
              </button>
            </div>

            {mode === 'budget' ? (
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="re-category"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    Property category
                  </label>
                  <select
                    id="re-category"
                    value={property.id}
                    onChange={(e) => handlePropertySelect(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                  >
                    {PROPERTY_OFFERINGS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.priceLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="re-area"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Area ({property.unitLabel})
                      </label>
                      <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                        {area.toLocaleString('en-IN')} {property.unitLabel}
                      </span>
                    </div>
                    <input
                      id="re-area"
                      type="range"
                      min={property.areaMin}
                      max={property.areaMax}
                      step={property.unitLabel === 'sq. yd.' ? 10 : 50}
                      value={Math.min(property.areaMax, Math.max(property.areaMin, area))}
                      onChange={(e) => setArea(Number(e.target.value))}
                      className="w-full accent-[#0F5C6E]"
                    />
                    <div className="mt-1 flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                      <span>{property.areaMin.toLocaleString('en-IN')}</span>
                      <span>{property.areaMax.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="re-rate"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Rate per {property.unitLabel}
                      </label>
                      <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                        {formatINR(rate)}
                      </span>
                    </div>
                    <input
                      id="re-rate"
                      type="range"
                      min={Math.round(property.baseRate * 0.5)}
                      max={Math.round(property.baseRate * 1.8)}
                      step={property.unitLabel === 'sq. yd.' ? 500 : 200}
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                      className="w-full accent-[#0F5C6E]"
                    />
                    <div className="mt-1 flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                      <span>{formatINR(Math.round(property.baseRate * 0.5))}</span>
                      <span>{formatINR(Math.round(property.baseRate * 1.8))}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="emi-loan"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Loan amount
                    </label>
                    <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                      ₹{loanLakhs} Lakhs
                    </span>
                  </div>
                  <input
                    id="emi-loan"
                    type="range"
                    min={10}
                    max={300}
                    step={5}
                    value={loanLakhs}
                    onChange={(e) => setLoanLakhs(Number(e.target.value))}
                    className="w-full accent-[#0F5C6E]"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                    <span>₹10 L</span>
                    <span>₹3 Cr</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="emi-rate"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Interest rate (% p.a.)
                      </label>
                      <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                        {interestRate.toFixed(2)}%
                      </span>
                    </div>
                    <input
                      id="emi-rate"
                      type="range"
                      min={7.0}
                      max={12.0}
                      step={0.05}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full accent-[#0F5C6E]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="emi-tenure"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Loan tenure (years)
                      </label>
                      <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                        {tenureYears} yrs
                      </span>
                    </div>
                    <input
                      id="emi-tenure"
                      type="range"
                      min={5}
                      max={30}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full accent-[#0F5C6E]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* State & City */}
            <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm font-semibold text-slate-900 mb-2">
                  Target state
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
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="re-city"
                  className="block text-sm font-semibold text-slate-900 mb-2"
                >
                  City / Corridor
                </label>
                <select
                  id="re-city"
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
            {mode === 'budget' ? (
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-300">
                  Indicative all-inclusive budget
                </p>
                <p className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                  {formatCompactINR(budgetCalc.grandTotal)}
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  Estimated for {area.toLocaleString('en-IN')} {property.unitLabel} in{' '}
                  {city}, {stateFilter}.
                </p>

                <dl className="mt-8 divide-y divide-slate-800 border-y border-slate-800 text-sm">
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Base property value</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(budgetCalc.baseValue)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Est. stamp duty & reg. (~7.5%)</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(budgetCalc.stampDutyApprox)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Suggested 20% down payment</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(budgetCalc.downPayment20)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Property category</dt>
                    <dd className="font-medium text-right text-slate-100">
                      {property.shortTitle}
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-xs leading-relaxed text-slate-400">
                  Figures are indicative planning estimates. Actual stamp duty, GST (for
                  under-construction units), and municipal charges vary by location.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-300">
                  Estimated monthly EMI
                </p>
                <p className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                  {formatINR(emiCalc.emi)} / mo
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  At {interestRate.toFixed(2)}% p.a. over {tenureYears} years.
                </p>

                <dl className="mt-8 divide-y divide-slate-800 border-y border-slate-800 text-sm">
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Principal loan amount</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(emiCalc.principal)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Total interest payable</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(emiCalc.totalInterest)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Total repayment</dt>
                    <dd className="font-mono font-medium text-slate-100 tabular-nums">
                      {formatCompactINR(emiCalc.totalPayable)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-xs leading-relaxed text-slate-400">
                  We coordinate documentation directly with leading banks for quicker
                  eligibility checks across Andhra Pradesh and Telangana.
                </p>
              </div>
            )}

            <div className="mt-8 space-y-3">
              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Request Matching Properties on WhatsApp
              </a>

              <a
                href="#contact"
                className="w-full inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 rounded-lg transition-colors"
              >
                Or schedule a site tour
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
