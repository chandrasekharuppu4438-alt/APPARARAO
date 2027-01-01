import { COMPARISON_ROWS, PROCESS_STEPS } from '../data/catalog';

export function SpecificationsSection() {
  return (
    <section
      id="specifications"
      className="py-16 lg:py-24 bg-[#F6F7F8] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Comparison Table */}
        <div>
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              How invisible grills compare
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Choose the right barrier for your floor height, coastal exposure, and budget.
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <th className="py-4 px-5 text-xs font-semibold text-slate-500">
                    Evaluation Factor
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-[#0F5C6E]">
                    SS 316 Invisible Grills
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-slate-700">
                    Traditional Iron Grills
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-slate-700">
                    HDPE Safety Nets
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.metric} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900">
                      {row.metric}
                    </td>
                    <td className="py-4 px-5 font-medium text-slate-900 tabular-nums bg-[#0F5C6E]/[0.03]">
                      {row.invisible}
                    </td>
                    <td className="py-4 px-5 text-slate-600 tabular-nums">{row.iron}</td>
                    <td className="py-4 px-5 text-slate-600 tabular-nums">{row.net}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Step Editorial Installation Process */}
        <div className="pt-4">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              From inquiry to installation
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              A straightforward four-step workflow handled directly by our trained AP &
              Telangana fitting crews.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-300 pt-8">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="space-y-3">
                <span className="font-mono text-sm font-medium text-[#0F5C6E] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
