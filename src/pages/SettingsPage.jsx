import React from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

const METRIC_UNITS = [
  { metric: 'icu_occupancy_pct', table: 'fact_health_performance', unit: 'Percent (%)', note: 'Quarterly mean share of ICU beds occupied' },
  { metric: 'ed_4hr_pct', table: 'fact_health_performance', unit: 'Percent (%)', note: 'ED patients admitted, transferred, or discharged ≤ 4h' },
  { metric: 'elective_wait_weeks', table: 'fact_health_performance', unit: 'Weeks', note: 'Median wait for planned hospital treatment' },
  { metric: 'excess_mortality_per_100k', table: 'fact_health_performance', unit: 'Deaths / 100k / qtr', note: 'Crude deaths above 2015–2019 baseline (2024 estimated)' },
  { metric: 'health_spend_per_capita_usd', table: 'fact_health_performance', unit: 'USD / person / yr', note: 'Annualized current health spending per person' },
  { metric: 'cardiovascular_prevalence_pct', table: 'fact_health_performance', unit: 'Percent (%)', note: 'Crude all-age recorded prevalence (not age-standardised)' },
  { metric: 'diabetes_prevalence_pct', table: 'fact_health_performance', unit: 'Percent (%)', note: 'Age-adjusted comparative prevalence (ages 20–79)' },
  { metric: 'cancer_incidence_per_100k', table: 'fact_health_performance', unit: 'Cases / 100k / yr', note: 'Crude all-age recorded new diagnoses (not age-standardised)' },
  { metric: 'doctors_per_1000 & nurses_per_1000', table: 'workforce', unit: 'Per 1,000 pop', note: 'Annual Q4 survey practising clinicians' },
  { metric: 'vacancy_rate_pct & burnout_index', table: 'workforce', unit: '% and 0–100 index', note: 'Q4 funded vacancies and staff burnout score' },
];

