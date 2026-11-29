import React, { useMemo, useState } from 'react';
import { FilterBar } from '../components/layout/FilterBar';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { GroupedBarChart, MultiSeriesLineChart } from '../components/ui/Charts';
import { useApp } from '../context/AppContext';
import { DATE_MAP, FACT_PERFORMANCE } from '../data/healthData';
import { mean } from '../utils/healthAnalytics';

export function CapacityPage() {
  const {
    summaryKpis,
    quarterlyPerf,
    phasePerf,
    pandemicShockCountries,
    ukVsEuSeries,
    countryScorecard,
  } = useApp();

  const [chartMode, setChartMode] = useState('acute'); // 'acute' | 'backlog'

  const lowestEdQuarter = useMemo(() => {
    if (!quarterlyPerf.length) return null;
    return [...quarterlyPerf].sort((a, b) => a.ed_4hr_pct - b.ed_4hr_pct)[0];
  }, [quarterlyPerf]);

  const peakIcuQuarter = useMemo(() => {
    if (!quarterlyPerf.length) return null;
    return [...quarterlyPerf].sort((a, b) => b.icu_occupancy_pct - a.icu_occupancy_pct)[0];
  }, [quarterlyPerf]);

  // Nordics + Germany post-2021 elective wait check (Sweden, Norway, Denmark, Finland, Germany)
  const nordicDeuPost2021 = useMemo(() => {
    const targetIds = new Map([
      [8, 'Sweden'],
      [9, 'Norway'],
      [10, 'Denmark'],
      [11, 'Finland'],
      [4, 'Germany'],
    ]);
    const postQuarters = Array.from(DATE_MAP.values())
      .filter((d) => d.year >= 2022)
      .sort((a, b) => a.date_id - b.date_id);

    return postQuarters.map((d) => {
      const row = { year_quarter: d.year_quarter };
      for (const [cid, name] of targetIds.entries()) {
        const sub = FACT_PERFORMANCE.filter(
          (r) => r.country_id === cid && r.date_id === d.date_id
        );
        row[name] = sub.length ? mean(sub, 'elective_wait_weeks') : null;
      }
      return row;
    });
  }, []);

  const kpiItems = [
    {
      label: 'ICU Occupancy Rate',
      value: `${summaryKpis.icuOccupancy.toFixed(1)}%`,
      delta: peakIcuQuarter ? `Peak ${peakIcuQuarter.year_quarter}` : undefined,
      deltaTone: 'danger',
      subtext: peakIcuQuarter
        ? `Highest quarter: ${peakIcuQuarter.icu_occupancy_pct.toFixed(1)}%`
        : 'Quarterly regional average',
    },
    {
      label: 'ED 4-Hour Performance',
      value: `${summaryKpis.ed4hr.toFixed(1)}%`,
      delta: lowestEdQuarter ? `Trough ${lowestEdQuarter.year_quarter}` : undefined,
      deltaTone: 'danger',
      subtext: lowestEdQuarter
        ? `Lowest quarter: ${lowestEdQuarter.ed_4hr_pct.toFixed(1)}%`
        : 'Within 4h admission/discharge',
    },
    {
      label: 'Median Elective Wait',
      value: `${summaryKpis.electiveWait.toFixed(1)} wks`,
      subtext: 'Planned treatment median wait',
    },
    {
      label: 'Respiratory Consultations',
      value: `${summaryKpis.respiratoryPct.toFixed(2)}%`,
      subtext: `${summaryKpis.bedsPer1000.toFixed(2)} beds / 1,000 pop`,
    },
  ];

  return (
    <div className="space-y-5">
      <FilterBar />

      <KpiStrip items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Quarterly Capacity & Access Trends"
            subtitle="Quarter-by-quarter performance across filtered countries"
            right={
              <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMode('acute')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    chartMode === 'acute'
                      ? 'bg-[#F3F4F6] text-[#111827]'
                      : 'text-[#6B7280]'
                  }`}
                >
                  ICU &amp; ED 4-Hr (%)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('backlog')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    chartMode === 'backlog'
                      ? 'bg-[#F3F4F6] text-[#111827]'
                      : 'text-[#6B7280]'
                  }`}
                >
                  Elective Waits &amp; Resp.
                </button>
              </div>
            }
          />
          <div className="mt-3">
            {chartMode === 'acute' ? (
              <MultiSeriesLineChart
                data={quarterlyPerf}
                xKey="year_quarter"
                unit="%"
                xTickStep={4}
                series={[
                  { key: 'icu_occupancy_pct', label: 'ICU Occupancy (%)', color: '#166534' },
                  { key: 'ed_4hr_pct', label: 'ED 4-Hour Performance (%)', color: '#DC2626' },
                ]}
              />
            ) : (
              <MultiSeriesLineChart
                data={quarterlyPerf}
                xKey="year_quarter"
                xTickStep={4}
                series={[
                  {
                    key: 'elective_wait_weeks',
                    label: 'Elective Wait (weeks)',
                    color: '#D97706',
                  },
                  {
                    key: 'respiratory_illness_pct',
                    label: 'Respiratory Illness (%)',
                    color: '#0EA5E9',
                    dashed: true,
                  },
                ]}
              />
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <CardHeader
            title="Pandemic Phase Comparison"
            subtitle="Mean ICU occupancy (%) vs. ED 4-hr compliance (%)"
          />
          <div className="mt-3">
            <GroupedBarChart
              data={phasePerf}
              xKey="phase"
              unit="%"
              series={[
                { key: 'icu_occupancy_pct', label: 'ICU (%)', color: '#166534' },
                { key: 'ed_4hr_pct', label: 'ED 4h (%)', color: '#0EA5E9' },
              ]}
            />
          </div>
          <div className="mt-3 border-t border-[#F3F4F6] pt-3 grid grid-cols-2 gap-2 text-[11px] text-[#4B5563]">
            {phasePerf.map((p) => (
              <div key={p.phase} className="flex justify-between">
                <span>{p.phase}:</span>
                <span className="font-semibold text-[#111827] tabular-nums">
                  {p.elective_wait_weeks.toFixed(1)} wks wait
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* UK vs EU Elective Waits & Nordics/Germany Post-2021 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="UK vs. EU Elective Waiting Times (Year-by-Year)"
            subtitle="Median wait for planned hospital treatment (weeks)"
          />
          <div className="mt-3">
            <MultiSeriesLineChart
              data={ukVsEuSeries}
              xKey="year"
              unit="w"
              series={[
                { key: 'ukWait', label: 'United Kingdom (weeks)', color: '#DC2626' },
                {
                  key: 'euWait',
                  label: 'EU Member Avg (weeks)',
                  color: '#166534',
                  dashed: true,
                },
              ]}
            />
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Sweden, Norway, Denmark, Finland & Germany (2022–2024)"
            subtitle="Post-2021 elective waiting time trajectories by quarter (weeks)"
          />
          <div className="mt-3">
            <MultiSeriesLineChart
              data={nordicDeuPost2021}
              xKey="year_quarter"
              unit="w"
              xTickStep={2}
              series={[
                { key: 'Sweden', label: 'Sweden', color: '#166534' },
                { key: 'Norway', label: 'Norway', color: '#0EA5E9' },
                { key: 'Denmark', label: 'Denmark', color: '#D97706' },
                { key: 'Finland', label: 'Finland', color: '#7C3AED' },
                { key: 'Germany', label: 'Germany', color: '#DC2626', dashed: true },
              ]}
            />
          </div>
        </Card>
      </div>

      {/* Country-level Pre-Pandemic vs Acute Shock & Access Scorecard */}
      <Card className="p-5">
        <CardHeader
          title="Country-Level Capacity & Pandemic Shock Comparison"
          subtitle="Pre-Pandemic (2018 Q1–2020 Q1) vs. Acute Pandemic (2020 Q2–2021 Q3) and Post-Pandemic (2023–2024)"
          right={
            <span className="text-[11px] text-[#6B7280]">
              {pandemicShockCountries.length} countries
            </span>
          }
        />

        <div className="mt-3 overflow-x-auto max-h-[340px]">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                <th className="py-2.5 pr-3">Country</th>
                <th className="py-2.5 px-2.5 text-right">Pre ICU</th>
                <th className="py-2.5 px-2.5 text-right">Acute ICU</th>
                <th className="py-2.5 px-2.5 text-right">ICU Shift</th>
                <th className="py-2.5 px-2.5 text-right">Pre Wait</th>
                <th className="py-2.5 px-2.5 text-right">Acute Wait</th>
                <th className="py-2.5 px-2.5 text-right">Post Wait</th>
                <th className="py-2.5 pl-2.5 text-right">Filtered ED 4h</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
              {pandemicShockCountries.map((row) => {
                const overall = countryScorecard.find(
                  (c) => c.country_id === row.country_id
                );
                return (
                  <tr key={row.country_id} className="hover:bg-[#F9FAFB]">
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold text-[#111827]">
                        {row.country_name}
                      </span>{' '}
                      <span className="text-[11px] text-[#6B7280]">{row.iso3}</span>
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {row.preIcu.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums font-medium">
                      {row.acuteIcu.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right">
                      <Badge tone={row.icuDelta >= 10 ? 'danger' : 'warning'}>
                        {row.icuDelta >= 0 ? '+' : ''}
                        {row.icuDelta.toFixed(1)} pts
                      </Badge>
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {row.preWait.toFixed(1)} wks
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {row.acuteWait.toFixed(1)} wks
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums font-medium">
                      {row.postWait.toFixed(1)} wks
                    </td>
                    <td className="py-2.5 pl-2.5 text-right tabular-nums">
                      {overall ? `${overall.ed_4hr_pct.toFixed(1)}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
