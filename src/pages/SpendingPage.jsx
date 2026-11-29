import React, { useMemo } from 'react';
import { Info } from 'lucide-react';
import { FilterBar } from '../components/layout/FilterBar';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { GroupedBarChart, MultiSeriesLineChart } from '../components/ui/Charts';
import { useApp } from '../context/AppContext';
import { mean } from '../utils/healthAnalytics';

export function SpendingPage() {
  const { summaryKpis, ukVsEuSeries, diseaseTrends, perfRows } = useApp();

  const ukPeriodAvg = useMemo(
    () => (ukVsEuSeries.length ? mean(ukVsEuSeries, 'ukSpend') : 0),
    [ukVsEuSeries]
  );
  const euPeriodAvg = useMemo(
    () => (ukVsEuSeries.length ? mean(ukVsEuSeries, 'euSpend') : 0),
    [ukVsEuSeries]
  );

  const avgCardio = useMemo(
    () => mean(perfRows, 'cardiovascular_prevalence_pct'),
    [perfRows]
  );
  const avgDiabetes = useMemo(
    () => mean(perfRows, 'diabetes_prevalence_pct'),
    [perfRows]
  );
  const avgCancer = useMemo(
    () => mean(perfRows, 'cancer_incidence_per_100k'),
    [perfRows]
  );

  // Build year-indexed table for cancer incidence by income group
  const cancerByYear = useMemo(() => {
    return diseaseTrends.years.map((yr) => {
      const row = { year: yr };
      for (const grp of diseaseTrends.byIncomeGroup) {
        const pt = grp.yearly.find((y) => y.year === yr);
        row[grp.incomeGroup] = pt ? pt.cancer : null;
      }
      return row;
    });
  }, [diseaseTrends]);

  const spendDelta = ukPeriodAvg - euPeriodAvg;

  const kpiItems = [
    {
      label: 'Health Spend / Capita (Filtered)',
      value: `$${Math.round(summaryKpis.spendPerCapita).toLocaleString()}`,
      subtext: 'Current health spending USD / person / yr',
    },
    {
      label: 'UK vs. EU Avg Spend Gap',
      value: `${spendDelta >= 0 ? '+' : '-'}$${Math.abs(Math.round(spendDelta)).toLocaleString()}`,
      delta: `UK $${Math.round(ukPeriodAvg).toLocaleString()} vs EU $${Math.round(euPeriodAvg).toLocaleString()}`,
      deltaTone: spendDelta >= 0 ? 'success' : 'warning',
      subtext: 'Period mean across selected years',
    },
    {
      label: 'Cardiovascular Prevalence',
      value: `${avgCardio.toFixed(2)}%`,
      subtext: 'Recorded all-age crude prevalence',
    },
    {
      label: 'Diabetes Prevalence (Age-Adj.)',
      value: `${avgDiabetes.toFixed(2)}%`,
      delta: `Cancer ${avgCancer.toFixed(1)} / 100k`,
      deltaTone: 'warning',
      subtext: 'Adults 20–79 comparative rate',
    },
  ];

  return (
    <div className="space-y-5">
      <FilterBar />

      <KpiStrip items={kpiItems} />

      {/* UK vs EU Health Spending + Cancer Incidence by Income Group */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Health Spending Per Capita: United Kingdom vs. EU Members"
            subtitle="Annualized USD per person by calendar year (whole period & year-by-year)"
          />
          <div className="mt-3">
            <MultiSeriesLineChart
              data={ukVsEuSeries}
              xKey="year"
              series={[
                { key: 'ukSpend', label: 'United Kingdom (USD)', color: '#166534' },
                {
                  key: 'euSpend',
                  label: 'EU Member Avg (USD)',
                  color: '#0EA5E9',
                  dashed: true,
                },
              ]}
            />
          </div>
          <div className="mt-3 border-t border-[#F3F4F6] pt-3 grid grid-cols-3 gap-2 text-[11px] text-[#4B5563]">
            <div>
              <div>UK Period Avg</div>
              <div className="font-semibold text-[#111827] tabular-nums">
                ${Math.round(ukPeriodAvg).toLocaleString()}
              </div>
            </div>
            <div>
              <div>EU Period Avg</div>
              <div className="font-semibold text-[#111827] tabular-nums">
                ${Math.round(euPeriodAvg).toLocaleString()}
              </div>
            </div>
            <div>
              <div>Difference</div>
              <div className="font-semibold text-[#166534] tabular-nums">
                {spendDelta >= 0 ? '+' : '-'}$
                {Math.abs(Math.round(spendDelta)).toLocaleString()} / yr
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 flex flex-col justify-between">
          <div>
            <CardHeader
              title="Recorded Cancer Incidence by World Bank Income Group"
              subtitle="New recorded cases per 100,000 population per year (crude all-age rate)"
            />
            <div className="mt-3">
              <MultiSeriesLineChart
                data={cancerByYear}
                xKey="year"
                series={[
                  { key: 'High income', label: 'High income', color: '#166534' },
                  {
                    key: 'Upper middle income',
                    label: 'Upper middle',
                    color: '#0EA5E9',
                  },
                  {
                    key: 'Lower middle income',
                    label: 'Lower middle',
                    color: '#D97706',
                  },
                  {
                    key: 'Low income',
                    label: 'Low income',
                    color: '#DC2626',
                    dashed: true,
                  },
                ]}
              />
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-[11px] text-[#4B5563] flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-[#166534] shrink-0 mt-0.5" />
            <span>
              <strong>Interpretation Note:</strong> Cancer incidence and cardiovascular
              prevalence are <em>crude recorded</em> rates (not age-standardised): higher
              rates in High-Income countries reflect older age structures and stronger
              diagnostic/screening capture, not solely higher underlying risk.
            </span>
          </div>
        </Card>
      </div>

      {/* Cardiovascular & Diabetes by WHO Region */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Cardiovascular & Diabetes Prevalence by WHO Region"
            subtitle="Cardiovascular (crude all-age %) vs. Diabetes (age-adjusted 20–79 %)"
          />
          <div className="mt-3">
            <GroupedBarChart
              data={diseaseTrends.byWhoRegion.map((r) => ({
                regionShort: r.region
                  .replace(' Region', '')
                  .replace('Region of the ', ''),
                cardioAvg: r.cardioAvg,
                diabetesAvg: r.diabetesAvg,
              }))}
              xKey="regionShort"
              unit="%"
              series={[
                { key: 'cardioAvg', label: 'Cardiovascular (%)', color: '#166534' },
                { key: 'diabetesAvg', label: 'Diabetes (Age-Adj %)', color: '#D97706' },
              ]}
            />
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="WHO Region Chronic Disease Summary"
            subtitle="Period averages and first-to-last year change within filtered range"
          />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-2 pr-2">WHO Region</th>
                  <th className="py-2 px-2 text-right">Cardio (%)</th>
                  <th className="py-2 px-2 text-right">Cardio Δ</th>
                  <th className="py-2 px-2 text-right">Diabetes (%)</th>
                  <th className="py-2 pl-2 text-right">Diabetes Δ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {diseaseTrends.byWhoRegion.map((r) => (
                  <tr key={r.region}>
                    <td className="py-2.5 pr-2">
                      <div className="font-semibold text-[#111827]">{r.region}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        {r.countryCount} {r.countryCount === 1 ? 'country' : 'countries'}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums font-medium">
                      {r.cardioAvg.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <Badge tone={r.cardioChange > 0.3 ? 'warning' : 'neutral'}>
                        {r.cardioChange >= 0 ? '+' : ''}
                        {r.cardioChange.toFixed(2)} pts
                      </Badge>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums font-medium">
                      {r.diabetesAvg.toFixed(2)}%
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <Badge tone={r.diabetesChange > 0.3 ? 'warning' : 'success'}>
                        {r.diabetesChange >= 0 ? '+' : ''}
                        {r.diabetesChange.toFixed(2)} pts
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
