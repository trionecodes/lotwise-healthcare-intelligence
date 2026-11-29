import React, { useMemo, useState } from 'react';
import { FilterBar } from '../components/layout/FilterBar';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MultiSeriesLineChart } from '../components/ui/Charts';
import { PAGE_IDS, useApp } from '../context/AppContext';

export function OverviewPage() {
  const {
    summaryKpis,
    quarterlyPerf,
    phasePerf,
    countryScorecard,
    criticalAlerts,
    setActivePage,
    updateFilter,
  } = useApp();

  const [sortKey, setSortKey] = useState('icu_occupancy_pct');
  const [sortAsc, setSortAsc] = useState(false);

  const prePhase = phasePerf.find((p) => p.phase === 'Pre-Pandemic');
  const acutePhase = phasePerf.find((p) => p.phase === 'Acute Pandemic');
  const recPhase = phasePerf.find((p) => p.phase === 'Recovery');
  const postPhase = phasePerf.find((p) => p.phase === 'Post-Pandemic');

  const kpiItems = [
    {
      label: 'Mean ICU Occupancy',
      value: `${summaryKpis.icuOccupancy.toFixed(1)}%`,
      delta:
        prePhase && acutePhase
          ? `+${(acutePhase.icu_occupancy_pct - prePhase.icu_occupancy_pct).toFixed(1)} pts acute`
          : undefined,
      deltaTone: 'danger',
      subtext: `${summaryKpis.bedsPer1000.toFixed(2)} beds / 1,000 pop`,
    },
    {
      label: 'ED 4-Hour Performance',
      value: `${summaryKpis.ed4hr.toFixed(1)}%`,
      delta:
        prePhase && recPhase
          ? `${(recPhase.ed_4hr_pct - prePhase.ed_4hr_pct).toFixed(1)} pts in recovery`
          : undefined,
      deltaTone: 'danger',
      subtext: 'Admitted, transferred or discharged ≤ 4h',
    },
    {
      label: 'Median Elective Wait',
      value: `${summaryKpis.electiveWait.toFixed(1)} wks`,
      delta:
        prePhase && postPhase
          ? `+${(postPhase.elective_wait_weeks - prePhase.elective_wait_weeks).toFixed(1)} wks vs pre`
          : undefined,
      deltaTone: 'warning',
      subtext: 'Planned hospital treatment wait',
    },
    {
      label: 'Excess Mortality / Burnout',
      value: `${summaryKpis.excessMortality >= 0 ? '+' : ''}${summaryKpis.excessMortality.toFixed(1)}`,
      delta: `Burnout ${summaryKpis.burnoutIndex.toFixed(1)}/100`,
      deltaTone: summaryKpis.burnoutIndex >= 65 ? 'warning' : 'success',
      subtext: 'Deaths / 100k per qtr · Q4 staff index',
    },
  ];

  const sortedCountries = useMemo(() => {
    return [...countryScorecard].sort((a, b) => {
      const av = a[sortKey] ?? -999;
      const bv = b[sortKey] ?? -999;
      return sortAsc ? av - bv : bv - av;
    });
  }, [countryScorecard, sortKey, sortAsc]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-5">
      <FilterBar />

      <KpiStrip items={kpiItems} />

      {/* Middle grid: Trajectory + Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 flex flex-col justify-between">
          <div>
            <CardHeader
              title="Pandemic & Recovery Performance Trajectory"
              subtitle="Quarterly regional averages from fact_health_performance.csv (%)"
              right={
                <button
                  type="button"
                  onClick={() => setActivePage(PAGE_IDS.CAPACITY)}
                  className="text-[12px] font-medium text-[#166534] hover:underline"
                >
                  Capacity drilldown
                </button>
              }
            />
            <div className="mt-3">
              <MultiSeriesLineChart
                data={quarterlyPerf}
                xKey="year_quarter"
                unit="%"
                xTickStep={4}
                series={[
                  { key: 'icu_occupancy_pct', label: 'ICU Occupancy (%)', color: '#166534' },
                  {
                    key: 'ed_4hr_pct',
                    label: 'ED 4-Hr Compliance (%)',
                    color: '#0EA5E9',
                    dashed: true,
                  },
                ]}
              />
            </div>
          </div>

          <div className="mt-4 border-t border-[#F3F4F6] pt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {phasePerf.map((p) => (
              <div key={p.phase}>
                <div className="text-[11px] text-[#6B7280]">{p.phase}</div>
                <div className="mt-0.5 text-[13px] font-semibold text-[#111827] tabular-nums">
                  ICU {p.icu_occupancy_pct.toFixed(1)}% · ED {p.ed_4hr_pct.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 flex flex-col">
          <CardHeader
            title="Critical Operational Alerts"
            subtitle="Country cohorts breaching configured ICU, ED, or workforce thresholds"
            right={
              <button
                type="button"
                onClick={() => setActivePage(PAGE_IDS.DECISION)}
                className="text-[12px] font-medium text-[#166534] hover:underline"
              >
                Decision support
              </button>
            }
          />

          <div className="mt-4 divide-y divide-[#F3F4F6] rounded-lg border border-[#F3F4F6] overflow-hidden">
            {criticalAlerts.length === 0 ? (
              <div className="px-4 py-8 text-center text-[12px] text-[#6B7280]">
                No threshold breaches detected under current filter selection.
              </div>
            ) : (
              criticalAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => setActivePage(alert.page)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                    alert.tone === 'danger'
                      ? 'bg-[#FFF5F5] hover:bg-[#FEF2F2]'
                      : 'bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13px] font-semibold text-[#111827]">
                        {alert.country}
                      </span>
                      <span className="text-[11px] text-[#6B7280]">{alert.iso3}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#6B7280] truncate">
                      {alert.detail}
                    </div>
                  </div>
                  <Badge tone={alert.tone} dot>
                    {alert.metric}
                  </Badge>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Bottom grid: Country Comparison + Pandemic & Recovery Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 p-5">
          <CardHeader
            title="Country Comparison (Separate-Grain Aggregation)"
            subtitle="Performance and workforce metrics aggregated independently by country_id before joining"
            right={
              <span className="text-[11px] text-[#6B7280]">
                Showing {sortedCountries.length} countries · click row to filter
              </span>
            }
          />

          <div className="mt-3 overflow-x-auto max-h-[340px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-2.5 pr-3">Country</th>
                  <th
                    className="py-2.5 px-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('icu_occupancy_pct')}
                  >
                    ICU (%)
                  </th>
                  <th
                    className="py-2.5 px-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('ed_4hr_pct')}
                  >
                    ED 4h (%)
                  </th>
                  <th
                    className="py-2.5 px-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('elective_wait_weeks')}
                  >
                    Wait (wks)
                  </th>
                  <th
                    className="py-2.5 px-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('vacancy_rate_pct')}
                  >
                    Vacancy (%)
                  </th>
                  <th
                    className="py-2.5 px-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('burnout_index')}
                  >
                    Burnout
                  </th>
                  <th
                    className="py-2.5 pl-2.5 text-right cursor-pointer hover:text-[#111827]"
                    onClick={() => toggleSort('health_spend_per_capita_usd')}
                  >
                    Spend (USD)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {sortedCountries.map((c) => (
                  <tr
                    key={c.country_id}
                    onClick={() => updateFilter('countryId', String(c.country_id))}
                    className="cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-[#111827]">{c.country_name}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        {c.who_region} · {c.income_group}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-medium tabular-nums">
                      {c.icu_occupancy_pct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-medium tabular-nums">
                      {c.ed_4hr_pct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-medium tabular-nums">
                      {c.elective_wait_weeks.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {c.vacancy_rate_pct !== null ? `${c.vacancy_rate_pct.toFixed(1)}%` : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {c.burnout_index !== null ? c.burnout_index.toFixed(1) : '—'}
                    </td>
                    <td className="py-2.5 pl-2.5 text-right font-medium tabular-nums">
                      ${Math.round(c.health_spend_per_capita_usd).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <CardHeader
            title="Pandemic & Recovery Insights"
            subtitle="Measured phase shifts across active selection"
          />

          <div className="rounded-lg border border-[#E5E7EB] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#111827]">
                1. Acute ICU &amp; Mortality Shock
              </span>
              <Badge tone="danger">2020 Q2–2021 Q3</Badge>
            </div>
            <p className="mt-1.5 text-[12px] text-[#4B5563] leading-relaxed">
              {prePhase && acutePhase
                ? `ICU occupancy rose from ${prePhase.icu_occupancy_pct.toFixed(1)}% to ${acutePhase.icu_occupancy_pct.toFixed(1)}% while excess mortality climbed to ${acutePhase.excess_mortality_per_100k.toFixed(1)} per 100k.`
                : 'Select All Phases to compare Pre-Pandemic baseline against the Acute Pandemic shock.'}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#111827]">
                2. Recovery ED &amp; Burnout Trough
              </span>
              <Badge tone="warning">2021 Q4–2022 Q4</Badge>
            </div>
            <p className="mt-1.5 text-[12px] text-[#4B5563] leading-relaxed">
              {recPhase
                ? `ED 4-hour compliance fell furthest during Recovery (${recPhase.ed_4hr_pct.toFixed(1)}%), coinciding with elevated elective waits (${recPhase.elective_wait_weeks.toFixed(1)} wks).`
                : 'Select Recovery or All Phases to inspect post-acute emergency flow strain.'}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#111827]">
                3. Partial Post-Pandemic Normalization
              </span>
              <Badge tone="success">2023 Q1–2024 Q4</Badge>
            </div>
            <p className="mt-1.5 text-[12px] text-[#4B5563] leading-relaxed">
              {postPhase && prePhase
                ? `ICU occupancy normalized to ${postPhase.icu_occupancy_pct.toFixed(1)}%, yet elective waits (${postPhase.elective_wait_weeks.toFixed(1)} wks) and ED 4-hour flow (${postPhase.ed_4hr_pct.toFixed(1)}%) remain below pre-pandemic norms.`
                : 'Select All Phases to compare Post-Pandemic recovery against 2018–2020 Q1.'}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
