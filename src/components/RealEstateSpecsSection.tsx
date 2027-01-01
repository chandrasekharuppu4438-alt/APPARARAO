import { RE_COMPARISON_ROWS, RE_PROCESS_STEPS } from '../data/realEstate';

export function RealEstateSpecsSection() {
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
              Comparing investment formats
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Weigh liquidity, financing eligibility, and appreciation horizon before
              shortlisting projects across Andhra Pradesh and Telangana.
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
                    Open Residential Plots
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-slate-700">
                    Gated Villas
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-slate-700">
                    High-Rise Apartments
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {RE_COMPARISON_ROWS.map((row) => (
                  <tr key={row.metric} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900">
                      {row.metric}
                    </td>
                    <td className="py-4 px-5 font-medium text-slate-900 tabular-nums bg-[#0F5C6E]/[0.03]">
                      {row.plots}
                    </td>
                    <td className="py-4 px-5 text-slate-600 tabular-nums">
                      {row.villas}
                    </td>
                    <td className="py-4 px-5 text-slate-600 tabular-nums">
                      {row.apartments}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Step Editorial Buying Process */}
        <div className="pt-4">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              How buying with Ajarealventures works
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Clear documentation checks and guided on-ground visits across every stage
              of your property purchase.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-300 pt-8">
            {RE_PROCESS_STEPS.map((item) => (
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
