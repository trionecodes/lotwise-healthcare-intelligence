import React, { useMemo } from 'react';
import { FilterBar } from '../components/layout/FilterBar';
import { KpiStrip } from '../components/ui/KpiStrip';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MultiSeriesLineChart, ScatterPlotChart } from '../components/ui/Charts';
import { useApp } from '../context/AppContext';
import { COUNTRY_MAP } from '../data/healthData';

export function WorkforcePage() {
  const {
    summaryKpis,
    yearlyWorkforce,
    wfRows,
    vacancyBurnoutCorr,
    ukVsEuSeries,
    countryScorecard,
  } = useApp();

  const peakBurnoutYear = useMemo(() => {
    if (!yearlyWorkforce.length) return null;
    return [...yearlyWorkforce].sort((a, b) => b.burnout_index - a.burnout_index)[0];
  }, [yearlyWorkforce]);

  const scatterPoints = useMemo(() => {
    return wfRows.map((r) => ({
      x: r.vacancy_rate_pct,
      y: r.burnout_index,
      label: `${COUNTRY_MAP.get(r.country_id)?.iso3 || ''} (${r.survey_year})`,
    }));
  }, [wfRows]);

  const kpiItems = [
    {
      label: 'Practising Doctors',
      value: `${summaryKpis.doctorsPer1000.toFixed(2)}`,
      subtext: 'Doctors per 1,000 population',
    },
    {
      label: 'Practising Nurses',
      value: `${summaryKpis.nursesPer1000.toFixed(2)}`,
      subtext: 'Nurses & midwives per 1,000 pop',
    },
    {
      label: 'Clinical Vacancy Rate',
      value: `${summaryKpis.vacancyRate.toFixed(1)}%`,
      delta: `r = ${vacancyBurnoutCorr.r.toFixed(2)} vs burnout`,
      deltaTone: 'warning',
      subtext: 'Funded clinical posts vacant (Q4)',
    },
    {
      label: 'Staff Burnout Index',
      value: `${summaryKpis.burnoutIndex.toFixed(1)} / 100`,
      delta: peakBurnoutYear ? `Peak ${peakBurnoutYear.year}` : undefined,
      deltaTone: 'danger',
      subtext: peakBurnoutYear
        ? `Peak score: ${peakBurnoutYear.burnout_index.toFixed(1)} in ${peakBurnoutYear.year}`
        : 'Annual Q4 staff survey',
    },
  ];

  const sortedWorkforceCountries = useMemo(() => {
    return [...countryScorecard]
      .filter((c) => c.burnout_index !== null)
      .sort((a, b) => b.burnout_index - a.burnout_index);
  }, [countryScorecard]);

  return (
    <div className="space-y-5">
      <FilterBar showDateControls={false} />

      <KpiStrip items={kpiItems} />

      {/* Burnout / Vacancy Trend + Vacancy vs Burnout Scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Burnout Index & Vacancy Rate Trajectory (2018–2024)"
            subtitle="Annual Q4 workforce survey across filtered regions (peak burnout in 2022)"
          />
          <div className="mt-3">
            <MultiSeriesLineChart
              data={yearlyWorkforce}
              xKey="year"
              series={[
                { key: 'burnout_index', label: 'Burnout Index (0–100)', color: '#DC2626' },
                {
                  key: 'vacancy_rate_pct',
                  label: 'Vacancy Rate (%)',
                  color: '#166534',
                  dashed: true,
                },
              ]}
            />
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Vacancy Rate vs. Burnout Relationship"
            subtitle={`Region-year observations (n = ${vacancyBurnoutCorr.n.toLocaleString()}) · Pearson r = ${vacancyBurnoutCorr.r.toFixed(2)}`}
            right={
              <Badge tone={vacancyBurnoutCorr.r >= 0.4 ? 'warning' : 'neutral'}>
                Slope +{vacancyBurnoutCorr.slope.toFixed(2)} pts / 1% vac
              </Badge>
            }
          />
          <div className="mt-3">
            <ScatterPlotChart
              points={scatterPoints}
              xLabel="Funded Clinical Post Vacancy Rate (%)"
              yLabel="Burnout Index (0–100)"
              regression={vacancyBurnoutCorr}
            />
          </div>
        </Card>
      </div>

      {/* UK vs EU Vacancy & Burnout + Country Workforce Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 p-5">
          <CardHeader
            title="United Kingdom vs. EU Member States"
            subtitle="Annual Q4 clinical post vacancy rate (%) and post-2022 burnout shift"
          />
          <div className="mt-3">
            <MultiSeriesLineChart
              data={ukVsEuSeries}
              xKey="year"
              unit="%"
              series={[
                { key: 'ukVacancy', label: 'UK Vacancy Rate (%)', color: '#DC2626' },
                {
                  key: 'euVacancy',
                  label: 'EU Member Avg Vacancy (%)',
                  color: '#166534',
                  dashed: true,
                },
              ]}
            />
          </div>
          <div className="mt-3 border-t border-[#F3F4F6] pt-3 text-[11px] text-[#4B5563] space-y-1">
            {ukVsEuSeries
              .filter((r) => r.year >= 2022)
              .map((r) => (
                <div key={r.year} className="flex justify-between tabular-nums">
                  <span>{r.year} Q4 Burnout (UK vs EU):</span>
                  <span className="font-semibold text-[#111827]">
                    {r.ukBurnout.toFixed(1)} vs {r.euBurnout.toFixed(1)}
                  </span>
                </div>
              ))}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Country Workforce Intelligence Comparison"
            subtitle="Doctors, nurses, vacancies, burnout, and international recruitment share"
          />
          <div className="mt-3 overflow-x-auto max-h-[320px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-2.5 pr-3">Country</th>
                  <th className="py-2.5 px-2.5 text-right">Doctors /1k</th>
                  <th className="py-2.5 px-2.5 text-right">Nurses /1k</th>
                  <th className="py-2.5 px-2.5 text-right">Vacancy</th>
                  <th className="py-2.5 px-2.5 text-right">Burnout</th>
                  <th className="py-2.5 pl-2.5 text-right">Intl Trained</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {sortedWorkforceCountries.map((c) => (
                  <tr key={c.country_id} className="hover:bg-[#F9FAFB]">
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold text-[#111827]">
                        {c.country_name}
                      </span>{' '}
                      <span className="text-[11px] text-[#6B7280]">{c.iso3}</span>
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {c.doctors_per_1000.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {c.nurses_per_1000.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums">
                      {c.vacancy_rate_pct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right">
                      <Badge
                        tone={
                          c.burnout_index >= 68
                            ? 'danger'
                            : c.burnout_index >= 60
                              ? 'warning'
                              : 'success'
                        }
                      >
                        {c.burnout_index.toFixed(1)}
                      </Badge>
                    </td>
                    <td className="py-2.5 pl-2.5 text-right tabular-nums text-[#4B5563]">
                      {c.international_recruit_pct.toFixed(1)}%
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