export function SettingsPage() {
  const { thresholds, setThresholds, datasetMeta } = useApp();

  const updateThreshold = (key, value) => {
    setThresholds((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-7 pb-6">
      {/* 1. Synthetic Dataset Disclosure */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 pt-1">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Synthetic Data Disclosure
          </h2>
          <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed">
            Required governance notice for the 10Alytics Global Hackathon — Track 1: Health
            dataset.
          </p>
        </div>

        <Card className="lg:col-span-8 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[13px] font-semibold text-[#111827]">
              LOTWISE — Healthcare Operations Intelligence
            </span>
            <Badge tone="warning">Simulated Training Scenario</Badge>
          </div>
          <p className="text-[12px] text-[#4B5563] leading-relaxed">
            {datasetMeta.disclaimer}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#F3F4F6] text-[12px]">
            <div>
              <div className="text-[11px] text-[#6B7280]">Countries</div>
              <div className="font-semibold tabular-nums">{datasetMeta.countryCount}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Calendar Quarters</div>
              <div className="font-semibold tabular-nums">{datasetMeta.dateCount} (2018–2024)</div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Health Perf Rows</div>
              <div className="font-semibold tabular-nums">
                {datasetMeta.perfRowCount.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Workforce Rows</div>
              <div className="font-semibold tabular-nums">
                {datasetMeta.workforceRowCount.toLocaleString()}
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 2. Star-Schema & Aggregation Methodology */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 pt-1">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Star-Schema &amp; Aggregation Rules
          </h2>
          <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed">
            How LOTWISE prevents many-to-many record duplication across differing fact
            granularities.
          </p>
        </div>

        <Card className="lg:col-span-8 p-5 space-y-3 text-[12px] text-[#374151] leading-relaxed">
          <div>
            <strong className="font-semibold text-[#111827]">
              1. Independent Fact Aggregation:
            </strong>{' '}
            <code className="font-mono text-[11px]">fact_health_performance.csv</code> is
            reported quarterly (5,936 rows = 212 regions × 28 quarters), whereas{' '}
            <code className="font-mono text-[11px]">workforce.csv</code> is an annual Q4
            survey (1,484 rows = 212 regions × 7 years). LOTWISE filters and aggregates
            each fact table separately before combining results at the{' '}
            <code className="font-mono text-[11px]">country_id</code> or{' '}
            <code className="font-mono text-[11px]">year</code> grain.
          </div>
          <div>
            <strong className="font-semibold text-[#111827]">
              2. Pandemic Phase Definitions:
            </strong>{' '}
            Derived from <code className="font-mono text-[11px]">date.csv</code>:{' '}
            <strong>Pre-Pandemic</strong> (2018 Q1–2020 Q1),{' '}
            <strong>Acute Pandemic</strong> (2020 Q2–2021 Q3),{' '}
            <strong>Recovery</strong> (2021 Q4–2022 Q4), and{' '}
            <strong>Post-Pandemic</strong> (2023 Q1–2024 Q4).
          </div>
          <div>
            <strong className="font-semibold text-[#111827]">
              3. Supply &amp; Waste Module Separation:
            </strong>{' '}
            Supply lot tracking uses clearly labelled demonstration data because stock,
            expiry, and procurement wastage are absent from the supplied CSVs.
          </div>
        </Card>
      </section>

      {/* 3. Operational Alert Thresholds */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 pt-1">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Operational Alert Thresholds
          </h2>
          <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed">
            Configure cutoffs used to flag critical country cohorts on Executive Overview
            and Decision Support.
          </p>
        </div>

        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">
                Critical ICU Occupancy Threshold (%)
              </label>
              <input
                type="number"
                value={thresholds.icuCriticalPct}
                onChange={(e) => updateThreshold('icuCriticalPct', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] tabular-nums focus:border-[#166534] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">
                ED 4-Hour Target Benchmark (%)
              </label>
              <input
                type="number"
                value={thresholds.ed4hrTargetPct}
                onChange={(e) => updateThreshold('ed4hrTargetPct', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] tabular-nums focus:border-[#166534] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">
                Clinical Vacancy Alert (%)
              </label>
              <input
                type="number"
                value={thresholds.vacancyAlertPct}
                onChange={(e) => updateThreshold('vacancyAlertPct', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] tabular-nums focus:border-[#166534] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">
                Severe Burnout Index Alert (0–100)
              </label>
              <input
                type="number"
                value={thresholds.burnoutAlertIndex}
                onChange={(e) => updateThreshold('burnoutAlertIndex', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] tabular-nums focus:border-[#166534] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-[#111827]">
                Display Synthetic Dataset Disclosure Banner
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Shows active row counts and synthetic disclaimer above analytical filters
              </div>
            </div>
            <input
              type="checkbox"
              checked={thresholds.showSyntheticBanner}
              onChange={(e) => updateThreshold('showSyntheticBanner', e.target.checked)}
              className="h-4 w-4 accent-[#166534] cursor-pointer"
            />
          </div>
        </Card>
      </section>

      {/* 4. Data Dictionary Metric Units Reference */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 pt-1">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Metric Units &amp; Definitions
          </h2>
          <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed">
            Reference units from <code className="font-mono">DATA_DICTIONARY.md</code>.
          </p>
        </div>

        <Card className="lg:col-span-8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[11px] font-medium text-[#6B7280]">
                  <th className="py-2.5 pl-5 pr-3">Column</th>
                  <th className="py-2.5 px-3">Unit</th>
                  <th className="py-2.5 pl-3 pr-5">Methodology Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-[12px]">
                {METRIC_UNITS.map((m) => (
                  <tr key={m.metric}>
                    <td className="py-2.5 pl-5 pr-3 font-mono text-[11px] text-[#111827] whitespace-nowrap">
                      {m.metric}
                    </td>
                    <td className="py-2.5 px-3 text-[#166534] font-medium whitespace-nowrap">
                      {m.unit}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-[#4B5563]">{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </div>
  );
}
